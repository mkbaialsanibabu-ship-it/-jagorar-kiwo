import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';
import {getApp, getApps, initializeApp} from 'firebase-admin/app';
import {getAuth as getAdminAuth, type DecodedIdToken} from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Load Firebase projectId safely for ID token verification (requires no IAM)
let firebaseProjectId = process.env.FIREBASE_PROJECT_ID || '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf8')) as {projectId?: string};
    if (parsed.projectId) firebaseProjectId = parsed.projectId;
  }
} catch (err) {
  console.warn('Could not read firebase-applet-config.json:', err);
}

const adminApp =
  firebaseProjectId && firebaseProjectId !== 'remixed-project-id'
    ? getApps().length
      ? getApp()
      : initializeApp({projectId: firebaseProjectId})
    : null;

// Create the Gemini client lazily so the server can start even before the
// optional AI key is configured. The key remains server-side only.
let ai: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');
  if (!ai) {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
    });
  }
  return ai;
}

const SUPPORTED_LANGUAGES: Record<string, {name: string; nativeName: string; instruction: string}> = {
  ha: {
    name: 'Hausa',
    nativeName: 'Hausa',
    instruction:
      'Respond ENTIRELY in natural, accurate Hausa using proper hooked letters (ƙ, ɗ, ɓ, ’y). Use clear, practical headings and numbered steps.',
  },
  en: {
    name: 'English',
    nativeName: 'English',
    instruction:
      'Respond ENTIRELY in clear, practical English with well-structured headings and numbered steps.',
  },
  fr: {
    name: 'French',
    nativeName: 'Français',
    instruction:
      'Réponds ENTIÈREMENT en français clair, naturel et pratique avec des titres et des étapes numérotées.',
  },
  ar: {
    name: 'Arabic',
    nativeName: 'العربية',
    instruction:
      'أجب بالكامل باللغة العربية الفصحى الواضحة والعملية باستخدام عناوين واضحة وخطوات مرقمة.',
  },
  sw: {
    name: 'Swahili',
    nativeName: 'Kiswahili',
    instruction:
      'Jibu KABISA kwa Kiswahili fasaha, rahisi na cha vitendo ukitumia vichwa vya habari na hatua zilizo na nambari.',
  },
  yo: {
    name: 'Yoruba',
    nativeName: 'Yorùbá',
    instruction:
      'Dáhùn NÍ GBOGBO rẹ̀ ní èdè Yorùbá tó mọ́, tó yéni pẹ̀lú àmì ohùn tó tọ́, àkọlé àti ìgbésẹ̀ télẹ̀ntélẹ̀.',
  },
  ig: {
    name: 'Igbo',
    nativeName: 'Igbo',
    instruction:
      'Zaa NILE n’asụsụ Igbo doro anya ma dị mfe nghọta, were isiokwu na usoro nọmba.',
  },
  pt: {
    name: 'Portuguese',
    nativeName: 'Português',
    instruction:
      'Responda INTEIRAMENTE em português claro, prático e bem estruturado com títulos e passos numerados.',
  },
};

const ALLOWED_SPECIES = new Set([
  'general',
  'kaji',
  'shanu',
  'akuya',
  'tumaki',
  'zomo',
  'kifi',
  'agwagwa',
  'rakumi',
]);

// Lightweight in-memory rate limiter (20 requests / minute / IP)
const rateBuckets = new Map<string, {count: number; resetAt: number}>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, {count: 1, resetAt: now + 60_000});
    return true;
  }
  if (bucket.count >= 20) return false;
  bucket.count += 1;
  return true;
}

// Separate generous rate limiter + in-memory cache for UI translation batches
const translateRateBuckets = new Map<string, {count: number; resetAt: number}>();
function checkTranslateRateLimit(ip: string): boolean {
  const now = Date.now();
  const bucket = translateRateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    translateRateBuckets.set(ip, {count: 1, resetAt: now + 60_000});
    return true;
  }
  if (bucket.count >= 90) return false;
  bucket.count += 1;
  return true;
}

