import {
  CheckCircle2,
  Clock,
  CreditCard,
  HelpCircle,
  MessageSquare,
  Pill,
  RefreshCw,
  Send,
  ShieldAlert,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type { LanguageCode } from '../i18n/translations';
import type {
  SupportCategory,
  SupportMessageRecord,
  SupportStatus,
  UserProfileRecord,
} from '../types';

interface SupportViewProps {
  currentUser: UserProfileRecord;
  language: LanguageCode;
  initialCategory?: SupportCategory;
}

const CATEGORIES: {
  id: SupportCategory;
  haLabel: string;
  enLabel: string;
  haHint: string;
  enHint: string;
  icon: typeof CreditCard;
}[] = [
  {
    id: 'payment',
    haLabel: 'Biya / Premium bai buɗe ba',
    enLabel: 'Payment / Premium Issue',
    haHint: 'Idan ka biya kuɗi ta Flutterwave amma AI bai buɗe maka ba',
    enHint: 'If you paid via Flutterwave and Premium has not unlocked',
    icon: CreditCard,
  },
  {
    id: 'medicine',
    haLabel: 'Taimako akan Magani',
    enLabel: 'Medicine Help',
    haHint: 'Tambaya akan adadin magani, allura, ko lafiyar dabbobi',
    enHint: 'Ask about dosages, vaccines, or treatment guidance',
    icon: Pill,
  },
  {
    id: 'question',
    haLabel: 'Tambayar Kiwo / Manhaja',
    enLabel: 'General Question',
    haHint: 'Kowace tambaya akan kiwo ko yadda manhajar ke aiki',
    enHint: 'Questions about farming or how to use the app',
    icon: HelpCircle,
  },
  {
    id: 'other',
    haLabel: 'Sauran Saƙo',
    enLabel: 'Other Message',
    haHint: 'Shawara, ƙorafi, ko bukatar ƙarin bayani daga Admin',
    enHint: 'Feedback, suggestions, or other requests for Admin',
    icon: MessageSquare,
  },
];

function extractMs(ts: unknown): number | undefined {
  if (ts && typeof ts === 'object' && 'toMillis' in ts) {
    const fn = (ts as { toMillis?: () => number }).toMillis;
    if (typeof fn === 'function') return fn.call(ts);
  }
  return undefined;
}

function makeMessageId(): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `msg-${Date.now()}-${rand}`;
}

