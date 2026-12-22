import type { LanguageCode } from '../i18n/translations';

const CACHE_PREFIX = 'jk_i18n_v1_';
const MAX_CACHE_KEYS = 2500;
const BATCH_SIZE = 45;
const MAX_CONCURRENT_BATCHES = 3;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA']);
const TRANSLATED_ATTRS = ['placeholder', 'title', 'aria-label'] as const;

// Pure numbers, dates, currency amounts, punctuation, single letters
const NON_TRANSLATABLE_RE =
  /^[\d\s.,:%+\-–—/×()[\]{}₦$€£°²³·•|✓✗!?@#&*=<>~'"`]+$/;

const origTextMap = new WeakMap<Text, string>();
const appliedTextMap = new WeakMap<Text, string>();
const trackedTextNodes = new Set<Text>();

const origAttrMap = new WeakMap<Element, Record<string, string>>();
const appliedAttrMap = new WeakMap<Element, Record<string, string>>();
const trackedAttrEls = new Set<Element>();

const memCaches = new Map<LanguageCode, Map<string, string>>();
const inflightStrings = new Map<string, Promise<void>>();

let currentLang: LanguageCode = 'ha';
let currentGetToken: (() => Promise<string>) | null = null;
let observer: MutationObserver | null = null;
let flushTimer: number | null = null;
let activeVersion = 0;

function loadCache(lang: LanguageCode): Map<string, string> {
  const existing = memCaches.get(lang);
  if (existing) return existing;
  const map = new Map<string, string>();
  try {
    const raw = window.localStorage.getItem(`${CACHE_PREFIX}${lang}`);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, string>;
      for (const [k, v] of Object.entries(parsed)) {
        if (typeof v === 'string' && v.trim()) {
          map.set(k, v);
        }
      }
    }
  } catch {
    // Ignore storage read errors
  }
  memCaches.set(lang, map);
  return map;
}

const persistTimers = new Map<LanguageCode, number>();
function schedulePersistCache(lang: LanguageCode) {
  if (persistTimers.has(lang)) return;
  const tid = window.setTimeout(() => {
    persistTimers.delete(lang);
    const map = memCaches.get(lang);
    if (!map) return;
    try {
      const entries = Array.from(map.entries());
      const trimmed =
        entries.length > MAX_CACHE_KEYS
          ? entries.slice(entries.length - MAX_CACHE_KEYS)
          : entries;
      window.localStorage.setItem(
        `${CACHE_PREFIX}${lang}`,
        JSON.stringify(Object.fromEntries(trimmed))
      );
    } catch {
      // Ignore quota errors cleanly
    }
  }, 600);
  persistTimers.set(lang, tid);
}

function shouldSkipElement(el: Element | null): boolean {
  let node: Element | null = el;
  while (node) {
    if (SKIP_TAGS.has(node.tagName)) return true;
    if (node.hasAttribute('data-no-translate')) return true;
    // Never mutate native <option> labels inside language pickers or editable inputs
    if (node.tagName === 'SELECT' && node.hasAttribute('data-no-translate')) return true;
    node = node.parentElement;
  }
  return false;
}