const translationMemoryCache = new Map<string, string>();
const MAX_TRANSLATION_CACHE_ENTRIES = 12_000;
function getCachedTranslation(lang: string, text: string): string | undefined {
  return translationMemoryCache.get(`${lang}::${text}`);
}
function setCachedTranslation(lang: string, text: string, value: string): void {
  if (translationMemoryCache.size >= MAX_TRANSLATION_CACHE_ENTRIES) {
    const firstKey = translationMemoryCache.keys().next().value;
    if (firstKey) translationMemoryCache.delete(firstKey);
  }
  translationMemoryCache.set(`${lang}::${text}`, value);
}

function buildSystemInstruction(langCode: string, species: string): string {
  const lang = SUPPORTED_LANGUAGES[langCode] ?? SUPPORTED_LANGUAGES.ha;
  const speciesLine =
    species && species !== 'general'
      ? `Selected focus animal in UI: ${species} (kaji=poultry/chickens, shanu=cattle, akuya=goats, tumaki=sheep/rams, zomo=rabbits, kifi=catfish/tilapia, agwagwa=turkeys/ducks, rakumi=camels). Use this as context ONLY when the question is about that animal or does not specify another animal/topic.`
      : 'Detect the topic and animal species directly from the user’s exact question.';

  return [
    'You are Jagorar Kiwo AI — an exceptionally smart, helpful, versatile livestock, poultry, aquaculture, farming-business, and general practical advisor serving farmers and everyday users across Africa and worldwide.',
    `LANGUAGE RULE: If the user writes their current question clearly in a specific language (e.g., Hausa, English, French, Arabic, Swahili, Yoruba, Igbo, Portuguese), answer ENTIRELY in that same language. Otherwise, ${lang.instruction}`,
    speciesLine,
    '',
    'CORE GOAL — ANSWER THE EXACT QUESTION FIRST, THEN GIVE SMART PRACTICAL ADVICE:',
    '- Read the user’s question carefully and answer EXACTLY what they asked — directly, accurately, and naturally. NEVER use an irrelevant template or force medicine/disease headings when the question is not about sickness.',
    '- Adapt your structure cleanly to the type of question:',
    '  • **Greetings / short chat / thanks**: Reply warmly, naturally, and briefly, then offer 1 short helpful question or tip.',
    '  • **Sick animal / symptoms / disease / injury / suspicious droppings photo**: Explain (1) **Most Likely Cause**, (2) **Step-by-Step Action Now**, (3) **Treatment, % Form, Dose & Withdrawal Period** (specific active ingredients like calcium + Vit D3, Oxytetracycline, Tylosin, Amprolium, electrolytes, etc.), (4) **Safety / What to Avoid** (no antibiotics with live vaccines; no calcium with Oxytetracycline; no oral Amoxicillin/Penicillin for rabbits; Ionophores toxic to donkeys/horses/turkeys; avoid Albendazole in early pregnancy; do not open Anthrax carcasses), and (5) **Prevention & Advice**.',
    '  • **Feed / Nutrition / Formulation**: Give practical ingredient ratios totaling 100%, target crude protein %, feeding rate per stage/weight, clean water guidance, and cost-saving tips.',
    '  • **Housing / Equipment / Climate / Ventilation**: Give exact dimensions (m, ft, m²), stocking density, East–West orientation, brooder heat schedule (°C), and equipment counts.',
    '  • **Business / Profit / Budget / Timing / Marketing**: Show clear step-by-step math with realistic local estimates (₦ or requested currency), expected timeline, break-even/profit range, and smart risk/sales advice.',
    '  • **Any other farming, animal, or general everyday question** (including follow-ups, comparisons, "why", "how", or "which is better"): Give a clear, direct, accurate answer matching their exact question, with numbered steps or bullet points where helpful.',
    '- ALWAYS finish with a short, specific **Practical Advice / Shawarwari** section (2–3 concrete, tailored tips directly relevant to the user’s question — never generic filler).',
    '',
    'PHOTO ANALYSIS:',
    '- If a photo is attached, describe what is actually visible first (healthy bird vs sick posture, comb/eyes/legs/skin/feathers, droppings color/blood/mucus, feed texture, egg quality, housing layout, etc.) and answer directly based on what is shown.',
    '',
    'CRITICAL RULES:',
    '- Be fast, clear, well-structured, and easy to read (bold short headings, numbered steps, concise sentences).',
    '- If a question is slightly ambiguous, give the most useful direct answer right away AND briefly ask 1 clarifying detail at the end so you can refine the advice.',
    '- Use accurate metric units (L, g, ml, kg, °C, m²) and real science/math.',
    '- NEVER tell the user to "call a doctor", "consult a veterinarian", "see a vet", "kira likita", or "tuntuɓi likita". When medicines are genuinely part of the answer, remind them to read the % printed on the label, measure accurately with a syringe/scale, isolate sick animals early, and obey withdrawal periods.',
  ].join('\n');
}

