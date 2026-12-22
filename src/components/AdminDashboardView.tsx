import {
  Bell,
  CheckCircle2,
  Megaphone,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Shield,
  ShieldAlert,
  Sparkles,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { LANGUAGES, type LanguageCode } from '../i18n/translations';
import type {
  AnnouncementRecord,
  SupportCategory,
  SupportMessageRecord,
  SupportStatus,
  UserProfileRecord,
} from '../types';

interface AiLogRow {
  id: string;
  userId: string;
  species: string;
  language: string;
}

interface AdminDashboardViewProps {
  currentUser: UserProfileRecord;
  language: LanguageCode;
  onAnnouncementsChanged: () => void;
}

const ADMIN_TEXT = {
  ha: {
    kicker: 'Gudanarwar Manhaja · Admin',
    title: 'Shafin Admin',
    subtitle:
      'Sarrafa masu amfani, ba da damar Premium, tura sanarwa ga dukkan membobi, da duba yadda ake amfani da AI.',
    refresh: 'Sabunta bayanai',
    loading: 'Ana ɗauko bayanai...',
    tabs: {
      users: 'Masu amfani',
      messages: 'Saƙonni',
      notices: 'Sanarwa',
      analytics: 'Aikin AI',
    },
    stats: {
      users: 'Jimillar membobi',
      premium: 'Masu Premium',
      admins: 'Admins',
      aiCalls: 'Tambayoyin AI',
      openMessages: 'Saƙonni masu jira',
      notices: 'Sanarwa masu aiki',
    },
    searchPlaceholder: 'Nemo ta suna ko imel...',
    filterAll: 'Duka',
    filterPremium: 'Premium',
    filterAdmin: 'Admin',
    filterSuspended: 'Waɗanda aka dakatar',
    colUser: 'Memba',
    colRole: 'Matsayi',
    colPremium: 'Premium',
    colStatus: 'Yanayi',
    colActions: 'Mataki',
    youBadge: '(Kai)',
    active: 'Yana aiki',
    suspended: 'An dakatar',
    grantPremium: 'Kunna Premium',
    revokePremium: 'Rufe Premium',
    makeAdmin: 'Mai Admin',
    removeAdmin: 'Cire Admin',
    suspend: 'Dakatar',
    restore: 'Dawo da shi',
    emptyUsers: 'Babu memban da ya dace da nemanka.',
    noticeFormTitle: 'Wallafa sabuwar sanarwa',
    noticeTitleLabel: 'Taken sanarwa',
    noticeMsgLabel: 'Saƙo',
    noticeSeverityLabel: 'Matsayin muhimmanci',
    sevInfo: 'Bayani',
    sevWarning: 'Gargaɗi',
    sevUrgent: 'Gaggawa',
    publishNotice: 'Wallafa sanarwa',
    pauseNotice: 'Dakatar',
    activateNotice: 'Kunna',
    deleteNotice: 'Goge',
    emptyNotices: 'Babu sanarwar da aka wallafa tukuna.',
    langBreakdown: 'Tambayoyin AI ta Yare',
    speciesBreakdown: 'Tambayoyin AI ta Nau’in Dabba',
    emptyLogs: 'Babu tarihin tambayar AI tukuna.',
    noAccess: 'Wannan shafin na Admin ne kaɗai.',
  },
  en: {
    kicker: 'Platform Management · Admin',
    title: 'Admin Dashboard',
    subtitle:
      'Manage registered members, grant Premium AI access, broadcast announcements, and inspect AI usage.',
    refresh: 'Refresh data',
    loading: 'Loading records...',
    tabs: {
      users: 'Users',
      messages: 'Messages',
      notices: 'Announcements',
      analytics: 'AI Usage',
    },
    stats: {
      users: 'Total users',
      premium: 'Premium users',
      admins: 'Admins',
      aiCalls: 'AI queries',
      openMessages: 'Open messages',
      notices: 'Active notices',
    },
    searchPlaceholder: 'Search by name or email...',
    filterAll: 'All',
    filterPremium: 'Premium',
    filterAdmin: 'Admin',
    filterSuspended: 'Suspended',
    colUser: 'Member',
    colRole: 'Role',
    colPremium: 'Premium',
    colStatus: 'Status',
    colActions: 'Actions',
    youBadge: '(You)',
    active: 'Active',
    suspended: 'Suspended',
    grantPremium: 'Grant Premium',
    revokePremium: 'Revoke Premium',
    makeAdmin: 'Make Admin',
    removeAdmin: 'Remove Admin',
    suspend: 'Suspend',
    restore: 'Restore',
    emptyUsers: 'No users match your filter.',
    noticeFormTitle: 'Publish new announcement',
    noticeTitleLabel: 'Title',
    noticeMsgLabel: 'Message',
    noticeSeverityLabel: 'Severity',
    sevInfo: 'Info',
    sevWarning: 'Warning',
    sevUrgent: 'Urgent',
    publishNotice: 'Publish notice',
    pauseNotice: 'Pause',
    activateNotice: 'Activate',
    deleteNotice: 'Delete',
    emptyNotices: 'No announcements published yet.',
    langBreakdown: 'AI Queries by Language',
    speciesBreakdown: 'AI Queries by Species',
    emptyLogs: 'No AI usage logs recorded yet.',
    noAccess: 'This page is restricted to administrators.',
  },
};

export function AdminDashboardView({
  currentUser,
  language,
  onAnnouncementsChanged,
}: AdminDashboardViewProps) {
  const copy = language === 'ha' ? ADMIN_TEXT.ha : ADMIN_TEXT.en;
  const [tab, setTab] = useState<'users' | 'messages' | 'notices' | 'analytics'>('users');
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [notices, setNotices] = useState<AnnouncementRecord[]>([]);
  const [aiLogs, setAiLogs] = useState<AiLogRow[]>([]);
  const [supportMsgs, setSupportMsgs] = useState<SupportMessageRecord[]>([]);
  const [msgFilter, setMsgFilter] = useState<'all' | SupportStatus>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'premium' | 'admin' | 'suspended'>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');
  const [noticeSeverity, setNoticeSeverity] = useState<'info' | 'warning' | 'urgent'>('info');
  const [publishing, setPublishing] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [usersSnap, noticesSnap, logsSnap, supportSnap] = await Promise.all([
        getDocs(query(collection(db, 'users'), limit(100))),
        getDocs(query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(30))),
        getDocs(query(collection(db, 'aiUsageLogs'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'supportMessages'), orderBy('createdAt', 'desc'), limit(100))),
      ]);

      setUsers(
        usersSnap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            uid: String(data.uid || d.id),
            email: String(data.email || ''),
            displayName: String(data.displayName || ''),
            photoURL: String(data.photoURL || ''),
            role: data.role === 'admin' ? 'admin' : 'user',
            isPremium: Boolean(data.isPremium),
            accessStatus: data.accessStatus === 'suspended' ? 'suspended' : 'active',
            preferredLanguage: (String(data.preferredLanguage || 'ha') as LanguageCode),
          };
        })
      );

      setNotices(
        noticesSnap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            title: String(data.title || ''),
            message: String(data.message || ''),
            severity:
              data.severity === 'urgent'
                ? 'urgent'
                : data.severity === 'warning'
                  ? 'warning'
                  : 'info',
            active: Boolean(data.active),
            authorId: String(data.authorId || ''),
          };
        })
      );

      setAiLogs(
        logsSnap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            userId: String(data.userId || ''),
            species: String(data.species || 'general'),
            language: String(data.language || 'ha'),
          };
        })
      );

      setSupportMsgs(
        supportSnap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          const catRaw = String(data.category || 'question');
          const category: SupportCategory =
            catRaw === 'payment' || catRaw === 'medicine' || catRaw === 'other'
              ? catRaw
              : 'question';
          const statusRaw = String(data.status || 'open');
          const status: SupportStatus =
            statusRaw === 'replied' || statusRaw === 'resolved' ? statusRaw : 'open';
          const ts = data.createdAt as { toMillis?: () => number } | undefined;
          return {
            id: String(data.id || d.id),
            userId: String(data.userId || ''),
            userName: String(data.userName || ''),
            userEmail: String(data.userEmail || ''),
            category,
            subject: String(data.subject || ''),
            paymentRef: String(data.paymentRef || ''),
            message: String(data.message || ''),
            status,
            adminReply: String(data.adminReply || ''),
            repliedBy: String(data.repliedBy || ''),
            createdAtMs: typeof ts?.toMillis === 'function' ? ts.toMillis() : undefined,
          };
        })
      );
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Failed to load admin records.');
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.LIST, 'users|announcements|aiUsageLogs');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser.role === 'admin') {
      void loadAll();
    }
  }, [currentUser.role, loadAll]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (filter === 'premium' && !u.isPremium) return false;
      if (filter === 'admin' && u.role !== 'admin') return false;
      if (filter === 'suspended' && u.accessStatus !== 'suspended') return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [users, search, filter]);

  const langCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of aiLogs) {
      map.set(log.language, (map.get(log.language) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [aiLogs]);

  const speciesCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const log of aiLogs) {
      map.set(log.species, (map.get(log.species) ?? 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [aiLogs]);

  if (currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
        <p className="mt-4 font-display text-xl font-semibold text-ink">{copy.noAccess}</p>
      </div>
    );
  }

  const togglePremium = async (target: UserProfileRecord) => {
    setBusyId(target.uid);
    const nextPremium = !target.isPremium;
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        isPremium: nextPremium,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, isPremium: nextPremium } : u))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const toggleAdminRole = async (target: UserProfileRecord) => {
    if (target.uid === currentUser.uid) return;
    setBusyId(target.uid);
    const nextRole = target.role === 'admin' ? 'user' : 'admin';
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'users', target.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      const adminRef = doc(db, 'admins', target.uid);
      if (nextRole === 'admin') {
        batch.set(adminRef, {
          uid: target.uid,
          email: target.email,
          createdAt: serverTimestamp(),
        });
      } else {
        batch.delete(adminRef);
      }
      await batch.commit();
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, role: nextRole } : u))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `admins/${target.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const toggleSuspend = async (target: UserProfileRecord) => {
    if (target.uid === currentUser.uid) return;
    setBusyId(target.uid);
    const nextStatus = target.accessStatus === 'suspended' ? 'active' : 'suspended';
    try {
      await updateDoc(doc(db, 'users', target.uid), {
        accessStatus: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setUsers((prev) =>
        prev.map((u) => (u.uid === target.uid ? { ...u, accessStatus: nextStatus } : u))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${target.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const publishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = noticeTitle.trim().slice(0, 120);
    const message = noticeMsg.trim().slice(0, 500);
    if (!title || !message || publishing) return;
    setPublishing(true);
    try {
      const ref = await addDoc(collection(db, 'announcements'), {
        title,
        message,
        severity: noticeSeverity,
        active: true,
        authorId: currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNotices((prev) => [
        { id: ref.id, title, message, severity: noticeSeverity, active: true, authorId: currentUser.uid },
        ...prev,
      ]);
      setNoticeTitle('');
      setNoticeMsg('');
      setNoticeSeverity('info');
      onAnnouncementsChanged();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'announcements');
    } finally {
      setPublishing(false);
    }
  };

  const toggleNoticeActive = async (notice: AnnouncementRecord) => {
    setBusyId(notice.id);
    const nextActive = !notice.active;
    try {
      await updateDoc(doc(db, 'announcements', notice.id), {
        active: nextActive,
        updatedAt: serverTimestamp(),
      });
      setNotices((prev) =>
        prev.map((n) => (n.id === notice.id ? { ...n, active: nextActive } : n))
      );
      onAnnouncementsChanged();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `announcements/${notice.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const removeNotice = async (id: string) => {
    setBusyId(id);
    try {
      await deleteDoc(doc(db, 'announcements', id));
      setNotices((prev) => prev.filter((n) => n.id !== id));
      onAnnouncementsChanged();
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `announcements/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const sendAdminReply = async (ticket: SupportMessageRecord) => {
    const replyText = (replyDrafts[ticket.id] ?? ticket.adminReply).trim().slice(0, 1500);
    if (!replyText) return;
    setBusyId(ticket.id);
    try {
      await updateDoc(doc(db, 'supportMessages', ticket.id), {
        adminReply: replyText,
        repliedBy: currentUser.uid.slice(0, 128),
        status: 'replied',
        updatedAt: serverTimestamp(),
      });
      setSupportMsgs((prev) =>
        prev.map((m) =>
          m.id === ticket.id
            ? { ...m, adminReply: replyText, repliedBy: currentUser.uid, status: 'replied' }
            : m
        )
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `supportMessages/${ticket.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const toggleTicketResolved = async (ticket: SupportMessageRecord) => {
    setBusyId(ticket.id);
    const nextStatus: SupportStatus =
      ticket.status === 'resolved' ? (ticket.adminReply ? 'replied' : 'open') : 'resolved';
    try {
      await updateDoc(doc(db, 'supportMessages', ticket.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setSupportMsgs((prev) =>
        prev.map((m) => (m.id === ticket.id ? { ...m, status: nextStatus } : m))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `supportMessages/${ticket.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const deleteTicket = async (id: string) => {
    setBusyId(id);
    try {
      await deleteDoc(doc(db, 'supportMessages', id));
      setSupportMsgs((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `supportMessages/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const premiumCount = users.filter((u) => u.isPremium).length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const activeNoticeCount = notices.filter((n) => n.active).length;
  const openMsgCount = supportMsgs.filter((m) => m.status === 'open').length;
  const filteredSupportMsgs = supportMsgs.filter((m) =>
    msgFilter === 'all' ? true : m.status === msgFilter
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border-subtle pb-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            <Shield className="h-4 w-4" aria-hidden="true" />
            <span>{copy.kicker}</span>
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {copy.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            {copy.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-[#1B5E3C] disabled:opacity-60 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>{copy.refresh}</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: copy.stats.users, value: users.length, icon: Users },
          { label: copy.stats.premium, value: premiumCount, icon: Sparkles },
          { label: copy.stats.openMessages, value: openMsgCount, icon: MessageSquare },
          { label: copy.stats.admins, value: adminCount, icon: Shield },
          { label: copy.stats.aiCalls, value: aiLogs.length, icon: CheckCircle2 },
          { label: copy.stats.notices, value: activeNoticeCount, icon: Bell },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-xl border border-border-subtle bg-surface p-4">
              <div className="flex items-center gap-2 text-xs text-ink-soft">
                <Icon className="h-3.5 w-3.5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                <span>{stat.label}</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold text-ink tabular-nums">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft p-3.5 text-xs text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
        >
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1 w-fit">
        {([
          { id: 'users', label: copy.tabs.users },
          {
            id: 'messages',
            label: openMsgCount > 0 ? `${copy.tabs.messages} (${openMsgCount})` : copy.tabs.messages,
          },
          { id: 'notices', label: copy.tabs.notices },
          { id: 'analytics', label: copy.tabs.analytics },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-md px-4 text-sm font-medium transition-colors cursor-pointer ${
              tab === item.id ? 'bg-surface text-ink shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {tab === 'users' && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.searchPlaceholder}
                className="h-10 w-full rounded-lg border border-border-subtle bg-surface ps-9 pe-3 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value as 'all' | 'premium' | 'admin' | 'suspended')}
              className="h-10 rounded-lg border border-border-subtle bg-surface px-3 text-sm font-medium text-ink focus:border-[#1B5E3C] focus:outline-none"
            >
              <option value="all">{copy.filterAll}</option>
              <option value="premium">{copy.filterPremium}</option>
              <option value="admin">{copy.filterAdmin}</option>
              <option value="suspended">{copy.filterSuspended}</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl border border-border-subtle bg-surface">
            <table className="w-full text-start text-sm">
              <thead className="border-b border-border-subtle bg-canvas text-xs text-ink-soft">
                <tr>
                  <th className="px-4 py-3 text-start font-medium">{copy.colUser}</th>
                  <th className="px-4 py-3 text-start font-medium">{copy.colRole}</th>
                  <th className="px-4 py-3 text-start font-medium">{copy.colPremium}</th>
                  <th className="px-4 py-3 text-start font-medium">{copy.colStatus}</th>
                  <th className="px-4 py-3 text-end font-medium">{copy.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">
                      {copy.loading}
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-soft">
                      {copy.emptyUsers}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const isSelf = u.uid === currentUser.uid;
                    const busy = busyId === u.uid;
                    return (
                      <tr key={u.uid} className="hover:bg-canvas/50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {u.photoURL ? (
                              <img
                                src={u.photoURL}
                                alt=""
                                className="h-8 w-8 rounded-full object-cover border border-border-subtle"
                                referrerPolicy="no-referrer"
                              />
                            ) : (
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                                {(u.displayName || u.email || 'U').charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-ink">
                                {u.displayName}{' '}
                                {isSelf && (
                                  <span className="text-xs font-normal text-ink-soft">
                                    {copy.youBadge}
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-ink-soft">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium text-ink">
                          {u.role === 'admin' ? 'Admin' : 'User'}
                        </td>
                        <td className="px-4 py-3 text-xs font-medium">
                          <span
                            className={
                              u.isPremium
                                ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                                : 'text-ink-soft'
                            }
                          >
                            {u.isPremium ? 'Active' : 'Free'}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs font-medium">
                          <span
                            className={
                              u.accessStatus === 'suspended'
                                ? 'text-[#991B1B] dark:text-[#FCA5A5]'
                                : 'text-[#1B5E3C] dark:text-[#86EFAC]'
                            }
                          >
                            {u.accessStatus === 'suspended' ? copy.suspended : copy.active}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void togglePremium(u)}
                              className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink hover:border-[#1B5E3C] disabled:opacity-50 cursor-pointer"
                            >
                              <Sparkles className="h-3 w-3" aria-hidden="true" />
                              <span>{u.isPremium ? copy.revokePremium : copy.grantPremium}</span>
                            </button>
                            {!isSelf && (
                              <>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void toggleAdminRole(u)}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink hover:border-[#1B5E3C] disabled:opacity-50 cursor-pointer"
                                >
                                  <Shield className="h-3 w-3" aria-hidden="true" />
                                  <span>{u.role === 'admin' ? copy.removeAdmin : copy.makeAdmin}</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={busy}
                                  onClick={() => void toggleSuspend(u)}
                                  className="inline-flex h-8 items-center gap-1 rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink hover:border-[#991B1B] disabled:opacity-50 cursor-pointer"
                                >
                                  {u.accessStatus === 'suspended' ? (
                                    <UserCheck className="h-3 w-3" aria-hidden="true" />
                                  ) : (
                                    <UserX className="h-3 w-3" aria-hidden="true" />
                                  )}
                                  <span>
                                    {u.accessStatus === 'suspended' ? copy.restore : copy.suspend}
                                  </span>
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Support Messages Inbox Tab */}
      {tab === 'messages' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {([
              { id: 'all', label: language === 'ha' ? 'Duka' : 'All' },
              { id: 'open', label: language === 'ha' ? 'Masu jira' : 'Open' },
              { id: 'replied', label: language === 'ha' ? 'An amsa' : 'Replied' },
              { id: 'resolved', label: language === 'ha' ? 'An warware' : 'Resolved' },
            ] as const).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setMsgFilter(f.id)}
                className={`min-h-[36px] rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer ${
                  msgFilter === f.id
                    ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                    : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filteredSupportMsgs.length === 0 ? (
            <div className="rounded-xl border border-border-subtle bg-surface p-10 text-center text-sm text-ink-soft">
              {language === 'ha'
                ? 'Babu saƙonni a wannan rukuni tukuna.'
                : 'No support messages in this filter yet.'}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSupportMsgs.map((ticket) => {
                const sender = users.find((u) => u.uid === ticket.userId);
                const draft = replyDrafts[ticket.id] ?? ticket.adminReply;
                const busy = busyId === ticket.id;
                const catName =
                  ticket.category === 'payment'
                    ? language === 'ha' ? 'Biya / Premium' : 'Payment / Premium'
                    : ticket.category === 'medicine'
                      ? language === 'ha' ? 'Magani' : 'Medicine'
                      : ticket.category === 'question'
                        ? language === 'ha' ? 'Tambaya' : 'Question'
                        : language === 'ha' ? 'Sauran' : 'Other';

                return (
                  <article
                    key={ticket.id}
                    className="rounded-xl border border-border-subtle bg-surface p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-surface-muted pb-3">
                      <div>
                        <p className="text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                          {catName} ·{' '}
                          <span
                            className={
                              ticket.status === 'open'
                                ? 'text-[#B45309] dark:text-[#FCD34D]'
                                : 'text-[#1B5E3C] dark:text-[#86EFAC]'
                            }
                          >
                            {ticket.status === 'open'
                              ? language === 'ha' ? 'YANA JIRA' : 'OPEN'
                              : ticket.status === 'replied'
                                ? language === 'ha' ? 'AN AMSA' : 'REPLIED'
                                : language === 'ha' ? 'AN WARWARE' : 'RESOLVED'}
                          </span>
                        </p>
                        <h3 className="mt-1 font-display text-lg font-semibold text-ink">
                          {ticket.subject}
                        </h3>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          <span data-no-translate>{ticket.userName || ticket.userEmail}</span> ·{' '}
                          <span data-no-translate>{ticket.userEmail}</span>
                          {ticket.createdAtMs
                            ? ` · ${new Date(ticket.createdAtMs).toLocaleDateString()}`
                            : ''}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {ticket.category === 'payment' && sender && (
                          <button
                            type="button"
                            disabled={busyId === sender.uid}
                            onClick={() => void togglePremium(sender)}
                            className="inline-flex h-8 items-center gap-1 rounded-md border border-[#1B5E3C] bg-accent-soft px-2.5 text-xs font-semibold text-[#1B5E3C] hover:bg-[#1B5E3C] hover:text-white dark:text-[#86EFAC] cursor-pointer"
                          >
                            <Sparkles className="h-3 w-3" aria-hidden="true" />
                            <span>{sender.isPremium ? copy.revokePremium : copy.grantPremium}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void toggleTicketResolved(ticket)}
                          className="h-8 rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
                        >
                          {ticket.status === 'resolved'
                            ? language === 'ha' ? 'Buɗe' : 'Reopen'
                            : language === 'ha' ? 'An warware' : 'Mark resolved'}
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void deleteTicket(ticket.id)}
                          aria-label={language === 'ha' ? 'Goge saƙo' : 'Delete message'}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-canvas text-[#991B1B] hover:border-[#991B1B] dark:text-[#FCA5A5] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {ticket.paymentRef && (
                      <p data-no-translate className="rounded-md bg-canvas px-3 py-1.5 font-mono text-xs text-ink">
                        Flutterwave tx_ref: {ticket.paymentRef}
                      </p>
                    )}

                    <p className="text-sm leading-relaxed text-ink-muted whitespace-pre-line">
                      {ticket.message}
                    </p>

                    <div className="space-y-2 border-t border-surface-muted pt-3">
                      <label htmlFor={`reply-${ticket.id}`} className="block text-xs font-medium text-ink">
                        {language === 'ha' ? 'Amsar Admin zuwa ga memba' : 'Reply to member'}
                      </label>
                      <textarea
                        id={`reply-${ticket.id}`}
                        rows={2}
                        maxLength={1500}
                        value={draft}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [ticket.id]: e.target.value }))
                        }
                        placeholder={
                          language === 'ha'
                            ? 'Rubuta amsarka a nan...'
                            : 'Write your reply here...'
                        }
                        className="w-full resize-none rounded-lg border border-border-subtle bg-canvas p-3 text-sm text-ink placeholder:text-ink-soft focus:border-[#1B5E3C] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={busy || !draft.trim()}
                        onClick={() => void sendAdminReply(ticket)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1B5E3C] px-4 text-xs font-semibold text-white hover:bg-[#14472D] disabled:opacity-50 cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{language === 'ha' ? 'Tura Amsa' : 'Send Reply'}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Announcements Tab */}
      {tab === 'notices' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => void publishNotice(e)}
            className="space-y-4 rounded-xl border border-border-subtle bg-surface p-5 lg:col-span-5"
          >
            <h2 className="inline-flex items-center gap-2 font-display text-lg font-semibold text-ink">
              <Megaphone className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
              <span>{copy.noticeFormTitle}</span>
            </h2>
            <div>
              <label htmlFor="notice-title" className="block text-xs font-medium text-ink-soft">
                {copy.noticeTitleLabel}
              </label>
              <input
                id="notice-title"
                type="text"
                maxLength={120}
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="notice-msg" className="block text-xs font-medium text-ink-soft">
                {copy.noticeMsgLabel}
              </label>
              <textarea
                id="notice-msg"
                rows={4}
                maxLength={500}
                required
                value={noticeMsg}
                onChange={(e) => setNoticeMsg(e.target.value)}
                className="mt-1 w-full resize-none rounded-lg border border-border-subtle bg-canvas p-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="notice-sev" className="block text-xs font-medium text-ink-soft">
                {copy.noticeSeverityLabel}
              </label>
              <select
                id="notice-sev"
                value={noticeSeverity}
                onChange={(e) => setNoticeSeverity(e.target.value as 'info' | 'warning' | 'urgent')}
                className="mt-1 h-10 w-full rounded-lg border border-border-subtle bg-canvas px-3 text-sm text-ink focus:border-[#1B5E3C] focus:outline-none"
              >
                <option value="info">{copy.sevInfo}</option>
                <option value="warning">{copy.sevWarning}</option>
                <option value="urgent">{copy.sevUrgent}</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={publishing || !noticeTitle.trim() || !noticeMsg.trim()}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1B5E3C] px-4 text-sm font-semibold text-white hover:bg-[#14472D] disabled:opacity-50 cursor-pointer"
            >
              {copy.publishNotice}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {notices.length === 0 ? (
              <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-ink-soft">
                {copy.emptyNotices}
              </div>
            ) : (
              notices.map((notice) => (
                <div
                  key={notice.id}
                  className="rounded-xl border border-border-subtle bg-surface p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                        {notice.severity.toUpperCase()} · {notice.active ? copy.active : copy.pauseNotice}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-ink">
                        {notice.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === notice.id}
                        onClick={() => void toggleNoticeActive(notice)}
                        className="h-8 rounded-md border border-border-subtle bg-canvas px-2.5 text-xs font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
                      >
                        {notice.active ? copy.pauseNotice : copy.activateNotice}
                      </button>
                      <button
                        type="button"
                        disabled={busyId === notice.id}
                        onClick={() => void removeNotice(notice.id)}
                        aria-label={copy.deleteNotice}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle bg-canvas text-[#991B1B] hover:border-[#991B1B] dark:text-[#FCA5A5] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-ink-muted">{notice.message}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* AI Analytics Tab */}
      {tab === 'analytics' && (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-ink">{copy.langBreakdown}</h2>
            {langCounts.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">{copy.emptyLogs}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {langCounts.map(([code, count]) => {
                  const pct = Math.round((count / Math.max(aiLogs.length, 1)) * 100);
                  const langLabel = LANGUAGES.find((l) => l.code === code)?.nativeName ?? code;
                  return (
                    <div key={code}>
                      <div className="flex justify-between text-xs font-medium text-ink">
                        <span>{langLabel}</span>
                        <span className="font-mono tabular-nums">{count}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
                        <div className="h-full bg-[#1B5E3C] dark:bg-[#86EFAC]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border-subtle bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-ink">{copy.speciesBreakdown}</h2>
            {speciesCounts.length === 0 ? (
              <p className="mt-4 text-sm text-ink-soft">{copy.emptyLogs}</p>
            ) : (
              <div className="mt-4 space-y-3">
                {speciesCounts.map(([sp, count]) => {
                  const pct = Math.round((count / Math.max(aiLogs.length, 1)) * 100);
                  return (
                    <div key={sp}>
                      <div className="flex justify-between text-xs font-medium text-ink">
                        <span className="capitalize">{sp}</span>
                        <span className="font-mono tabular-nums">{count}</span>
                      </div>
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-muted">
                        <div className="h-full bg-[#1B5E3C] dark:bg-[#86EFAC]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