function shouldSkipString(raw: string): boolean {
  const s = raw.trim();
  if (!s) return true;
  if (s.length === 1) return true;
  if (s.length > 580) return true;
  if (s === 'Jagorar Kiwo' || s === 'JagorarKiwo') return true;
  if (NON_TRANSLATABLE_RE.test(s)) return true;
  // Skip raw URLs or emails
  if (/^https?:\/\//i.test(s) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return true;
  // Skip payment reference tokens
  if (/^JK-[A-Za-z0-9-]+$/.test(s)) return true;
  return false;
}

function preserveEdgeWhitespace(original: string, translated: string): string {
  const lead = original.match(/^\s*/)?.[0] ?? '';
  const trail = original.match(/\s*$/)?.[0] ?? '';
  return `${lead}${translated.trim()}${trail}`;
}

function applyTextIfMatch(node: Text, sourceText: string, translated: string) {
  if (!node.isConnected) {
    trackedTextNodes.delete(node);
    return;
  }
  const current = node.nodeValue ?? '';
  const lastApplied = appliedTextMap.get(node);
  // Only apply if DOM still holds either the source text or our previous translation
  if (current === sourceText || (lastApplied !== undefined && current === lastApplied)) {
    const nextVal = preserveEdgeWhitespace(sourceText, translated);
    if (current !== nextVal) {
      appliedTextMap.set(node, nextVal);
      node.nodeValue = nextVal;
    }
  }
}

function applyAttrIfMatch(el: Element, attr: string, sourceText: string, translated: string) {
  if (!el.isConnected) {
    trackedAttrEls.delete(el);
    return;
  }
  const current = el.getAttribute(attr) ?? '';
  const applied = appliedAttrMap.get(el)?.[attr];
  if (current === sourceText || (applied !== undefined && current === applied)) {
    if (current !== translated) {
      const aMap = appliedAttrMap.get(el) ?? {};
      aMap[attr] = translated;
      appliedAttrMap.set(el, aMap);
      el.setAttribute(attr, translated);
    }
  }
}

function restoreOriginalHausa() {
  for (const node of Array.from(trackedTextNodes)) {
    if (!node.isConnected) {
      trackedTextNodes.delete(node);
      continue;
    }
    const orig = origTextMap.get(node);
    const applied = appliedTextMap.get(node);
    if (orig !== undefined && applied !== undefined && node.nodeValue === applied) {
      node.nodeValue = orig;
    }
    appliedTextMap.delete(node);
  }

  for (const el of Array.from(trackedAttrEls)) {
    if (!el.isConnected) {
      trackedAttrEls.delete(el);
      continue;
    }
    const origs = origAttrMap.get(el);
    const applieds = appliedAttrMap.get(el);
    if (origs && applieds) {
      for (const attr of Object.keys(applieds)) {
        if (el.getAttribute(attr) === applieds[attr] && origs[attr] !== undefined) {
          el.setAttribute(attr, origs[attr]);
        }
      }
    }
    appliedAttrMap.delete(el);
  }
}

async function fetchBatch(
  lang: LanguageCode,
  texts: string[],
  version: number
): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (texts.length === 0 || version !== activeVersion) return out;

  try {
    const token = currentGetToken ? await currentGetToken() : '';
    if (!token || version !== activeVersion) return out;

    const res = await fetch('/api/translate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        targetLanguage: lang,
        texts,
      }),
    });

    if (!res.ok) return out;
    const data = (await res.json().catch(() => ({}))) as { translations?: unknown };
    const translatedList = data.translations;
    if (!Array.isArray(translatedList)) return out;

    texts.forEach((src, i) => {
      const val = translatedList[i];
      if (typeof val === 'string' && val.trim()) {
        out.set(src, val.trim());
      }
    });
  } catch {
    // Offline or transient error — keep cache intact and leave text readable
  }
  return out;
}

function collectPending(root: HTMLElement, lang: LanguageCode) {
  const cache = loadCache(lang);
  const textTargets: Array<{ node: Text; orig: string; key: string }> = [];
  const attrTargets: Array<{ el: Element; attr: string; orig: string; key: string }> = [];
  const needed = new Set<string>();

  // Walk visible text nodes
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node: Node | null = walker.nextNode();
  while (node) {
    const textNode = node as Text;
    const parent = textNode.parentElement;
    if (parent && !shouldSkipElement(parent)) {
      const current = textNode.nodeValue ?? '';
      const lastApplied = appliedTextMap.get(textNode);

      // Update stored source only if React mutated this text node independently
      let orig = origTextMap.get(textNode);
      if (orig === undefined || (lastApplied !== undefined && current !== lastApplied && current !== orig)) {
        orig = current;
        origTextMap.set(textNode, orig);
        trackedTextNodes.add(textNode);
      }

      if (!shouldSkipString(orig)) {
        const key = orig.trim();
        const cached = cache.get(key);
        if (cached !== undefined) {
          applyTextIfMatch(textNode, orig, cached);
        } else {
          textTargets.push({ node: textNode, orig, key });
          needed.add(key);
        }
      }
    }
    node = walker.nextNode();
  }

  // Walk translatable attributes (placeholder, title, aria-label)
  const attrSelector = '[placeholder], [title], [aria-label]';
  const els = root.querySelectorAll(attrSelector);
  els.forEach((el) => {
    if (shouldSkipElement(el)) return;
    for (const attr of TRANSLATED_ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      const current = el.getAttribute(attr) ?? '';
      const origs = origAttrMap.get(el) ?? {};
      const applieds = appliedAttrMap.get(el) ?? {};

      let orig = origs[attr];
      if (orig === undefined || (applieds[attr] !== undefined && current !== applieds[attr] && current !== orig)) {
        orig = current;
        origs[attr] = orig;
        origAttrMap.set(el, origs);
        trackedAttrEls.add(el);
      }

      if (!shouldSkipString(orig)) {
        const key = orig.trim();
        const cached = cache.get(key);
        if (cached !== undefined) {
          applyAttrIfMatch(el, attr, orig, cached);
        } else {
          attrTargets.push({ el, attr, orig, key });
          needed.add(key);
        }
      }
    }
  });

  return { textTargets, attrTargets, needed: Array.from(needed) };
}

