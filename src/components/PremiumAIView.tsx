import {
  Camera,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Globe,
  Lock,
  Mic,
  MicOff,
  RefreshCw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ANIMALS } from '../data/animals';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import { auth, logAiUsage } from '../lib/firebase';
import type { AnimalId } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  language: LanguageCode;
  /** Ephemeral in-memory preview only — stripped before localStorage save */
  imagePreviewUrl?: string;
}

interface AttachedImage {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  previewUrl: string;
}

const ALLOWED_CLIENT_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const MAX_IMAGE_DIM = 1024;

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  ha: 'ha-NG',
  en: 'en-NG',
  fr: 'fr-FR',
  ar: 'ar-SA',
  sw: 'sw-KE',
  yo: 'yo-NG',
  ig: 'ig-NG',
  pt: 'pt-PT',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function stripMarkdownForSpeech(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/₦/g, 'Naira ')
    .replace(/\s+/g, ' ')
    .trim();
}

function compressImageToJpeg(file: File): Promise<AttachedImage> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        const scale = Math.min(1, MAX_IMAGE_DIM / Math.max(img.width, img.height));
        const targetW = Math.max(1, Math.round(img.width * scale));
        const targetH = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Image processing is not available in this browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
        const base64 = dataUrl.replace(/^data:image\/jpeg;base64,/, '');
        if (!base64 || base64.length > 1_450_000) {
          reject(new Error('Image is still too large after compression. Try a closer photo.'));
          return;
        }
        resolve({
          base64,
          mimeType: 'image/jpeg',
          previewUrl: dataUrl,
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

interface PremiumAIViewProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isPremium: boolean;
  isAdmin?: boolean;
  userId?: string | null;
  receiptToken?: string | null;
  paymentExpiresAt?: number | null;
  flutterwaveConfigured?: boolean;
  onPaymentVerified: (token: string, expiresAt: number) => void;
  onPaymentInvalid: () => void;
  onOpenSupport?: () => void;
}

/** Safe pure-React markdown renderer (no dangerouslySetInnerHTML) */
function FormattedAnswer({ text }: { text: string }) {
  const lines = text.split('\n');

  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-ink">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <span key={idx}>{part}</span>;
    });
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-ink-muted">
      {lines.map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;

        if (line.startsWith('### ') || line.startsWith('## ') || line.startsWith('# ')) {
          const clean = line.replace(/^#{1,3}\s+/, '');
          return (
            <h4 key={i} className="pt-2 font-display text-base font-semibold text-ink">
              {clean.replace(/\*\*/g, '')}
            </h4>
          );
        }

        if (/^\d+\.\s+/.test(line)) {
          return (
            <p key={i} className="pl-2">
              {renderInline(line)}
            </p>
          );
        }

        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={i} className="flex items-start gap-2 pl-2">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B5E3C] dark:bg-[#86EFAC]" aria-hidden="true" />
              <span>{renderInline(line.slice(2))}</span>
            </div>
          );
        }

        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