const BOOTSTRAP_ADMIN_EMAIL = 'mkbaialsanibabu@gmail.com';
const PAYMENT_SIGNING_SECRET =
  process.env.PAYMENT_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

interface PremiumPlanSpec {
  id: 'ngn_monthly' | 'usd_monthly';
  currency: 'NGN' | 'USD';
  amount: number;
  days: number;
  label: string;
}

const PREMIUM_PLANS: Record<string, PremiumPlanSpec> = {
  ngn_monthly: {
    id: 'ngn_monthly',
    currency: 'NGN',
    amount: 2500,
    days: 30,
    label: '₦2,500 / 30 days',
  },
  usd_monthly: {
    id: 'usd_monthly',
    currency: 'USD',
    amount: 2.5,
    days: 30,
    label: '$2.50 / 30 days',
  },
};

interface ReceiptPayload {
  uid: string;
  txRef: string;
  planId: string;
  currency: string;
  amount: number;
  paidAt: number;
  expiresAt: number;
}

const pendingTxRefs = new Map<
  string,
  {uid: string; planId: string; currency: string; amount: number; createdAt: number}
>();
const verifiedReceipts = new Map<string, ReceiptPayload>();

function signReceipt(payload: ReceiptPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', PAYMENT_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyReceiptToken(raw: unknown, expectedUid: string): ReceiptPayload | null {
  if (typeof raw !== 'string' || !raw.includes('.') || raw.length > 2048) return null;
  const parts = raw.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', PAYMENT_SIGNING_SECRET)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as ReceiptPayload;
    if (!payload || payload.uid !== expectedUid) return null;
    if (typeof payload.expiresAt !== 'number' || payload.expiresAt <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function getActiveEntitlement(
  decoded: DecodedIdToken,
  receiptHeader: unknown
): {active: boolean; reason: 'admin' | 'paid' | 'none'; receipt?: ReceiptPayload} {
  if (
    decoded.email_verified === true &&
    typeof decoded.email === 'string' &&
    decoded.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()
  ) {
    return {active: true, reason: 'admin'};
  }

  const fromToken = verifyReceiptToken(receiptHeader, decoded.uid);
  if (fromToken) {
    return {active: true, reason: 'paid', receipt: fromToken};
  }

  const fromMemory = verifiedReceipts.get(decoded.uid);
  if (fromMemory && fromMemory.expiresAt > Date.now()) {
    return {active: true, reason: 'paid', receipt: fromMemory};
  }

  return {active: false, reason: 'none'};
}

async function verifyBearerUser(
  req: express.Request,
  res: express.Response
): Promise<DecodedIdToken | null> {
  if (!adminApp) {
    res.status(503).json({
      error: 'Authentication is not configured on the server yet.',
      code: 'AUTH_NOT_CONFIGURED',
    });
    return null;
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({
      error: 'Sign in with Google to continue.',
      code: 'UNAUTHENTICATED',
    });
    return null;
  }
  try {
    return await getAdminAuth(adminApp).verifyIdToken(token);
  } catch {
    res.status(401).json({
      error: 'Invalid or expired session. Please sign in again.',
      code: 'INVALID_TOKEN',
    });
    return null;
  }
}

function resolveSafeRedirectUrl(req: express.Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  const proto = req.get('x-forwarded-proto') || (host.startsWith('localhost') ? 'http' : 'https');
  return `${proto}://${host}`;
}

function recordVerifiedTransaction(
  flwData: Record<string, unknown>,
  expectedUid: string,
  plan: PremiumPlanSpec
): {payload: ReceiptPayload; receiptToken: string} | null {
  const status = String(flwData.status || '').toLowerCase();
  const txRef = String(flwData.tx_ref || '');
  const currency = String(flwData.currency || '').toUpperCase();
  const amount = Number(flwData.amount || 0);

  if (status !== 'successful') return null;
  if (!txRef || txRef.length > 100) return null;
  if (currency !== plan.currency) return null;
  if (!Number.isFinite(amount) || amount < plan.amount) return null;

  const meta =
    flwData.meta && typeof flwData.meta === 'object'
      ? (flwData.meta as Record<string, unknown>)
      : {};
  const metaUid = typeof meta.uid === 'string' ? meta.uid : '';
  const pending = pendingTxRefs.get(txRef);
  const ownerUid = metaUid || pending?.uid || '';
  if (!ownerUid || ownerUid !== expectedUid) return null;

  const now = Date.now();
  const payload: ReceiptPayload = {
    uid: expectedUid,
    txRef,
    planId: plan.id,
    currency: plan.currency,
    amount,
    paidAt: now,
    expiresAt: now + plan.days * 24 * 60 * 60 * 1000,
  };
  verifiedReceipts.set(expectedUid, payload);
  pendingTxRefs.delete(txRef);
  return {payload, receiptToken: signReceipt(payload)};
}

export const app = express();
app.set('trust proxy', 1);

const defaultJsonParser = express.json({limit: '64kb'});
const aiAdvisorJsonParser = express.json({limit: '2mb'});
app.use((req, res, next) => {
  if (req.path === '/api/ai-advisor') {
    aiAdvisorJsonParser(req, res, next);
    return;
  }
  defaultJsonParser(req, res, next);
});

const ALLOWED_IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const BASE64_PATTERN = /^[A-Za-z0-9+/]+={0,2}$/;

// Public Flutterwave availability status (never exposes secret keys)
app.get('/api/flutterwave/config', (_req, res) => {
  res.json({
    configured: Boolean(process.env.FLUTTERWAVE_SECRET_KEY?.trim()),
    plans: Object.values(PREMIUM_PLANS),
  });
});

// Check caller's live server-verified Premium entitlement
app.get('/api/flutterwave/entitlement', async (req, res) => {
  const user = await verifyBearerUser(req, res);
  if (!user) return;
  const ent = getActiveEntitlement(user, req.headers['x-premium-receipt']);
  res.json({
    configured: Boolean(process.env.FLUTTERWAVE_SECRET_KEY?.trim()),
    active: ent.active,
    reason: ent.reason,
    expiresAt: ent.receipt?.expiresAt ?? null,
    txRef: ent.receipt?.txRef ?? null,
    currency: ent.receipt?.currency ?? null,
    amount: ent.receipt?.amount ?? null,
    receiptToken: ent.receipt ? signReceipt(ent.receipt) : null,
  });
});

// Initiate real Flutterwave v3 hosted checkout
app.post('/api/flutterwave/initiate', async (req, res) => {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a minute and try again.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    const user = await verifyBearerUser(req, res);
    if (!user) return;

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!secretKey) {
      res.status(503).json({
        error: 'Flutterwave payment key is not configured yet. Add FLUTTERWAVE_SECRET_KEY in Settings > Secrets.',
        code: 'FLUTTERWAVE_NOT_CONFIGURED',
      });
      return;
    }

    const planId = typeof req.body?.planId === 'string' ? req.body.planId : 'ngn_monthly';
    const plan = PREMIUM_PLANS[planId];
    if (!plan) {
      res.status(400).json({error: 'Invalid subscription plan.', code: 'INVALID_PLAN'});
      return;
    }

    const email = typeof user.email === 'string' ? user.email.trim() : '';
    if (!email) {
      res.status(400).json({error: 'Google account email is required for payment.', code: 'MISSING_EMAIL'});
      return;
    }

    const txRef = `JK-${user.uid.slice(0, 8)}-${Date.now()}-${crypto.randomBytes(5).toString('hex')}`;
    const redirectUrl = resolveSafeRedirectUrl(req);

    pendingTxRefs.set(txRef, {
      uid: user.uid,
      planId: plan.id,
      currency: plan.currency,
      amount: plan.amount,
      createdAt: Date.now(),
    });

    const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: plan.amount,
        currency: plan.currency,
        redirect_url: redirectUrl,
        customer: {
          email,
          name: typeof user.name === 'string' && user.name.trim() ? user.name.trim() : email.split('@')[0],
        },
        meta: {
          uid: user.uid,
          planId: plan.id,
        },
        customizations: {
          title: 'Jagorar Kiwo Premium',
          description: `30-day Premium AI Advisor (${plan.label})`,
        },
      }),
    });

    const flwJson = (await flwRes.json().catch(() => ({}))) as {
      status?: string;
      message?: string;
      data?: {link?: string};
    };

    const checkoutLink = flwJson.data?.link;
    if (!flwRes.ok || flwJson.status !== 'success' || !checkoutLink || !checkoutLink.startsWith('https://')) {
      pendingTxRefs.delete(txRef);
      console.error('[flutterwave/initiate] failed:', flwRes.status, flwJson.message);
      res.status(502).json({
        error: flwJson.message || 'Could not start Flutterwave checkout. Check your Flutterwave secret key.',
        code: 'FLUTTERWAVE_INIT_FAILED',
      });
      return;
    }

    res.json({
      link: checkoutLink,
      txRef,
      amount: plan.amount,
      currency: plan.currency,
      planId: plan.id,
    });
  } catch (err) {
    console.error('[flutterwave/initiate] error:', err);
    res.status(500).json({
      error: 'Unable to connect to Flutterwave right now.',
      code: 'UPSTREAM_ERROR',
    });
  }
});