async function runTranslationPass(lang: LanguageCode, version: number) {
  const root = document.getElementById('root');
  if (!root || lang === 'ha' || version !== activeVersion) return;

  const { textTargets, attrTargets, needed } = collectPending(root, lang);
  if (needed.length === 0) return;

  const cache = loadCache(lang);
  const toFetch = needed.filter((k) => !inflightStrings.has(`${lang}::${k}`));
  if (toFetch.length === 0) return;

  const batches: string[][] = [];
  for (let i = 0; i < toFetch.length; i += BATCH_SIZE) {
    batches.push(toFetch.slice(i, i + BATCH_SIZE));
  }

  let cursor = 0;
  const worker = async () => {
    while (cursor < batches.length && version === activeVersion) {
      const batch = batches[cursor++];
      let resolveDone: () => void = () => {};
      const marker = new Promise<void>((resolve) => {
        resolveDone = resolve;
      });
      batch.forEach((k) => inflightStrings.set(`${lang}::${k}`, marker));

      try {
        const translatedMap = await fetchBatch(lang, batch, version);
        if (version !== activeVersion) return;

        if (translatedMap.size > 0) {
          translatedMap.forEach((val, key) => {
            cache.set(key, val);
          });
          schedulePersistCache(lang);

          // Apply immediately to all waiting nodes matching this batch
          for (const t of textTargets) {
            const val = translatedMap.get(t.key);
            if (val !== undefined) {
              applyTextIfMatch(t.node, t.orig, val);
            }
          }
          for (const a of attrTargets) {
            const val = translatedMap.get(a.key);
            if (val !== undefined) {
              applyAttrIfMatch(a.el, a.attr, a.orig, val);
            }
          }
        }
      } finally {
        batch.forEach((k) => inflightStrings.delete(`${lang}::${k}`));
        resolveDone();
      }
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(MAX_CONCURRENT_BATCHES, batches.length) }, () => worker())
  );
}

function schedulePass(delayMs = 90) {
  if (currentLang === 'ha') return;
  if (flushTimer !== null) {
    window.clearTimeout(flushTimer);
  }
  const version = activeVersion;
  const lang = currentLang;
  flushTimer = window.setTimeout(() => {
    flushTimer = null;
    void runTranslationPass(lang, version);
  }, delayMs);
}

function ensureObserver() {
  if (observer) return;
  const root = document.getElementById('root');
  if (!root) return;

  observer = new MutationObserver((mutations) => {
    if (currentLang === 'ha') return;
    let shouldScan = false;
    for (const m of mutations) {
      if (m.type === 'childList' && m.addedNodes.length > 0) {
        shouldScan = true;
        break;
      }
      if (m.type === 'characterData') {
        const node = m.target as Text;
        if (node.nodeValue !== appliedTextMap.get(node)) {
          shouldScan = true;
          break;
        }
      }
      if (m.type === 'attributes' && m.attributeName) {
        const el = m.target as Element;
        const val = el.getAttribute(m.attributeName);
        if (val !== appliedAttrMap.get(el)?.[m.attributeName]) {
          shouldScan = true;
          break;
        }
      }
    }
    if (shouldScan) {
      schedulePass(80);
    }
  });

  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['placeholder', 'title', 'aria-label'],
  });
}

export function setAutoTranslatorLanguage(
  lang: LanguageCode,
  getIdToken: () => Promise<string>
): void {
  activeVersion += 1;
  currentLang = lang;
  currentGetToken = getIdToken;

  if (flushTimer !== null) {
    window.clearTimeout(flushTimer);
    flushTimer = null;
  }

  if (lang === 'ha') {
    restoreOriginalHausa();
    return;
  }

  ensureObserver();
  // First restore originals when switching between two non-Hausa languages so we always
  // translate accurately from the source string instead of chaining translations.
  restoreOriginalHausa();
  schedulePass(40);
}

export function triggerAutoTranslatorScan(): void {
  if (currentLang !== 'ha') {
    schedulePass(60);
  }
}