const PAYMENT_COPY = {
  ha: {
    payBtn: 'Biya da Flutterwave',
    starting: 'Ana buɗe shafin biyan kuɗi...',
    openCheckout: 'Buɗe Shafin Flutterwave',
    verifyBtn: 'Na biya — Tabbatar yanzu',
    verifying: 'Ana tabbatar da biyan kuɗi...',
    payNote: 'Ana buƙatar biyan kuɗi ta Flutterwave kafin AI Masanin Kiwo ya fara aiki. Bayan ka biya, danna maɓallin tabbatarwa ko komowa kai tsaye.',
    notConfigured: 'Ba a saka maɓallin Flutterwave (FLUTTERWAVE_SECRET_KEY) a Settings > Secrets ba tukuna. Admin ya saka shi domin biyan kuɗi ya fara aiki kai tsaye.',
    paidSuccess: 'An tabbatar da biyan kuɗi! An buɗe maka Premium & AI Masanin Kiwo na kwana 30.',
    pendingLabel: 'Lambar Biyan Kuɗi (tx_ref):',
    openAI: 'Buɗe AI Masanin Kiwo',
    adminActive: 'Asusun Admin — Kana da cikakkiyar dama',
    expiresLabel: 'Zai ƙare:',
    attachPhoto: 'Binciken Hoto',
    removePhoto: 'Cire hoto',
    photoReady: 'An shirya hoton don binciken AI',
    defaultImagePrompt: 'Bincika wannan hoto na dabba ko kashi daki-daki: menene alamomin da ake gani, me zai iya zama dalili, matakin gaggawa, magani da adadi, da rigakafi.',
    invalidImageType: 'Zaɓi hoton JPEG, PNG, ko WebP kawai.',
    imageTooLarge: 'Hoton ya yi girma sosai (iyaka 12MB).',
    sentWithPhoto: 'Hoto don bincike',
    micStart: 'Yi magana',
    micStop: 'Tsayar da murya',
    micListening: 'Ina sauraron ka... Yi magana yanzu.',
    micUnsupported: 'Wannan browser baya goyon bayan rubutun murya. Gwada Chrome ko ka rubuta tambayarka.',
    micPermissionDenied: 'An hana izinin makirofon. Ba da izini a browser don yin magana.',
    micError: 'Ba a ji murya sosai ba. Sake danna makirofon ka yi magana.',
    listen: 'Saurari',
    stopListen: 'Dakata',
    autoReadOn: 'Karatu Kai-tsaye: A kunne',
    autoReadOff: 'Karatu Kai-tsaye',
    ttsUnsupported: 'Wannan browser baya goyon bayan karanta amsa a bayyane.',
  },
  en: {
    payBtn: 'Pay with Flutterwave',
    starting: 'Starting Flutterwave checkout...',
    openCheckout: 'Open Flutterwave Checkout',
    verifyBtn: 'I have paid — Verify now',
    verifying: 'Verifying payment...',
    payNote: 'Live Flutterwave payment is required before the AI Advisor activates. Complete checkout and verify to unlock for 30 days.',
    notConfigured: 'FLUTTERWAVE_SECRET_KEY is not configured in Settings > Secrets yet. Add your live Flutterwave secret key to accept payments.',
    paidSuccess: 'Payment verified! Premium & AI Advisor are now unlocked for 30 days.',
    pendingLabel: 'Payment Reference (tx_ref):',
    openAI: 'Open AI Advisor',
    adminActive: 'Admin Account — Full access active',
    expiresLabel: 'Expires:',
    attachPhoto: 'Scan Photo',
    removePhoto: 'Remove photo',
    photoReady: 'Photo ready for AI diagnostics',
    defaultImagePrompt: 'Analyze this livestock or droppings photo step by step: visible signs, likely cause, immediate action, treatment and dose with withdrawal period, and prevention.',
    invalidImageType: 'Please choose a JPEG, PNG, or WebP image.',
    imageTooLarge: 'Image file is too large (max 12MB).',
    sentWithPhoto: 'Photo attached for analysis',
    micStart: 'Speak',
    micStop: 'Stop listening',
    micListening: 'Listening... speak your question now.',
    micUnsupported: 'Voice dictation is not supported in this browser. Try Chrome or type your question.',
    micPermissionDenied: 'Microphone permission was denied. Allow microphone access in your browser.',
    micError: 'Could not catch speech clearly. Tap the mic and try again.',
    listen: 'Listen',
    stopListen: 'Stop',
    autoReadOn: 'Auto-read: On',
    autoReadOff: 'Auto-read',
    ttsUnsupported: 'Read-aloud speech is not supported in this browser.',
  },
};