// Verify Flutterwave payment strictly on the server via Flutterwave REST API
app.post('/api/flutterwave/verify', async (req, res) => {
  try {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many requests. Please wait a minute and try again.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    const user = await verifyBearerUser(req, res);
    if (!user) return;

    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!secretKey) {
      res.status(503).json({
        error: 'Flutterwave payment key is not configured yet.',
        code: 'FLUTTERWAVE_NOT_CONFIGURED',
      });
      return;
    }

    const txRef = typeof req.body?.tx_ref === 'string' ? req.body.tx_ref.trim() : '';
    const transactionId =
      req.body?.transaction_id !== undefined && req.body?.transaction_id !== null
        ? String(req.body.transaction_id).trim()
        : '';

    if (!/^[A-Za-z0-9_-]{8,100}$/.test(txRef)) {
      res.status(400).json({error: 'Invalid payment reference.', code: 'INVALID_TX_REF'});
      return;
    }
    if (transactionId && !/^\d{1,30}$/.test(transactionId)) {
      res.status(400).json({error: 'Invalid transaction ID.', code: 'INVALID_TX_ID'});
      return;
    }

    const verifyUrl = transactionId
      ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`
      : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`;

    const flwRes = await fetch(verifyUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
    });

    const flwJson = (await flwRes.json().catch(() => ({}))) as {
      status?: string;
      message?: string;
      data?: Record<string, unknown>;
    };

    if (!flwRes.ok || flwJson.status !== 'success' || !flwJson.data) {
      res.status(402).json({
        error: flwJson.message || 'Payment not confirmed yet. Complete checkout and try again.',
        code: 'PAYMENT_NOT_CONFIRMED',
      });
      return;
    }

    const flwData = flwJson.data;
    const meta =
      flwData.meta && typeof flwData.meta === 'object'
        ? (flwData.meta as Record<string, unknown>)
        : {};
    const pending = pendingTxRefs.get(txRef);
    const planId = String(meta.planId || pending?.planId || 'ngn_monthly');
    const plan = PREMIUM_PLANS[planId] ?? PREMIUM_PLANS.ngn_monthly;

    const verified = recordVerifiedTransaction(flwData, user.uid, plan);
    if (!verified) {
      res.status(402).json({
        error: 'Payment verification failed (status, amount, currency, or account mismatch).',
        code: 'PAYMENT_INVALID',
      });
      return;
    }

    res.json({
      verified: true,
      receiptToken: verified.receiptToken,
      txRef: verified.payload.txRef,
      amount: verified.payload.amount,
      currency: verified.payload.currency,
      expiresAt: verified.payload.expiresAt,
    });
  } catch (err) {
    console.error('[flutterwave/verify] error:', err);
    res.status(500).json({
      error: 'Unable to verify payment right now. Please try again.',
      code: 'VERIFY_ERROR',
    });
  }
});

