import {
  ArrowRight,
  Bookmark,
  FlaskConical,
  LogOut,
  Megaphone,
  MessageSquare,
  Pill,
  Shield,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AnimalDetailView } from './components/AnimalDetailView';
import { AnimalIllustration } from './components/AnimalIllustration';
import { AuthGate } from './components/AuthGate';
import { DiseaseEncyclopedia } from './components/DiseaseEncyclopedia';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FarmLabView } from './components/FarmLabView';
import { FishRabbitHub } from './components/FishRabbitHub';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { MedicinesView } from './components/MedicinesView';
import { Navbar } from './components/Navbar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PoultryHubView } from './components/PoultryHubView';
import { PremiumAIView } from './components/PremiumAIView';
import { PrinciplesView } from './components/PrinciplesView';
import { RuminantHub } from './components/RuminantHub';
import { SplashScreen } from './components/SplashScreen';
import { SupportView } from './components/SupportView';
import { SymptomChecker } from './components/SymptomChecker';
import { ToolsView } from './components/ToolsView';
import { ANIMAL_MAP, ANIMALS } from './data/animals';
import { DISEASES, SEVERITY_META } from './data/diseases';
import { MEDICINES } from './data/medicines';
import { HUSBANDRY_RULES } from './data/rules';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from './i18n/translations';
import {
  auth,
  db,
  ensureUserProfile,
  googleProvider,
  handleFirestoreError,
  OperationType,
  updateUserLanguagePreference,
} from './lib/firebase';
import {
  loadUserFarmData,
  migrateLocalFarmDataIfEmpty,
  removeBatchAndEntries,
  removeEntry,
  saveBatch,
  saveEggLog,
  saveEntry,
} from './lib/farmSync';
import { setAutoTranslatorLanguage, triggerAutoTranslatorScan } from './lib/autoTranslator';
import type {
  AnimalId,
  AnnouncementRecord,
  AppView,
  EggLogEntry,
  FarmBatch,
  FarmEntry,
  SupportCategory,
  UserProfileRecord,
} from './types';

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeView, setActiveView] = useState<AppView>('home');
  const [supportCategory, setSupportCategory] = useState<SupportCategory>('question');
  const [selectedAnimalId, setSelectedAnimalId] = useState<AnimalId>('kaji');
  const [initialDiseaseId, setInitialDiseaseId] = useState<string | null>(null);
  const [animalCategoryFilter, setAnimalCategoryFilter] = useState<string>('all');

  const [bookmarks, setBookmarks] = useState<AnimalId[]>(() =>
    readStorage<AnimalId[]>('jk_bookmarks', [])
  );
  const [dailyTasks, setDailyTasks] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>('jk_daily_tasks', {})
  );
  const [bioChecklist, setBioChecklist] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>('jk_bio_checklist', {})
  );
  const [completedVaccines, setCompletedVaccines] = useState<Record<string, boolean>>(() =>
    readStorage<Record<string, boolean>>('jk_completed_vaccines', {})
  );
  const [bestQuizScore, setBestQuizScore] = useState<number | null>(() =>
    readStorage<number | null>('jk_best_quiz_score', null)
  );
  const [farmBatches, setFarmBatches] = useState<FarmBatch[]>(() =>
    readStorage<FarmBatch[]>('jk_farm_batches', [
      {
        id: 'batch-demo-1',
        name: 'Broiler Misali #1',
        animalId: 'kaji',
        initialCount: 100,
        startDate: new Date().toISOString().slice(0, 10),
      },
    ])
  );
  const [farmEntries, setFarmEntries] = useState<FarmEntry[]>(() =>
    readStorage<FarmEntry[]>('jk_farm_entries', [])
  );
  const [eggLogs, setEggLogs] = useState<EggLogEntry[]>(() =>
    readStorage<EggLogEntry[]>('jk_egg_logs', [])
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem('jk_theme') === 'dark';
    } catch {
      return false;
    }
  });
  const [language, setLanguage] = useState<LanguageCode>(() => {
    try {
      const saved = window.localStorage.getItem('jk_lang');
      if (saved && saved in TRANSLATIONS) {
        return saved as LanguageCode;
      }
    } catch {}
    return 'ha';
  });
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [receiptToken, setReceiptToken] = useState<string | null>(null);
  const [paymentExpiresAt, setPaymentExpiresAt] = useState<number | null>(null);
  const [flutterwaveConfigured, setFlutterwaveConfigured] = useState<boolean>(true);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileRecord | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [announcements, setAnnouncements] = useState<AnnouncementRecord[]>([]);

  const checkServerEntitlement = useCallback(async (user: User) => {
    try {
      const idToken = await user.getIdToken();
      let savedReceipt = '';
      try {
        savedReceipt = window.localStorage.getItem(`jk_fw_receipt_${user.uid}`) || '';
      } catch {}
      const res = await fetch('/api/flutterwave/entitlement', {
        headers: {
          Authorization: `Bearer ${idToken}`,
          ...(savedReceipt ? { 'X-Premium-Receipt': savedReceipt } : {}),
        },
      });
      if (!res.ok) return;
      const data = (await res.json().catch(() => ({}))) as {
        configured?: boolean;
        active?: boolean;
        expiresAt?: number | null;
        receiptToken?: string | null;
      };
      setFlutterwaveConfigured(Boolean(data.configured));
      setIsPremium(Boolean(data.active));
      setPaymentExpiresAt(data.expiresAt ?? null);
      if (data.receiptToken) {
        setReceiptToken(data.receiptToken);
        try {
          window.localStorage.setItem(`jk_fw_receipt_${user.uid}`, data.receiptToken);
        } catch {}
      } else if (!data.active) {
        setReceiptToken(null);
        try {
          window.localStorage.removeItem(`jk_fw_receipt_${user.uid}`);
        } catch {}
      }
    } catch {
      // Keep closed on network error until verified
    }
  }, []);

  const loadAnnouncements = useCallback(async () => {
    if (!auth.currentUser) {
      setAnnouncements([]);
      return;
    }
    try {
      const snap = await getDocs(
        query(collection(db, 'announcements'), where('active', '==', true), limit(3))
      );
      setAnnouncements(
        snap.docs.map((d) => {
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
    } catch (error) {
      if (error instanceof Error && error.message.toLowerCase().includes('permission')) {
        handleFirestoreError(error, OperationType.LIST, 'announcements');
      }
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      if (!user) {
        setUserProfile(null);
        setIsPremium(false);
        setReceiptToken(null);
        setPaymentExpiresAt(null);
        setAnnouncements([]);
        setProfileLoading(false);
        setAuthReady(true);
        return;
      }
      setProfileLoading(true);
      try {
        const profile = await ensureUserProfile(user, language);
        setUserProfile(profile);
        const [, , cloudFarm] = await Promise.all([
          loadAnnouncements(),
          checkServerEntitlement(user),
          loadUserFarmData(user.uid).catch((err) => {
            console.warn('Could not load cloud farm records:', err);
            return null;
          }),
        ]);
        if (cloudFarm) {
          const synced = await migrateLocalFarmDataIfEmpty(
            user.uid,
            cloudFarm,
            readStorage<FarmBatch[]>('jk_farm_batches', []),
            readStorage<FarmEntry[]>('jk_farm_entries', []),
            readStorage<EggLogEntry[]>('jk_egg_logs', [])
          ).catch((err) => {
            console.warn('Farm migration skipped:', err);
            return cloudFarm;
          });
          setFarmBatches(synced.batches);
          setFarmEntries(synced.entries);
          setEggLogs(synced.eggLogs);
        }
        const params = new URLSearchParams(window.location.search);
        if (params.get('tx_ref') || params.get('transaction_id')) {
          setActiveView('premium');
        }
      } catch (err) {
        console.error('Failed to sync user profile:', err);
      } finally {
        setProfileLoading(false);
        setAuthReady(true);
      }
    });
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadAnnouncements, checkServerEntitlement]);

  const handleGoogleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUserProfile(null);
    setIsPremium(false);
    setAnnouncements([]);
    setActiveView('home');
  };

  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    if (authUser) {
      void updateUserLanguagePreference(authUser.uid, nextLang);
    }
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem('jk_theme', isDark ? 'dark' : 'light');
    } catch {}
  }, [isDark]);

  useEffect(() => {
    const langMeta = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];
    document.documentElement.lang = language;
    document.documentElement.dir = langMeta.dir;
    try {
      window.localStorage.setItem('jk_lang', language);
    } catch {}
    setAutoTranslatorLanguage(language, async () => {
      return auth.currentUser ? await auth.currentUser.getIdToken() : '';
    });
  }, [language, authUser]);

  useEffect(() => {
    triggerAutoTranslatorScan();
  }, [activeView, selectedAnimalId]);

  const toggleTheme = () => setIsDark((prev) => !prev);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_bookmarks', JSON.stringify(bookmarks));
    } catch {}
  }, [bookmarks]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_daily_tasks', JSON.stringify(dailyTasks));
    } catch {}
  }, [dailyTasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_bio_checklist', JSON.stringify(bioChecklist));
    } catch {}
  }, [bioChecklist]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_completed_vaccines', JSON.stringify(completedVaccines));
    } catch {}
  }, [completedVaccines]);

  useEffect(() => {
    try {
      if (bestQuizScore !== null) {
        window.localStorage.setItem('jk_best_quiz_score', JSON.stringify(bestQuizScore));
      }
    } catch {}
  }, [bestQuizScore]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_farm_batches', JSON.stringify(farmBatches));
    } catch {}
  }, [farmBatches]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_farm_entries', JSON.stringify(farmEntries));
    } catch {}
  }, [farmEntries]);

  useEffect(() => {
    try {
      window.localStorage.setItem('jk_egg_logs', JSON.stringify(eggLogs));
    } catch {}
  }, [eggLogs]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAnimal = (id: AnimalId) => {
    setSelectedAnimalId(id);
    navigate('animal-detail');
  };

  const openDisease = (diseaseId: string) => {
    setInitialDiseaseId(diseaseId);
    navigate('diseases');
  };

  const toggleBookmark = (id: AnimalId) => {
    setBookmarks((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleDailyTask = (taskId: string) => {
    setDailyTasks((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const toggleBio = (id: string) => {
    setBioChecklist((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const resetBio = () => setBioChecklist({});

  const toggleVaccine = (key: string) => {
    setCompletedVaccines((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveQuizScore = (score: number) => {
    setBestQuizScore((prev) => (prev === null || score > prev ? score : prev));
  };

  const handleAddBatch = (batch: FarmBatch) => {
    setFarmBatches((prev) => [batch, ...prev]);
    if (authUser) {
      void saveBatch(authUser.uid, batch).catch((err) =>
        console.warn('Cloud batch save failed:', err)
      );
    }
  };
  const handleDeleteBatch = (batchId: string) => {
    const linkedEntryIds = farmEntries.filter((e) => e.batchId === batchId).map((e) => e.id);
    setFarmBatches((prev) => prev.filter((b) => b.id !== batchId));
    setFarmEntries((prev) => prev.filter((e) => e.batchId !== batchId));
    if (authUser) {
      void removeBatchAndEntries(authUser.uid, batchId, linkedEntryIds).catch((err) =>
        console.warn('Cloud batch delete failed:', err)
      );
    }
  };
  const handleAddEntry = (entry: FarmEntry) => {
    setFarmEntries((prev) => [entry, ...prev]);
    if (authUser) {
      void saveEntry(authUser.uid, entry).catch((err) =>
        console.warn('Cloud entry save failed:', err)
      );
    }
  };
  const handleDeleteEntry = (entryId: string) => {
    setFarmEntries((prev) => prev.filter((e) => e.id !== entryId));
    if (authUser) {
      void removeEntry(authUser.uid, entryId).catch((err) =>
        console.warn('Cloud entry delete failed:', err)
      );
    }
  };
  const handleAddEggLog = (entry: EggLogEntry) => {
    setEggLogs((prev) => [entry, ...prev.filter((item) => item.date !== entry.date)]);
    if (authUser) {
      void saveEggLog(authUser.uid, entry).catch((err) =>
        console.warn('Cloud egg log save failed:', err)
      );
    }
  };

  const categories = ['all', ...Array.from(new Set(ANIMALS.map((a) => a.categoryLabel)))];
  const filteredAnimals =
    animalCategoryFilter === 'all'
      ? ANIMALS
      : animalCategoryFilter === 'saved'
        ? ANIMALS.filter((a) => bookmarks.includes(a.id))
        : ANIMALS.filter((a) => a.categoryLabel === animalCategoryFilter);

  const selectedAnimal = ANIMAL_MAP.get(selectedAnimalId) ?? ANIMALS[0];

  const featuredEmergencyDiseases = DISEASES.filter(
    (d) => d.severity === 'emergency'
  ).slice(0, 3);

  const isAdmin = userProfile?.role === 'admin';
  const effectivePremium = isAdmin || isPremium;

  if (showSplash) {
    return (
      <SplashScreen
        language={language}
        onEnter={() => setShowSplash(false)}
      />
    );
  }

  if (!authReady || (authUser && profileLoading)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        <div className="text-center">
          <p className="font-display text-xl font-semibold text-ink">Jagorar Kiwo</p>
          <p className="mt-2 text-sm text-ink-soft">
            {language === 'ha' ? 'Ana shirya asusunka...' : 'Checking your session...'}
          </p>
        </div>
      </div>
    );
  }

  if (!authUser) {
    return (
      <ErrorBoundary>
        <AuthGate
          language={language}
          onChangeLanguage={handleLanguageChange}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onSignIn={handleGoogleSignIn}
        />
      </ErrorBoundary>
    );
  }

  if (userProfile?.accessStatus === 'suspended' && !isAdmin) {
    return (
      <ErrorBoundary>
        <AuthGate
          language={language}
          onChangeLanguage={handleLanguageChange}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onSignIn={handleGoogleSignIn}
          suspendedUser={{ email: authUser.email || userProfile.email }}
          onSignOut={handleSignOut}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <Navbar
        activeView={activeView}
        onNavigate={navigate}
        language={language}
        onChangeLanguage={handleLanguageChange}
        isAdmin={isAdmin}
        onSignOut={() => void handleSignOut()}
      />

      {/* Slim Member & Admin Bar */}
      <div className="border-b border-border-subtle bg-surface/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 text-ink-muted">
            {userProfile?.photoURL ? (
              <img
                src={userProfile.photoURL}
                alt=""
                className="h-5 w-5 shrink-0 rounded-full border border-border-subtle object-cover"
                referrerPolicy="no-referrer"
              />
            ) : null}
            <span data-no-translate className="truncate font-medium text-ink">
              {userProfile?.displayName || authUser.displayName || authUser.email}
            </span>
            {isAdmin && (
              <span data-no-translate className="font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                · Admin
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSupportCategory('question');
                navigate('support');
              }}
              className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-ink hover:underline cursor-pointer"
            >
              <MessageSquare className="h-3.5 w-3.5 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
              <span>{language === 'ha' ? 'Taimako' : 'Support'}</span>
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate('admin')}
                className="inline-flex items-center gap-1 font-semibold text-[#1B5E3C] hover:underline dark:text-[#86EFAC] cursor-pointer"
              >
                <Shield className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{language === 'ha' ? 'Shafin Admin' : 'Admin Page'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="inline-flex items-center gap-1 text-ink-soft hover:text-ink hover:underline cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{language === 'ha' ? 'Fita' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Active Admin Announcements */}
      {announcements.length > 0 && activeView !== 'admin' && (
        <div className="mx-auto w-full max-w-6xl space-y-2 px-4 pt-3 sm:px-6 lg:px-8">
          {announcements.map((item) => {
            const cls =
              item.severity === 'urgent'
                ? 'border-[#FCA5A5] bg-danger-soft text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]'
                : item.severity === 'warning'
                  ? 'border-[#FCD34D] bg-warning-soft text-[#78350F] dark:border-[#92400E] dark:text-[#FDE68A]'
                  : 'border-[#BBD5C5] bg-accent-soft text-ink dark:border-[#2C4235]';
            return (
              <div
                key={item.id}
                className={`flex items-start gap-2.5 rounded-lg border px-4 py-2.5 text-xs ${cls}`}
              >
                <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <div>
                  <strong className="font-semibold">{item.title}:</strong> {item.message}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <main className="flex-1">
        {activeView === 'home' && (
          <>
            <HeroSection
              animalCount={ANIMALS.length}
              diseaseCount={DISEASES.length}
              medicineCount={MEDICINES.length}
              ruleCount={HUSBANDRY_RULES.length}
              isDark={isDark}
              onToggleTheme={toggleTheme}
              language={language}
              onChangeLanguage={handleLanguageChange}
              onNavigate={navigate}
            />

            {/* Flagship Interactive Farm Lab Spotlight */}
            <section className="mx-auto max-w-6xl px-4 pb-4 pt-2 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#BBD5C5] bg-[#132018] p-6 text-white sm:p-8 lg:flex-row lg:items-center dark:border-[#2C4235] dark:bg-[#0D1A13]">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#86EFAC]">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    <span>{t.spotlights.labKicker}</span>
                  </div>
                  <h2 className="mt-2.5 font-display text-2xl font-semibold leading-snug sm:text-3xl">
                    {t.spotlights.labTitle}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#D1DBD4]">
                    {t.spotlights.labDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('farm-lab')}
                    className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-accent-soft px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-white cursor-pointer"
                  >
                    <span>{t.spotlights.labBtn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('fish-rabbit')}
                    className="inline-flex min-h-[46px] shrink-0 items-center whitespace-nowrap rounded-lg border border-white/25 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 cursor-pointer"
                  >
                    {t.spotlights.fishBtn}
                  </button>
                </div>
              </div>
            </section>

            {/* Premium & Smart AI Advisor Spotlight */}
            <section className="mx-auto max-w-6xl px-4 pb-6 pt-2 sm:px-6 lg:px-8">
              <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[#C9D8CF] bg-surface p-6 sm:p-8 lg:flex-row lg:items-center dark:border-[#2C4235]">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t.spotlights.premiumKicker}</span>
                  </div>
                  <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-ink sm:text-3xl">
                    {t.spotlights.premiumTitle}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t.spotlights.premiumDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate('premium')}
                    className="inline-flex min-h-[46px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#14472D] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>{t.spotlights.premiumBtn}</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Featured Animal Guides Grid */}
            <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                    {t.home.chooseAnimal}
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {t.home.chooseAnimalSub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('animals')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  <span>{t.home.viewAllAnimals}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {ANIMALS.map((animal) => {
                  const isSaved = bookmarks.includes(animal.id);
                  return (
                    <button
                      key={animal.id}
                      type="button"
                      onClick={() => openAnimal(animal.id)}
                      className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface text-left transition-colors hover:border-[#1B5E3C] cursor-pointer"
                    >
                      <AnimalIllustration
                        animal={animal}
                        className="aspect-[4/3] w-full"
                      />
                      <div className="flex flex-1 flex-col p-4">
                        <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
                          <span>{animal.categoryLabel}</span>
                          {isSaved && (
                            <Bookmark
                              className="h-3.5 w-3.5 fill-[#1B5E3C] text-[#1B5E3C] dark:text-[#86EFAC]"
                              aria-label="An ajiye"
                            />
                          )}
                        </div>
                        <h3 className="mt-1 font-display text-lg font-semibold text-ink group-hover:text-[#1B5E3C]">
                          {animal.name}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-muted line-clamp-2">
                          {animal.purpose} · {animal.maturityTime}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Quick Interactive Tools Highlight */}
            <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
              <div className="grid gap-6 border-y border-border-subtle py-10 md:grid-cols-3">
                <button
                  type="button"
                  onClick={() => navigate('medicines')}
                  className="group flex flex-col items-start text-start cursor-pointer"
                >
                  <Pill className="h-6 w-6 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink group-hover:text-[#1B5E3C]">
                    {t.home.medCardTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t.home.medCardDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('poultry-hub')}
                  className="group flex flex-col items-start border-t border-border-subtle pt-6 text-start md:border-s md:border-t-0 md:ps-6 md:pt-0 cursor-pointer"
                >
                  <Stethoscope className="h-6 w-6 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink group-hover:text-[#1B5E3C]">
                    {t.home.poultryCardTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t.home.poultryCardDesc}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigate('principles')}
                  className="group flex flex-col items-start border-t border-border-subtle pt-6 text-start md:border-s md:border-t-0 md:ps-6 md:pt-0 cursor-pointer"
                >
                  <ShieldCheck className="h-6 w-6 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
                  <h3 className="mt-3 font-display text-xl font-semibold text-ink group-hover:text-[#1B5E3C]">
                    {t.home.rulesCardTitle}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t.home.rulesCardDesc}
                  </p>
                </button>
              </div>
            </section>

            {/* Emergency Diseases Preview */}
            <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
                    {t.home.emergencyTitle}
                  </h2>
                  <p className="mt-1.5 text-sm text-ink-muted">
                    {t.home.emergencySub}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('diseases')}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC] hover:underline cursor-pointer"
                >
                  <span>
                    {t.home.viewAllDiseases} ({DISEASES.length})
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-3">
                {featuredEmergencyDiseases.map((disease) => {
                  const sev = SEVERITY_META[disease.severity];
                  return (
                    <button
                      key={disease.id}
                      type="button"
                      onClick={() => openDisease(disease.id)}
                      className="flex flex-col rounded-xl border border-border-subtle bg-surface p-5 text-start transition-colors hover:border-[#991B1B] cursor-pointer"
                    >
                      <span className={`text-xs font-semibold ${sev.textClass}`}>
                        {sev.label} · {sev.description}
                      </span>
                      <h3 className="mt-2 font-display text-lg font-semibold text-ink">
                        {disease.commonHausaName}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-muted line-clamp-2">
                        {disease.symptoms.slice(0, 2).join(' · ')}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                        {t.home.viewFirstAid}
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {activeView === 'animals' && (
          <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-8 md:flex-row md:items-end">
              <div>
                <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                  Jagororin Kiwo
                </p>
                <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  Dukkan dabbobin kiwo
                </h1>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
                  Latsa kowace dabba don ganin cikakkiyar jagora: nau’ika, gina
                  gida, haɗin abinci, jadawalin allura da cututtuka.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate('ruminant-hub')}
                  className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-lg bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
                >
                  Shanu & Ragon Sallah
                </button>
                <button
                  type="button"
                  onClick={() => navigate('fish-rabbit')}
                  className="inline-flex min-h-[42px] shrink-0 items-center whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-4 py-2 text-sm font-medium text-ink hover:border-[#1B5E3C] cursor-pointer"
                >
                  Kifi & Zomo
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-1 overflow-x-auto pb-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setAnimalCategoryFilter(cat)}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    animalCategoryFilter === cat
                      ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C] hover:text-ink'
                  }`}
                >
                  {cat === 'all' ? 'Duka' : cat}
                </button>
              ))}
              {bookmarks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAnimalCategoryFilter('saved')}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    animalCategoryFilter === 'saved'
                      ? 'border-[#1B5E3C] bg-[#1B5E3C] text-white'
                      : 'border-border-subtle bg-surface text-ink-muted hover:border-[#1B5E3C] hover:text-ink'
                  }`}
                >
                  Ajiyayyu ({bookmarks.length})
                </button>
              )}
            </div>

            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredAnimals.map((animal) => {
                const isSaved = bookmarks.includes(animal.id);
                return (
                  <button
                    key={animal.id}
                    type="button"
                    onClick={() => openAnimal(animal.id)}
                    className="group flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-surface text-left transition-colors hover:border-[#1B5E3C] cursor-pointer"
                  >
                    <AnimalIllustration
                      animal={animal}
                      className="aspect-[4/3] w-full"
                    />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
                        <span>
                          {animal.categoryLabel} · {animal.purpose}
                        </span>
                        {isSaved && (
                          <Bookmark
                            className="h-3.5 w-3.5 fill-[#1B5E3C] text-[#1B5E3C] dark:text-[#86EFAC]"
                            aria-label="An ajiye"
                          />
                        )}
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-semibold text-ink group-hover:text-[#1B5E3C]">
                        {animal.name}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted line-clamp-2">
                        {animal.summary}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-surface-muted pt-3 text-xs">
                        <span className="text-ink-soft tabular-nums">
                          Cututtuka {animal.diseaseIds.length} · Allura{' '}
                          {animal.vaccineSchedule.length}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
                          Buɗe jagora
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {activeView === 'animal-detail' && (
          <AnimalDetailView
            animal={selectedAnimal}
            isBookmarked={bookmarks.includes(selectedAnimal.id)}
            onToggleBookmark={toggleBookmark}
            checkedTasks={dailyTasks}
            onToggleTask={toggleDailyTask}
            onBack={() => navigate('animals')}
            onOpenDisease={openDisease}
            onOpenMedicines={() => navigate('medicines')}
            onOpenPoultryHub={() => navigate('poultry-hub')}
            onOpenRuminantHub={() => navigate('ruminant-hub')}
            onOpenFishRabbitHub={() => navigate('fish-rabbit')}
          />
        )}

        {activeView === 'poultry-hub' && (
          <PoultryHubView
            onNavigate={navigate}
            eggLogs={eggLogs}
            onAddEggLog={handleAddEggLog}
          />
        )}

        {activeView === 'ruminant-hub' && (
          <RuminantHub
            onBack={() => navigate('animals')}
            onOpenMedicines={() => navigate('medicines')}
          />
        )}

        {activeView === 'medicines' && (
          <MedicinesView onOpenFarmLab={() => navigate('farm-lab')} />
        )}

        {activeView === 'farm-lab' && (
          <FarmLabView
            onCreateBatch={handleAddBatch}
            onOpenRecords={() => navigate('tools')}
          />
        )}

        {activeView === 'fish-rabbit' && <FishRabbitHub />}

        {activeView === 'principles' && (
          <PrinciplesView
            checkedBio={bioChecklist}
            onToggleBio={toggleBio}
            onResetBio={resetBio}
          />
        )}

        {activeView === 'diseases' && (
          <DiseaseEncyclopedia
            initialDiseaseId={initialDiseaseId}
            onClearInitialDisease={() => setInitialDiseaseId(null)}
            onOpenSymptomChecker={() => navigate('symptom-checker')}
          />
        )}

        {activeView === 'symptom-checker' && (
          <SymptomChecker onOpenDisease={openDisease} />
        )}

        {activeView === 'tools' && (
          <ToolsView
            batches={farmBatches}
            entries={farmEntries}
            onAddBatch={handleAddBatch}
            onDeleteBatch={handleDeleteBatch}
            onAddEntry={handleAddEntry}
            onDeleteEntry={handleDeleteEntry}
            completedVaccines={completedVaccines}
            onToggleVaccine={toggleVaccine}
            bestQuizScore={bestQuizScore}
            onSaveQuizScore={handleSaveQuizScore}
          />
        )}
        {activeView === 'premium' && (
          <PremiumAIView
            language={language}
            onChangeLanguage={handleLanguageChange}
            isPremium={effectivePremium}
            isAdmin={isAdmin}
            userId={authUser.uid}
            receiptToken={receiptToken}
            paymentExpiresAt={paymentExpiresAt}
            flutterwaveConfigured={flutterwaveConfigured}
            onPaymentVerified={(token, expiresAt) => {
              setReceiptToken(token);
              setPaymentExpiresAt(expiresAt);
              setIsPremium(true);
              try {
                window.localStorage.setItem(`jk_fw_receipt_${authUser.uid}`, token);
              } catch {}
            }}
            onPaymentInvalid={() => {
              setReceiptToken(null);
              setPaymentExpiresAt(null);
              setIsPremium(false);
              try {
                window.localStorage.removeItem(`jk_fw_receipt_${authUser.uid}`);
              } catch {}
            }}
            onOpenSupport={() => {
              setSupportCategory('payment');
              navigate('support');
            }}
          />
        )}
        {activeView === 'support' && userProfile && (
          <SupportView
            currentUser={userProfile}
            language={language}
            initialCategory={supportCategory}
          />
        )}
        {activeView === 'admin' && userProfile && (
          <AdminDashboardView
            currentUser={userProfile}
            language={language}
            onAnnouncementsChanged={() => void loadAnnouncements()}
          />
        )}
      </main>

      <Footer
        onNavigate={navigate}
        isDark={isDark}
        onToggleTheme={toggleTheme}
        language={language}
        onChangeLanguage={handleLanguageChange}
        isAdmin={isAdmin}
        onSignOut={() => void handleSignOut()}
      />
      <OfflineIndicator />
    </div>
    </ErrorBoundary>
  );
}