export function PremiumAIView({
  language,
  onChangeLanguage,
  isPremium,
  isAdmin = false,
  userId = null,
  receiptToken = null,
  paymentExpiresAt = null,
  flutterwaveConfigured = true,
  onPaymentVerified,
  onPaymentInvalid,
  onOpenSupport,
}: PremiumAIViewProps) {
  const t = TRANSLATIONS[language].premium;
  const pCopy = language === 'ha' ? PAYMENT_COPY.ha : PAYMENT_COPY.en;
  const activeLangObj = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  const [tab, setTab] = useState<'plan' | 'ai'>(isPremium ? 'ai' : 'plan');
  const [selectedPlan, setSelectedPlan] = useState<'ngn_monthly' | 'usd_monthly'>('ngn_monthly');
  const [checkoutLink, setCheckoutLink] = useState<string | null>(null);
  const [pendingTxRef, setPendingTxRef] = useState<string | null>(() => {
    try {
      return userId ? window.sessionStorage.getItem(`jk_fw_tx_${userId}`) : null;
    } catch {
      return null;
    }
  });
  const [payBusy, setPayBusy] = useState(false);
  const [verifyBusy, setVerifyBusy] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [paySuccess, setPaySuccess] = useState<string | null>(null);
  const [species, setSpecies] = useState<AnimalId | 'general'>('general');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.localStorage.getItem('jk_ai_chat');
      return saved ? (JSON.parse(saved) as ChatMessage[]) : [];
    } catch {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoRead, setAutoRead] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const autoReadRef = useRef(false);
  const baseInputRef = useRef('');

  useEffect(() => {
    autoReadRef.current = autoRead;
  }, [autoRead]);

  const verifyPayment = useCallback(
    async (txRef: string, transactionId?: string | null) => {
      if (!txRef || verifyBusy) return;
      setPayError(null);
      setPaySuccess(null);
      setVerifyBusy(true);
      try {
        const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
        const res = await fetch('/api/flutterwave/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
          },
          body: JSON.stringify({
            tx_ref: txRef,
            transaction_id: transactionId || undefined,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          verified?: boolean;
          receiptToken?: string;
          expiresAt?: number;
          error?: string;
        };
        if (!res.ok || !data.verified || !data.receiptToken) {
          throw new Error(data.error || 'Payment not confirmed yet.');
        }
        try {
          if (userId) window.sessionStorage.removeItem(`jk_fw_tx_${userId}`);
        } catch {}
        setPendingTxRef(null);
        setCheckoutLink(null);
        setPaySuccess(pCopy.paidSuccess);
        onPaymentVerified(data.receiptToken, data.expiresAt || Date.now() + 30 * 86400_000);
        setTab('ai');
      } catch (err) {
        setPayError(err instanceof Error ? err.message : 'Unable to verify payment.');
      } finally {
        setVerifyBusy(false);
      }
    },
    [onPaymentVerified, pCopy.paidSuccess, userId, verifyBusy]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const txRef = params.get('tx_ref');
    const txId = params.get('transaction_id');
    if (txRef && userId && !isPremium) {
      window.history.replaceState({}, document.title, window.location.pathname);
      void verifyPayment(txRef, txId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    try {
      const sanitized = messages.slice(-20).map(({ imagePreviewUrl: _drop, ...rest }) => rest);
      window.localStorage.setItem('jk_ai_chat', JSON.stringify(sanitized));
    } catch {}
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: streamingId ? 'auto' : 'smooth' });
  }, [messages, loading, streamingId]);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    setSpeakingId(null);
  }, []);

  const speakMessage = useCallback(
    (id: string, text: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setErrorMsg(pCopy.ttsUnsupported);
        return;
      }
      if (speakingId === id) {
        stopSpeaking();
        return;
      }
      const clean = stripMarkdownForSpeech(text);
      if (!clean) return;
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        const targetLang = SPEECH_LANG_MAP[language] || 'en-NG';
        utterance.lang = targetLang;
        utterance.rate = 0.96;
        utterance.pitch = 1;
        const voices = window.speechSynthesis.getVoices();
        const exact = voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase());
        const prefix = voices.find((v) =>
          v.lang.toLowerCase().startsWith(targetLang.slice(0, 2).toLowerCase())
        );
        if (exact || prefix) {
          utterance.voice = exact || prefix || null;
        }
        utterance.onend = () => {
          setSpeakingId((cur) => (cur === id ? null : cur));
        };
        utterance.onerror = () => {
          setSpeakingId((cur) => (cur === id ? null : cur));
        };
        setSpeakingId(id);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeakingId(null);
      }
    },
    [language, pCopy.ttsUnsupported, speakingId, stopSpeaking]
  );

  const toggleListening = useCallback(() => {
    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setListening(false);
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setErrorMsg(pCopy.micUnsupported);
      return;
    }

    stopSpeaking();
    setErrorMsg(null);
    baseInputRef.current = input.trim();

    try {
      const recognition = new Ctor();
      recognition.lang = SPEECH_LANG_MAP[language] || 'en-NG';
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
      };

      recognition.onresult = (event) => {
        let finalText = '';
        let interimText = '';
        for (let i = 0; i < event.results.length; i += 1) {
          const result = event.results[i];
          const chunk = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalText += chunk;
          } else {
            interimText += chunk;
          }
        }
        const combined = `${finalText} ${interimText}`.replace(/\s+/g, ' ').trim();
        const nextValue = baseInputRef.current
          ? `${baseInputRef.current} ${combined}`.trim()
          : combined;
        setInput(nextValue);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMsg(pCopy.micPermissionDenied);
        } else if (event.error !== 'aborted') {
          setErrorMsg(pCopy.micError);
        }
        setListening(false);
      };

      recognition.onend = () => {
        recognitionRef.current = null;
        setListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setListening(false);
      setErrorMsg(pCopy.micError);
    }
  }, [input, language, listening, pCopy.micError, pCopy.micPermissionDenied, pCopy.micUnsupported, stopSpeaking]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      try {
        recognitionRef.current?.abort();
      } catch {}
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
    };
  }, []);

  const stopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setStreamingId(null);
  };

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ALLOWED_CLIENT_MIMES.has(file.type.toLowerCase())) {
      setErrorMsg(pCopy.invalidImageType);
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg(pCopy.imageTooLarge);
      return;
    }
    setErrorMsg(null);
    setImageBusy(true);
    try {
      const compressed = await compressImageToJpeg(file);
      setAttachedImage(compressed);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : pCopy.invalidImageType);
    } finally {
      setImageBusy(false);
    }
  };

  const sendQuestion = async (questionText: string) => {
    const trimmed = questionText.trim();
    const imageToSend = attachedImage;
    const effectiveText = trimmed || (imageToSend ? pCopy.defaultImagePrompt : '');
    if (!effectiveText || loading) return;

    if (!navigator.onLine) {
      setErrorMsg(t.aiOfflineError);
      return;
    }

    if (listening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setListening(false);
    }
    stopSpeaking();

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorMsg(null);
    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `u-${now}`,
      role: 'user',
      content: trimmed || pCopy.sentWithPhoto,
      language,
      imagePreviewUrl: imageToSend?.previewUrl,
    };
    const aiMsgId = `a-${now + 1}`;
    const priorHistory = messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setAttachedImage(null);
    setLoading(true);
    setStreamingId(aiMsgId);

    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (idToken) {
        headers.Authorization = `Bearer ${idToken}`;
      }
      if (receiptToken) {
        headers['X-Premium-Receipt'] = receiptToken;
      }

      const res = await fetch('/api/ai-advisor', {
        method: 'POST',
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          message: effectiveText,
          language,
          species,
          stream: true,
          history: priorHistory,
          ...(imageToSend
            ? {
                imageBase64: imageToSend.base64,
                imageMimeType: imageToSend.mimeType,
              }
            : {}),
        }),
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
        if (res.status === 402 || data.code === 'PAYMENT_REQUIRED') {
          onPaymentInvalid();
          setTab('plan');
        }
        throw new Error(data.error || t.aiErrorFallback);
      }

      if (contentType.includes('text/event-stream') && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';
        let inserted = false;

        const appendChunk = (chunk: string) => {
          accumulated += chunk;
          if (!inserted) {
            inserted = true;
            setLoading(false);
            setMessages((prev) => [
              ...prev,
              { id: aiMsgId, role: 'assistant', content: accumulated, language },
            ]);
          } else {
            const snapshot = accumulated;
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMsgId ? { ...m, content: snapshot } : m))
            );
          }
        };

        let streamDone = false;
        while (!streamDone) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split('\n\n');
          buffer = blocks.pop() ?? '';

          for (const block of blocks) {
            const lines = block.split('\n');
            let eventName = 'message';
            let dataLine = '';
            for (const line of lines) {
              if (line.startsWith('event:')) {
                eventName = line.slice(6).trim();
              } else if (line.startsWith('data:')) {
                dataLine += line.slice(5).trim();
              }
            }
            if (!dataLine) continue;

            if (eventName === 'error') {
              let errText = t.aiErrorFallback;
              try {
                const parsed = JSON.parse(dataLine) as { error?: string };
                if (parsed.error) errText = parsed.error;
              } catch {}
              throw new Error(errText);
            }

            if (eventName === 'done') {
              streamDone = true;
              break;
            }

            try {
              const parsed = JSON.parse(dataLine) as { text?: string };
              if (parsed.text) {
                appendChunk(parsed.text);
              }
            } catch {}
          }
        }

        if (!inserted) {
          throw new Error(t.aiErrorFallback);
        }
        if (autoReadRef.current && accumulated.trim()) {
          speakMessage(aiMsgId, accumulated);
        }
        if (userId) {
          void logAiUsage(userId, species, language);
        }
      } else {
        const data = (await res.json().catch(() => ({}))) as {
          answer?: string;
          error?: string;
        };
        const answerText = data.answer;
        if (!answerText) {
          throw new Error(data.error || t.aiErrorFallback);
        }
        setMessages((prev) => [
          ...prev,
          { id: aiMsgId, role: 'assistant', content: answerText, language },
        ]);
        if (autoReadRef.current) {
          speakMessage(aiMsgId, answerText);
        }
        if (userId) {
          void logAiUsage(userId, species, language);
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const msg = err instanceof Error && err.message ? err.message : t.aiErrorFallback;
      setErrorMsg(msg);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setLoading(false);
      setStreamingId(null);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {}
  };

  const startFlutterwaveCheckout = async () => {
    setPayError(null);
    setPaySuccess(null);
    setPayBusy(true);
    try {
      const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
      const res = await fetch('/api/flutterwave/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({ planId: selectedPlan }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        link?: string;
        txRef?: string;
        error?: string;
      };
      if (!res.ok || !data.link || !data.txRef || !data.link.startsWith('https://')) {
        throw new Error(data.error || 'Could not start Flutterwave checkout.');
      }
      setCheckoutLink(data.link);
      setPendingTxRef(data.txRef);
      try {
        if (userId) window.sessionStorage.setItem(`jk_fw_tx_${userId}`, data.txRef);
      } catch {}
    } catch (err) {
      setPayError(err instanceof Error ? err.message : 'Unable to start payment.');
    } finally {
      setPayBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-border-subtle pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
              {t.kicker}
            </p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {t.title}
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
              {t.subtitle}
            </p>
          </div>
          {isPremium && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{t.activeStatus}</span>
            </span>
          )}
        </div>

        {/* Inline Tab Switcher + Language Quick Selector */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 rounded-lg bg-surface-muted p-1">
            <button
              type="button"
              onClick={() => setTab('plan')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                tab === 'plan'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <span>{t.tabPlan}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('ai')}
              className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                tab === 'ai'
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{t.tabAI}</span>
            </button>
          </div>

          <div data-no-translate className="flex items-center gap-2 text-sm">
            <Globe className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <label htmlFor="premium-lang" className="sr-only">
              {TRANSLATIONS[language].theme.langLabel}
            </label>
            <select
              id="premium-lang"
              data-no-translate
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="h-10 rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink focus:border-[#1B5E3C] focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.nativeName} · {lang.region}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tab 1: Plan Comparison */}
      {tab === 'plan' && (
        <div className="mt-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Free Card */}
            <div className="flex flex-col rounded-2xl border border-border-subtle bg-surface p-6 sm:p-8">
              <p className="text-sm font-medium text-ink-soft">{t.freeTitle}</p>
              <p className="mt-2 font-mono text-3xl font-semibold text-ink tabular-nums">
                {t.freePrice}
              </p>
              <p className="mt-2 text-sm text-ink-muted">{t.freeDesc}</p>

              <ul className="mt-6 space-y-3 text-sm text-ink-muted flex-1">
                {t.freeFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {!isPremium && (
                <p className="mt-6 text-xs text-ink-soft">{pCopy.payNote}</p>
              )}
            </div>

            {/* Premium Card with Live Flutterwave Checkout */}
            <div className="flex flex-col rounded-2xl border border-[#1B5E3C] bg-accent-soft p-6 sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                  {t.proTitle}
                </p>
                {isPremium && (
                  <span className="text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                    {isAdmin ? pCopy.adminActive : t.activeStatus}
                  </span>
                )}
              </div>

              {/* Currency / Plan Selector */}
              {!isPremium && (
                <div className="mt-4 inline-flex w-fit rounded-lg bg-surface p-1 border border-border-subtle">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('ngn_monthly')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedPlan === 'ngn_monthly'
                        ? 'bg-[#1B5E3C] text-white'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    NGN · ₦2,500
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('usd_monthly')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedPlan === 'usd_monthly'
                        ? 'bg-[#1B5E3C] text-white'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    USD · $2.50
                  </button>
                </div>
              )}

              <div className="mt-3 flex items-baseline gap-2">
                <span className="font-mono text-3xl font-semibold text-ink tabular-nums">
                  {selectedPlan === 'usd_monthly' ? t.proPriceUsd : t.proPriceNaira}
                </span>
                <span className="font-mono text-sm text-ink-muted tabular-nums">
                  {t.proCycle}
                </span>
              </div>
              <p className="mt-2 text-sm text-ink-muted">{t.proDesc}</p>

              <ul className="mt-6 space-y-3 text-sm text-ink flex-1">
                {t.proFeatures.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {paymentExpiresAt && !isAdmin && isPremium && (
                <p className="mt-4 text-xs text-ink-soft">
                  {pCopy.expiresLabel} {new Date(paymentExpiresAt).toLocaleDateString()}
                </p>
              )}

              {!flutterwaveConfigured && !isPremium && (
                <div className="mt-5 flex items-start gap-2 rounded-lg border border-[#FCD34D] bg-warning-soft p-3 text-xs text-[#78350F] dark:border-[#92400E] dark:text-[#FDE68A]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{pCopy.notConfigured}</span>
                </div>
              )}

              {payError && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft p-3 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{payError}</span>
                </div>
              )}

              {paySuccess && (
                <div className="mt-4 flex items-start gap-2 rounded-lg border border-[#BBD5C5] bg-surface p-3 text-xs font-medium text-[#1B5E3C] dark:border-[#2C4235] dark:text-[#86EFAC]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{paySuccess}</span>
                </div>
              )}

              {isPremium ? (
                <button
                  type="button"
                  onClick={() => setTab('ai')}
                  className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] cursor-pointer"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>{pCopy.openAI}</span>
                </button>
              ) : (
                <div className="mt-6 space-y-2.5">
                  {!checkoutLink ? (
                    <button
                      type="button"
                      disabled={payBusy || !flutterwaveConfigured}
                      onClick={() => void startFlutterwaveCheckout()}
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] disabled:opacity-50 cursor-pointer"
                    >
                      <CreditCard className="h-4 w-4" aria-hidden="true" />
                      <span>{payBusy ? pCopy.starting : pCopy.payBtn}</span>
                    </button>
                  ) : (
                    <a
                      href={checkoutLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D]"
                    >
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>{pCopy.openCheckout}</span>
                    </a>
                  )}

                  {pendingTxRef && (
                    <div className="space-y-2 rounded-lg border border-border-subtle bg-surface p-3">
                      <p data-no-translate className="text-[11px] font-mono text-ink-soft break-all">
                        {pCopy.pendingLabel} {pendingTxRef}
                      </p>
                      <button
                        type="button"
                        disabled={verifyBusy}
                        onClick={() => void verifyPayment(pendingTxRef)}
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[#1B5E3C] bg-canvas px-4 text-xs font-semibold text-[#1B5E3C] hover:bg-accent-soft disabled:opacity-50 dark:text-[#86EFAC] cursor-pointer"
                      >
                        <RefreshCw className={`h-3.5 w-3.5 ${verifyBusy ? 'animate-spin' : ''}`} aria-hidden="true" />
                        <span>{verifyBusy ? pCopy.verifying : pCopy.verifyBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}

              {onOpenSupport && !isAdmin && (
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="mt-4 w-full text-center text-xs font-medium text-[#1B5E3C] hover:underline dark:text-[#86EFAC] cursor-pointer"
                >
                  {language === 'ha'
                    ? 'Ka biya kuɗi amma bai buɗe ba? Tura wa Admin saƙo →'
                    : 'Paid and still locked? Message Admin for help →'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Live Smart AI Advisor */}
      {tab === 'ai' && (
        <div className="mt-8">
          {!isPremium ? (
            <div className="rounded-2xl border border-border-subtle bg-surface p-8 text-center max-w-2xl mx-auto">
              <Lock className="mx-auto h-10 w-10 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
              <h2 className="mt-4 font-display text-2xl font-semibold text-ink">
                {t.aiLockedTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {pCopy.payNote}
              </p>
              <button
                type="button"
                onClick={() => setTab('plan')}
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#1B5E3C] px-6 text-sm font-semibold text-white hover:bg-[#14472D] cursor-pointer"
              >
                <CreditCard className="h-4 w-4" aria-hidden="true" />
                <span>{pCopy.payBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Top Controls Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface p-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-ink">
                    {t.aiHeading} · {activeLangObj.nativeName}
                  </h2>
                  <p className="text-xs text-ink-soft">{t.aiSub}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="flex items-center gap-2 text-xs">
                    <label htmlFor="ai-species" className="text-ink-soft">
                      {t.aiSpeciesLabel}
                    </label>
                    <select
                      id="ai-species"
                      value={species}
                      onChange={(e) => setSpecies(e.target.value as AnimalId | 'general')}
                      className="h-9 rounded-lg border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink focus:border-[#1B5E3C] focus:outline-none"
                    >
                      <option value="general">{t.aiSpeciesAll}</option>
                      {ANIMALS.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button
                    type="button"
                    aria-pressed={autoRead}
                    onClick={() => {
                      const next = !autoRead;
                      setAutoRead(next);
                      if (!next) stopSpeaking();
                    }}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                      autoRead
                        ? 'border-[#1B5E3C] bg-accent-soft text-[#1B5E3C] dark:text-[#86EFAC]'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:text-ink'
                    }`}
                  >
                    {autoRead ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{autoRead ? pCopy.autoReadOn : pCopy.autoReadOff}</span>
                  </button>

                  {messages.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setMessages([]);
                        setErrorMsg(null);
                      }}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-canvas px-3 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t.aiClear}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Chat History Box */}
              <div className="flex min-h-[380px] max-h-[580px] flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface">
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  {messages.length === 0 ? (
                    <div className="space-y-5 py-4">
                      <p className="max-w-2xl text-sm leading-relaxed text-ink-muted">
                        {t.aiWelcome}
                      </p>
                      <div>
                        <p className="text-xs font-semibold text-ink-soft mb-2.5">
                          {t.aiExamplesLabel}
                        </p>
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          {t.aiExamples.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => sendQuestion(prompt)}
                              className="rounded-lg border border-border-subtle bg-canvas p-3.5 text-start text-xs leading-relaxed text-ink transition-colors hover:border-[#1B5E3C] cursor-pointer"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          msg.role === 'user' ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          data-no-translate
                          className={`max-w-[92%] sm:max-w-[82%] rounded-xl px-4 py-3 ${
                            msg.role === 'user'
                              ? 'bg-[#1B5E3C] text-white text-sm leading-relaxed'
                              : 'bg-canvas border border-surface-muted'
                          }`}
                        >
                          {msg.role === 'user' ? (
                            <div className="space-y-2">
                              {msg.imagePreviewUrl && (
                                <img
                                  src={msg.imagePreviewUrl}
                                  alt={pCopy.sentWithPhoto}
                                  className="max-h-40 w-auto rounded-lg border border-white/25 object-cover"
                                />
                              )}
                              <p>{msg.content}</p>
                            </div>
                          ) : (
                            <>
                              <FormattedAnswer text={msg.content} />
                              {streamingId === msg.id && (
                                <span
                                  className="mt-1 inline-block h-3.5 w-1.5 animate-pulse bg-[#1B5E3C] dark:bg-[#86EFAC]"
                                  aria-hidden="true"
                                />
                              )}
                            </>
                          )}
                        </div>
                        {msg.role === 'assistant' && streamingId !== msg.id && (
                          <div className="mt-1.5 flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => speakMessage(msg.id, msg.content)}
                              className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors cursor-pointer ${
                                speakingId === msg.id
                                  ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                                  : 'text-ink-soft hover:text-ink'
                              }`}
                            >
                              {speakingId === msg.id ? (
                                <>
                                  <VolumeX className="h-3 w-3" aria-hidden="true" />
                                  <span>{pCopy.stopListen}</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="h-3 w-3" aria-hidden="true" />
                                  <span>{pCopy.listen}</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-soft hover:text-ink cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                                  <span>{t.aiCopied}</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" aria-hidden="true" />
                                  <span>{t.aiCopy}</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}

                  {loading && (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-canvas px-4 py-3 text-xs font-medium text-ink-muted">
                      <Sparkles className="h-4 w-4 animate-pulse text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                      <span>{t.aiThinking}</span>
                    </div>
                  )}

                  {errorMsg && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft p-3.5 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
                    >
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div ref={endRef} />
                </div>

                {/* Input Bar */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendQuestion(input);
                  }}
                  className="border-t border-border-subtle bg-canvas p-3 sm:p-4 space-y-2.5"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    capture="environment"
                    onChange={(e) => void handleFileSelected(e)}
                    className="hidden"
                    aria-label={pCopy.attachPhoto}
                  />

                  {attachedImage && (
                    <div className="flex items-center gap-3 rounded-lg border border-[#BBD5C5] bg-surface p-2 dark:border-[#2C4235]">
                      <img
                        src={attachedImage.previewUrl}
                        alt={pCopy.photoReady}
                        className="h-12 w-12 shrink-0 rounded-md object-cover border border-border-subtle"
                      />
                      <span className="flex-1 text-xs font-medium text-ink truncate">
                        {pCopy.photoReady}
                      </span>
                      <button
                        type="button"
                        onClick={() => setAttachedImage(null)}
                        aria-label={pCopy.removePhoto}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-surface-muted hover:text-ink cursor-pointer"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}

                  {listening && (
                    <div className="flex items-center gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft px-3 py-2 text-xs font-medium text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]">
                      <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-pulse" aria-hidden="true" />
                      <span>{pCopy.micListening}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-2 sm:flex-row">
                    <textarea
                      rows={2}
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          void sendQuestion(input);
                        }
                      }}
                      placeholder={t.aiPlaceholder}
                      disabled={loading || Boolean(streamingId)}
                      className="flex-1 resize-none rounded-lg border border-border-subtle bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none disabled:opacity-60"
                    />
                    <div className="flex shrink-0 items-stretch gap-2">
                      <button
                        type="button"
                        disabled={loading || Boolean(streamingId)}
                        onClick={toggleListening}
                        title={listening ? pCopy.micStop : pCopy.micStart}
                        aria-label={listening ? pCopy.micStop : pCopy.micStart}
                        aria-pressed={listening}
                        className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                          listening
                            ? 'border-[#DC2626] bg-[#DC2626] text-white'
                            : 'border-border-subtle bg-surface text-ink hover:border-[#1B5E3C]'
                        }`}
                      >
                        {listening ? (
                          <MicOff className="h-4 w-4 animate-pulse" aria-hidden="true" />
                        ) : (
                          <Mic className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                        )}
                        <span className="sm:hidden">{listening ? pCopy.micStop : pCopy.micStart}</span>
                      </button>
                      <button
                        type="button"
                        disabled={loading || Boolean(streamingId) || imageBusy}
                        onClick={() => fileInputRef.current?.click()}
                        title={pCopy.attachPhoto}
                        aria-label={pCopy.attachPhoto}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-3.5 text-xs font-semibold text-ink transition-colors hover:border-[#1B5E3C] disabled:opacity-50 cursor-pointer"
                      >
                        <Camera className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                        <span className="sm:hidden">{pCopy.attachPhoto}</span>
                      </button>
                      {loading || streamingId ? (
                        <button
                          type="button"
                          onClick={stopStreaming}
                          className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg border border-border-subtle bg-surface px-5 text-sm font-semibold text-ink transition-colors hover:border-[#991B1B] cursor-pointer"
                          aria-label="Stop"
                        >
                          <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={(!input.trim() && !attachedImage) || imageBusy}
                          className="inline-flex min-h-[44px] flex-1 sm:flex-none items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] disabled:opacity-50 cursor-pointer"
                        >
                          <Send className="h-4 w-4" aria-hidden="true" />
                          <span>{t.aiSend}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </form>
              </div>

              {/* Practical Label & Withdrawal Reminder */}
              <div className="flex items-start gap-2.5 rounded-lg border border-[#FCD34D] bg-warning-soft p-3.5 text-xs leading-relaxed text-[#78350F] dark:border-[#92400E] dark:text-[#FDE68A]">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
                <span>{t.aiSafetyNote}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