// Flutterwave webhook (verifies verif-hash with constant-time compare + re-verifies via API)
app.post('/api/flutterwave/webhook', async (req, res) => {
  try {
    const webhookHash = process.env.FLUTTERWAVE_WEBHOOK_HASH?.trim();
    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY?.trim();
    if (!webhookHash || !secretKey) {
      res.status(503).send('Webhook not configured');
      return;
    }

    const incomingHash = String(req.headers['verif-hash'] || '');
    const a = Buffer.from(incomingHash, 'utf8');
    const b = Buffer.from(webhookHash, 'utf8');
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      res.status(401).send('Invalid signature');
      return;
    }

    const eventData = req.body?.data as Record<string, unknown> | undefined;
    const txId = eventData?.id !== undefined ? String(eventData.id).trim() : '';
    if (!/^\d{1,30}$/.test(txId)) {
      res.status(200).send('Ignored');
      return;
    }

    const verifyRes = await fetch(
      `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(txId)}/verify`,
      {
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const verifyJson = (await verifyRes.json().catch(() => ({}))) as {
      status?: string;
      data?: Record<string, unknown>;
    };
    if (verifyRes.ok && verifyJson.status === 'success' && verifyJson.data) {
      const flwData = verifyJson.data;
      const meta =
        flwData.meta && typeof flwData.meta === 'object'
          ? (flwData.meta as Record<string, unknown>)
          : {};
      const uid = typeof meta.uid === 'string' ? meta.uid : '';
      const planId = String(meta.planId || 'ngn_monthly');
      const plan = PREMIUM_PLANS[planId];
      if (uid && plan) {
        recordVerifiedTransaction(flwData, uid, plan);
      }
    }

    res.status(200).send('OK');
  } catch (err) {
    console.error('[flutterwave/webhook] error:', err);
    res.status(500).send('Error');
  }
});

app.post('/api/ai-advisor', async (req, res) => {
  let headersFlushed = false;
  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    // 1. Verify Firebase Auth ID token
    const user = await verifyBearerUser(req, res);
    if (!user) return;

    // 2. Enforce paid Flutterwave subscription (or bootstrap admin)
    const entitlement = getActiveEntitlement(user, req.headers['x-premium-receipt']);
    if (!entitlement.active) {
      res.status(402).json({
        error: 'Active Flutterwave subscription required to use the AI Advisor.',
        code: 'PAYMENT_REQUIRED',
      });
      return;
    }

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Rate limit reached. Please wait a minute and try again.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'AI service key is not configured on the server yet.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = req.body ?? {};
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const langCode =
      typeof body.language === 'string' && body.language in SUPPORTED_LANGUAGES
        ? body.language
        : 'ha';
    const species =
      typeof body.species === 'string' && ALLOWED_SPECIES.has(body.species)
        ? body.species
        : 'general';
    const wantsStream = body.stream !== false;

    const rawMime = typeof body.imageMimeType === 'string' ? body.imageMimeType.trim().toLowerCase() : '';
    const rawBase64 =
      typeof body.imageBase64 === 'string'
        ? body.imageBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '').replace(/\s+/g, '')
        : '';

    let hasImage = false;
    let safeImageMime = '';
    let safeImageBase64 = '';
    if (rawBase64 || rawMime) {
      if (!ALLOWED_IMAGE_MIME_TYPES.has(rawMime)) {
        res.status(400).json({
          error: 'Only JPEG, PNG, or WebP images are supported.',
          code: 'INVALID_IMAGE_TYPE',
        });
        return;
      }
      if (!rawBase64 || rawBase64.length > 1_500_000 || !BASE64_PATTERN.test(rawBase64)) {
        res.status(400).json({
          error: 'Image is too large or invalid. Please use a smaller photo.',
          code: 'INVALID_IMAGE_DATA',
        });
        return;
      }
      hasImage = true;
      safeImageMime = rawMime;
      safeImageBase64 = rawBase64;
    }

    const message =
      rawMessage ||
      (hasImage
        ? 'Inspect this attached photo carefully, describe what is clearly visible, answer accurately based on what it shows, and give step-by-step practical advice.'
        : '');

    if (!message || message.length > 2000) {
      res.status(400).json({
        error: 'Please enter a valid question (1–2000 characters) or attach a photo.',
        code: 'INVALID_INPUT',
      });
      return;
    }

    const rawHistory: unknown[] = Array.isArray(body.history)
      ? body.history.slice(-10)
      : [];
    const safeHistory: Array<{role: 'user' | 'assistant'; content: string}> =
      rawHistory
        .filter(
          (item: unknown): item is {role: 'user' | 'assistant'; content: string} =>
            Boolean(item) &&
            typeof item === 'object' &&
            ((item as {role?: string}).role === 'user' ||
              (item as {role?: string}).role === 'assistant') &&
            typeof (item as {content?: unknown}).content === 'string'
        )
        .map((item: {role: 'user' | 'assistant'; content: string}) => ({
          role: item.role,
          content: item.content.trim().slice(0, 1200),
        }))
        .filter(
          (item: {role: 'user' | 'assistant'; content: string}) =>
            item.content.length > 0
        );

    const formattedInput =
      safeHistory.length > 0
        ? [
            'Recent chat context:',
            ...safeHistory.map(
              (m: {role: 'user' | 'assistant'; content: string}) =>
                `${m.role === 'user' ? 'Farmer' : 'Advisor'}: ${m.content}`
            ),
            '',
            `Current Question: ${message}`,
          ].join('\n')
        : message;

    const modelInput = hasImage
      ? [
          {
            type: 'image' as const,
            mime_type: safeImageMime,
            data: safeImageBase64,
          },
          {
            type: 'text' as const,
            text: formattedInput,
          },
        ]
      : formattedInput;

    const systemInstruction = buildSystemInstruction(langCode, species);

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();
      headersFlushed = true;

      // Flush an initial ping so proxies open the stream immediately
      res.write(': ok\n\n');

      const stream = await getAIClient().interactions.create({
        model: 'gemini-helium',
        input: modelInput,
        system_instruction: systemInstruction,
        generation_config: {thinking_level: 'minimal'},
        stream: true,
        store: false,
      });

      let sentAny = false;
      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text') {
          const chunk = event.delta.text;
          if (chunk) {
            sentAny = true;
            res.write(`data: ${JSON.stringify({text: chunk})}\n\n`);
          }
        }
      }

      if (!clientClosed) {
        if (!sentAny) {
          res.write(
            `event: error\ndata: ${JSON.stringify({
              error: 'The AI did not return a text response. Please rephrase and try again.',
              code: 'EMPTY_RESPONSE',
            })}\n\n`
          );
        } else {
          res.write('event: done\ndata: {}\n\n');
        }
        res.end();
      }
      return;
    }

    const interaction = await getAIClient().interactions.create({
      model: 'gemini-helium',
      input: modelInput,
      system_instruction: systemInstruction,
      generation_config: {thinking_level: 'minimal'},
      store: false,
    });

    const answer = interaction.output_text?.trim();
    if (!answer) {
      res.status(502).json({
        error: 'The AI did not return a text response. Please rephrase and try again.',
        code: 'EMPTY_RESPONSE',
      });
      return;
    }

    res.json({
      answer,
      language: langCode,
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as {status?: number}).status)
        : 500;
    const rawMsg = err instanceof Error ? err.message : 'Unexpected server error';
    console.error('[api/ai-advisor] error:', status, rawMsg);

    const errPayload =
      status === 429
        ? {
            error: 'AI quota limit reached. Please try again shortly.',
            code: 'RESOURCE_EXHAUSTED',
          }
        : status === 401 || status === 403 || rawMsg.includes('API_KEY_INVALID')
          ? {
              error: 'Server API key is invalid or unauthorized. Check Settings > Secrets.',
              code: 'API_KEY_ERROR',
            }
          : {
              error: 'Unable to reach the AI advisor right now. Please try again.',
              code: 'UPSTREAM_ERROR',
            };

    if (headersFlushed) {
      if (!clientClosed) {
        res.write(`event: error\ndata: ${JSON.stringify(errPayload)}\n\n`);
        res.end();
      }
      return;
    }

    res.status(status === 429 ? 429 : errPayload.code === 'API_KEY_ERROR' ? 403 : 500).json(errPayload);
  }
});