export function SupportView({
  currentUser,
  language,
  initialCategory = 'question',
}: SupportViewProps) {
  const isHa = language === 'ha';

  const [category, setCategory] = useState<SupportCategory>(initialCategory);
  const [subject, setSubject] = useState('');
  const [paymentRef, setPaymentRef] = useState(() => {
    try {
      return window.sessionStorage.getItem(`jk_fw_tx_${currentUser.uid}`) || '';
    } catch {
      return '';
    }
  });
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [tickets, setTickets] = useState<SupportMessageRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const loadMyMessages = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const snap = await getDocs(
        query(
          collection(db, 'supportMessages'),
          where('userId', '==', currentUser.uid),
          limit(30)
        )
      );
      const rows: SupportMessageRecord[] = snap.docs
        .map((d) => {
          const data = d.data() as Record<string, unknown>;
          const catRaw = String(data.category || 'question');
          const cat: SupportCategory =
            catRaw === 'payment' || catRaw === 'medicine' || catRaw === 'other'
              ? catRaw
              : 'question';
          const statusRaw = String(data.status || 'open');
          const status: SupportStatus =
            statusRaw === 'replied' || statusRaw === 'resolved' ? statusRaw : 'open';
          return {
            id: String(data.id || d.id),
            userId: String(data.userId || ''),
            userName: String(data.userName || ''),
            userEmail: String(data.userEmail || ''),
            category: cat,
            subject: String(data.subject || ''),
            paymentRef: String(data.paymentRef || ''),
            message: String(data.message || ''),
            status,
            adminReply: String(data.adminReply || ''),
            repliedBy: String(data.repliedBy || ''),
            createdAtMs: extractMs(data.createdAt),
            updatedAtMs: extractMs(data.updatedAt),
          };
        })
        .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
      setTickets(rows);
    } catch (error) {
      setErrorMsg(
        isHa
          ? 'An kasa ɗauko saƙonninka yanzu. Sake gwadawa.'
          : 'Could not load your messages right now.'
      );
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.LIST, 'supportMessages');
      }
    } finally {
      setLoading(false);
    }
  }, [currentUser.uid, isHa]);

  useEffect(() => {
    void loadMyMessages();
  }, [loadMyMessages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSubject = subject.trim().slice(0, 120);
    const cleanMessage = message.trim().slice(0, 1500);
    const cleanRef = category === 'payment' ? paymentRef.trim().slice(0, 120) : '';
    const cleanName = (currentUser.displayName || '').trim().slice(0, 120);
    const cleanEmail = (currentUser.email || '').trim().slice(0, 200);

    if (!cleanSubject || !cleanMessage || sending) return;

    setSending(true);
    setSendSuccess(null);
    setErrorMsg(null);

    const id = makeMessageId();
    try {
      await setDoc(doc(db, 'supportMessages', id), {
        id,
        userId: currentUser.uid,
        userName: cleanName,
        userEmail: cleanEmail,
        category,
        subject: cleanSubject,
        paymentRef: cleanRef,
        message: cleanMessage,
        status: 'open',
        adminReply: '',
        repliedBy: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const optimistic: SupportMessageRecord = {
        id,
        userId: currentUser.uid,
        userName: cleanName,
        userEmail: cleanEmail,
        category,
        subject: cleanSubject,
        paymentRef: cleanRef,
        message: cleanMessage,
        status: 'open',
        adminReply: '',
        repliedBy: '',
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
      setTickets((prev) => [optimistic, ...prev]);
      setSubject('');
      setMessage('');
      setSendSuccess(
        isHa
          ? 'An tura saƙonka ga Admin! Za ka ga amsa a nan da zarar ya duba.'
          : 'Your message has been sent to Admin. Any reply will appear below.'
      );
    } catch (error) {
      setErrorMsg(
        isHa
          ? 'An kasa tura saƙon. Duba intanet ka sake gwadawa.'
          : 'Could not send message. Check your connection and try again.'
      );
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.CREATE, `supportMessages/${id}`);
      }
    } finally {
      setSending(false);
    }
  };

  const getStatusMeta = (status: SupportStatus) => {
    if (status === 'resolved') {
      return {
        label: isHa ? 'An warware' : 'Resolved',
        cls: 'text-[#1B5E3C] dark:text-[#86EFAC]',
        icon: CheckCircle2,
      };
    }
    if (status === 'replied') {
      return {
        label: isHa ? 'Admin ya amsa' : 'Replied',
        cls: 'text-[#1B5E3C] dark:text-[#86EFAC]',
        icon: CheckCircle2,
      };
    }
    return {
      label: isHa ? 'Yana jira' : 'Pending',
      cls: 'text-[#B45309] dark:text-[#FCD34D]',
      icon: Clock,
    };
  };

  const getCatLabel = (cat: SupportCategory) => {
    const found = CATEGORIES.find((c) => c.id === cat) ?? CATEGORIES[2];
    return isHa ? found.haLabel : found.enLabel;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            <span>{isHa ? 'Taimako & Tallafi Kai-Tsaye' : 'Help & Support'}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {isHa ? 'Tura saƙo ga Admin' : 'Contact Admin'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {isHa
              ? 'Ka biya kuɗi amma Premium bai buɗe ba, ko kana da tambaya akan magani ko kiwo? Tura mana saƙo kai-tsaye, za mu duba mu ba ka amsa a nan.'
              : 'Paid for Premium and it has not unlocked, or need help with medicine or livestock care? Send a direct message to Admin and view replies here.'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadMyMessages()}
          disabled={loading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#1B5E3C] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{isHa ? 'Duba sabbin amsoshi' : 'Check replies'}</span>
        </button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Composer Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-5 rounded-xl border border-border-subtle bg-surface p-6 lg:col-span-6"
        >
          <h2 className="font-display text-xl font-semibold text-ink">
            {isHa ? 'Rubuta sabon saƙo' : 'Send a new message'}
          </h2>

          {/* Category Picker */}
          <div>
            <p className="text-xs font-medium text-ink-soft mb-2">
              {isHa ? 'Zaɓi nau’in buƙatarka' : 'Select topic'}
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {CATEGORIES.map((item) => {
                const Icon = item.icon;
                const active = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`flex flex-col items-start rounded-lg border p-3 text-start transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1B5E3C] bg-accent-soft text-ink'
                        : 'border-border-subtle bg-canvas text-ink-muted hover:border-[#1B5E3C]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active ? 'text-[#1B5E3C] dark:text-[#86EFAC]' : 'text-ink-soft'
                        }`}
                        aria-hidden="true"
                      />
                      <span>{isHa ? item.haLabel : item.enLabel}</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-ink-soft">
                      {isHa ? item.haHint : item.enHint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Optional Flutterwave tx_ref field when payment issue */}
          {category === 'payment' && (
            <div>
              <label htmlFor="sup-ref" className="block text-xs font-medium text-ink">
                {isHa
                  ? 'Lambar Biyan Kuɗi (tx_ref) — idan kana da ita'
                  : 'Payment Reference (tx_ref) — optional'}
              </label>
              <input
                id="sup-ref"
                type="text"
                maxLength={120}
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                placeholder="Misali: JK-..."
                className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 font-mono text-xs text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
          )}

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sup-subject" className="font-medium text-ink">
                {isHa ? 'Taken saƙo' : 'Subject'}
              </label>
              <span className="font-mono text-ink-soft tabular-nums">{subject.length}/120</span>
            </div>
            <input
              id="sup-subject"
              type="text"
              required
              maxLength={120}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={
                category === 'payment'
                  ? isHa
                    ? 'Misali: Na biya ₦2,500 amma Premium bai buɗe ba'
                    : 'e.g. Paid ₦2,500 but Premium is still locked'
                  : category === 'medicine'
                    ? isHa
                      ? 'Misali: Tambaya akan adadin Oxytetracycline'
                      : 'e.g. Question about Oxytetracycline dosage'
                    : isHa
                      ? 'Rubuta taken tambayarka...'
                      : 'Brief summary of your question...'
              }
              className="mt-1.5 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="sup-message" className="font-medium text-ink">
                {isHa ? 'Cikakken bayani' : 'Message'}
              </label>
              <span className="font-mono text-ink-soft tabular-nums">{message.length}/1500</span>
            </div>
            <textarea
              id="sup-message"
              rows={5}
              required
              maxLength={1500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                isHa
                  ? 'Yi bayani sosai domin Admin ya taimaka maka da sauri...'
                  : 'Describe your issue or question clearly...'
              }
              className="mt-1.5 w-full resize-none rounded-lg border border-border-subtle bg-canvas p-3 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft p-3 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {sendSuccess && (
            <div className="flex items-start gap-2 rounded-lg border border-[#BBD5C5] bg-accent-soft p-3 text-xs font-medium text-[#1B5E3C] dark:border-[#2C4235] dark:text-[#86EFAC]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{sendSuccess}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={sending || !subject.trim() || !message.trim()}
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>
              {sending
                ? isHa
                  ? 'Ana turawa...'
                  : 'Sending...'
                : isHa
                  ? 'Tura Saƙo ga Admin'
                  : 'Send Message to Admin'}
            </span>
          </button>
        </form>

        {/* My Messages & Replies History */}
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-ink">
              {isHa ? `Saƙonnina (${tickets.length})` : `My Messages (${tickets.length})`}
            </h2>
          </div>

          {loading ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-ink-soft">
              {isHa ? 'Ana ɗauko saƙonni...' : 'Loading messages...'}
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-ink-soft" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-ink">
                {isHa ? 'Baka tura saƙo ga Admin tukuna ba.' : 'You have not sent any messages yet.'}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                {isHa
                  ? 'Duk saƙon da ka tura da amsar Admin za su bayyana a nan.'
                  : 'Every message you send and Admin’s reply will appear here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {tickets.map((t) => {
                const statusMeta = getStatusMeta(t.status);
                const StatusIcon = statusMeta.icon;
                return (
                  <article
                    key={t.id}
                    className="rounded-xl border border-border-subtle bg-surface p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-medium text-ink-soft">
                          {getCatLabel(t.category)}
                          {t.createdAtMs ? ` · ${new Date(t.createdAtMs).toLocaleDateString()}` : ''}
                        </p>
                        <h3 className="mt-1 font-display text-base font-semibold text-ink">
                          {t.subject}
                        </h3>
                      </div>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${statusMeta.cls}`}>
                        <StatusIcon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{statusMeta.label}</span>
                      </span>
                    </div>

                    {t.paymentRef && (
                      <p data-no-translate className="font-mono text-[11px] text-ink-soft">
                        tx_ref: {t.paymentRef}
                      </p>
                    )}

                    <p className="text-sm leading-relaxed text-ink-muted whitespace-pre-line">
                      {t.message}
                    </p>

                    {t.adminReply ? (
                      <div className="rounded-lg border border-[#BBD5C5] bg-accent-soft p-3.5 dark:border-[#2C4235]">
                        <p className="text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                          {isHa ? 'Amsar Admin:' : 'Admin Reply:'}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-ink whitespace-pre-line">
                          {t.adminReply}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs italic text-ink-soft">
                        {isHa
                          ? 'Saƙonka yana jiran Admin ya duba ya ba da amsa...'
                          : 'Waiting for Admin to review and reply...'}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