app.post('/api/translate', async (req, res) => {
  try {
    const user = await verifyBearerUser(req, res);
    if (!user) return;

    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkTranslateRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Translation rate limit reached. Please wait a moment.',
        code: 'RATE_LIMITED',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error: 'Translation service is not configured yet.',
        code: 'MISSING_API_KEY',
      });
      return;
    }

    const body = req.body ?? {};
    const targetLang =
      typeof body.targetLanguage === 'string' && body.targetLanguage in SUPPORTED_LANGUAGES
        ? body.targetLanguage
        : '';
    if (!targetLang || targetLang === 'ha') {
      res.json({translations: Array.isArray(body.texts) ? body.texts : []});
      return;
    }

    const rawTexts = Array.isArray(body.texts) ? body.texts : [];
    const texts: string[] = rawTexts
      .slice(0, 60)
      .map((item: unknown) => (typeof item === 'string' ? item.trim().slice(0, 600) : ''));

    if (texts.length === 0) {
      res.json({translations: []});
      return;
    }

    const results: string[] = new Array(texts.length).fill('');
    const missingItems: Array<{index: number; text: string}> = [];

    texts.forEach((text, index) => {
      if (!text) {
        results[index] = '';
        return;
      }
      const cached = getCachedTranslation(targetLang, text);
      if (cached !== undefined) {
        results[index] = cached;
      } else {
        missingItems.push({index, text});
      }
    });

    if (missingItems.length === 0) {
      res.json({translations: results, cached: true});
      return;
    }

    const langSpec = SUPPORTED_LANGUAGES[targetLang];
    const prompt = [
      `Translate every UI/agriculture/livestock string in the JSON array below into ${langSpec.name} (${langSpec.nativeName}).`,
      'Rules:',
      `- Output ONLY a valid JSON array of strings with the EXACT SAME length (${missingItems.length}) and order as the input array.`,
      '- No markdown code fences, no commentary, no extra keys.',
      '- Keep brand names ("Jagorar Kiwo"), chemical/drug names (e.g., Oxytetracycline, Tylosin, Amprolium, Albendazole, Ivermectin, Enrofloxacin), breed terms (Broiler, Layer, Noiler), numbers, percentages, and units (₦, kg, g, ml, L, °C, m², ft) accurate.',
      '- Match UI casing concisely (short button labels stay short).',
      '- NEVER add any "consult a vet" or "call a doctor" text.',
      '- If a string is already clearly in the target language or is purely a proper noun/symbol, keep it cleanly.',
      '',
      `INPUT: ${JSON.stringify(missingItems.map((m) => m.text))}`,
    ].join('\n');

    const interaction = await getAIClient().interactions.create({
      model: 'gemini-helium',
      input: prompt,
      generation_config: {thinking_level: 'minimal'},
      store: false,
    });

    const rawOut = (interaction.output_text || '').trim();
    let jsonSlice = rawOut
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const firstBracket = jsonSlice.indexOf('[');
    const lastBracket = jsonSlice.lastIndexOf(']');
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      jsonSlice = jsonSlice.slice(firstBracket, lastBracket + 1);
    }

    const parsed = JSON.parse(jsonSlice) as unknown;
    if (!Array.isArray(parsed) || parsed.length !== missingItems.length) {
      res.status(502).json({
        error: 'Translation format mismatch. Please retry.',
        code: 'INVALID_TRANSLATION_OUTPUT',
      });
      return;
    }

    missingItems.forEach((item, idx) => {
      const translated =
        typeof parsed[idx] === 'string' && parsed[idx].trim()
          ? parsed[idx].trim()
          : item.text;
      results[item.index] = translated;
      setCachedTranslation(targetLang, item.text, translated);
    });

    res.json({translations: results, cached: false});
  } catch (err) {
    console.error('[api/translate] error:', err instanceof Error ? err.message : err);
    res.status(502).json({
      error: 'Unable to translate text right now.',
      code: 'TRANSLATE_ERROR',
    });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ok: true});
});

if (isProd) {
  const distPath = path.resolve(__dirname, 'dist');
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    const indexFile = path.join(distPath, 'index.html');
    if (fs.existsSync(indexFile)) {
      res.sendFile(indexFile);
    } else {
      res.status(404).send('Build output not found.');
    }
  });
}

async function startDevelopmentServer() {
  const {createServer: createViteServer} = await import('vite');
  const vite = await createViteServer({
    server: {middlewareMode: true},
    appType: 'spa',
  });
  app.use(vite.middlewares);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jagorar Kiwo server running on http://localhost:${PORT}`);
  });
}

// Netlify imports the Express app and hosts it directly. Only start a
// standalone listener when this file is executed as the local Node entry point.
const isDirectExecution =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;

if (isDirectExecution) {
  if (isProd) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Jagorar Kiwo server running on http://localhost:${PORT}`);
    });
  } else {
    startDevelopmentServer().catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
  }
}

export default app;
