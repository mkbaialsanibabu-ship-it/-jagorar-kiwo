import { Globe, Lock, LogOut, Moon, ShieldAlert, Sun } from 'lucide-react';
import { useState } from 'react';
import { LANGUAGES, type LanguageCode } from '../i18n/translations';

interface AuthGateCopy {
  kicker: string;
  title: string;
  subtitle: string;
  button: string;
  signingIn: string;
  points: string[];
  footerNote: string;
  suspendedTitle: string;
  suspendedDesc: string;
  signOut: string;
  popupBlocked: string;
  popupClosed: string;
  networkError: string;
  genericError: string;
}

const AUTH_COPY: Record<LanguageCode, AuthGateCopy> = {
  ha: {
    kicker: 'Jagorar Kiwo · Shiga Da Tsaro',
    title: 'Yi rajista ko shiga da Google domin buɗe manhajar kiwo.',
    subtitle:
      'Ana buƙatar shiga asusun Google kafin ganin jagororin kiwon dabbobi, magunguna da adadin sha, Gidan Gwaji, da AI Masanin Kiwo.',
    button: 'Ci gaba da Google',
    signingIn: 'Ana shigar da kai...',
    points: [
      'Jagororin kiwo guda 8 (kaji, shanu, akuya, tumaki, zomo, kifi, agwagwa da raƙumi).',
      'Magungunan dabbobi, adadin sha, da haɗin magani ba tare da kuskure ba.',
      'AI Masanin Kiwo mai amsawa nan take a yaruka guda 8 na Afirka da duniya.',
    ],
    footerNote: 'Ba a nuna bayanan gona ga wanda bai yi rajista ba. Ana kiyaye asusunka cikin tsaro.',
    suspendedTitle: 'An dakatar da wannan asusun',
    suspendedDesc:
      'Admin ya dakatar da damar shiga wannan asusun na ɗan lokaci. Don Allah ka fita ko ka jira har sai an sake buɗe shi.',
    signOut: 'Fita daga asusu',
    popupBlocked: 'An toshe tagar Google Sign-In. Da fatan ka buɗe pop-up a browser ɗinka sannan ka sake gwadawa.',
    popupClosed: 'An rufe tagar Google Sign-In kafin a kammala. Da fatan ka sake danna maɓallin.',
    networkError: 'Babu haɗin intanet. Duba network ɗinka sannan ka sake gwadawa.',
    genericError: 'Ba a iya kammala shiga da Google ba yanzu. Da fatan ka sake gwadawa.',
  },
  en: {
    kicker: 'Jagorar Kiwo · Secure Access',
    title: 'Sign in with Google to enter the livestock academy.',
    subtitle:
      'An account is required to access the animal guides, pharmacology dosage calculators, interactive Farm Lab, and AI Advisor.',
    button: 'Continue with Google',
    signingIn: 'Signing you in...',
    points: [
      'Complete husbandry guides for 8 species (poultry, cattle, goats, sheep, rabbits, fish, ducks, camels).',
      'Accurate pharmacology dosage calculators, compatibility checks, and withdrawal periods.',
      'Fast streaming AI Advisor supporting 8 African and global languages.',
    ],
    footerNote: 'Content is protected and visible only to signed-in members.',
    suspendedTitle: 'Account suspended',
    suspendedDesc:
      'An administrator has temporarily suspended access for this account. Please sign out or wait until access is restored.',
    signOut: 'Sign out',
    popupBlocked: 'Google Sign-In popup was blocked. Please allow popups in your browser and try again.',
    popupClosed: 'Sign-in window was closed before completing. Please click the button again.',
    networkError: 'No internet connection detected. Please reconnect and try again.',
    genericError: 'Unable to sign in with Google right now. Please try again.',
  },
  fr: {
    kicker: 'Jagorar Kiwo · Accès sécurisé',
    title: 'Connectez-vous avec Google pour accéder à la plateforme.',
    subtitle:
      'Un compte est requis pour consulter les guides d’élevage, la pharmacologie, le laboratoire interactif et le conseiller IA.',
    button: 'Continuer avec Google',
    signingIn: 'Connexion en cours...',
    points: [
      'Guides complets pour 8 espèces d’élevage et d’aquaculture.',
      'Calculateurs de dosage, compatibilité et délais d’attente.',
      'Conseiller IA rapide disponible en 8 langues africaines et mondiales.',
    ],
    footerNote: 'Le contenu est réservé uniquement aux membres connectés.',
    suspendedTitle: 'Compte suspendu',
    suspendedDesc:
      'Un administrateur a temporairement suspendu ce compte. Veuillez vous déconnecter.',
    signOut: 'Se déconnecter',
    popupBlocked: 'La fenêtre Google a été bloquée. Autorisez les pop-ups puis réessayez.',
    popupClosed: 'La fenêtre a été fermée avant la fin. Veuillez réessayer.',
    networkError: 'Connexion internet absente. Réessayez une fois connecté.',
    genericError: 'Impossible de se connecter avec Google pour le moment.',
  },
  ar: {
    kicker: 'Jagorar Kiwo · دخول آمن',
    title: 'سجّل الدخول بحساب Google للوصول إلى المنصة.',
    subtitle:
      'يلزم تسجيل الدخول لعرض أدلة تربية الحيوانات والأدوية والمختبر التفاعلي ومستشار الذكاء الاصطناعي.',
    button: 'المتابعة باستخدام Google',
    signingIn: 'جارٍ تسجيل الدخول...',
    points: [
      'أدلة تربية متكاملة لثمانية أنواع من الدواجن والماشية والأسماك.',
      'حاسبات جرعات الأدوية والتحقق من التوافق وفترة السحب.',
      'مستشار ذكاء اصطناعي فوري يعمل بثماني لغات.',
    ],
    footerNote: 'المحتوى محمي ومتاح فقط للأعضاء المسجلين.',
    suspendedTitle: 'الحساب موقوف',
    suspendedDesc: 'تم إيقاف هذا الحساب مؤقتاً من قِبل المدير. يمكنك تسجيل الخروج.',
    signOut: 'تسجيل الخروج',
    popupBlocked: 'تم حظر نافذة تسجيل الدخول. يرجى السماح بالنوافذ المنبثقة ثم المحاولة مجدداً.',
    popupClosed: 'تم إغلاق نافذة تسجيل الدخول قبل الاكتمال. حاول مرة أخرى.',
    networkError: 'لا يوجد اتصال بالإنترنت. تحقق من الشبكة وحاول مجدداً.',
    genericError: 'تعذر تسجيل الدخول باستخدام Google الآن.',
  },
  sw: {
    kicker: 'Jagorar Kiwo · Ufikiaji Salama',
    title: 'Ingia na Google ili kufungua jukwaa la ufugaji.',
    subtitle:
      'Akaunti inahitajika ili kuona miongozo ya wanyama, vipimo vya dawa, Maabara ya Shamba na Mshauri wa AI.',
    button: 'Endelea na Google',
    signingIn: 'Inakuingiza...',
    points: [
      'Miongozo kamili ya wanyama 8 wa ufugaji na samaki.',
      'Vipimo sahihi vya dawa, mchanganyiko salama na muda wa kusubiri.',
      'Mshauri wa AI wa haraka katika lugha 8 za Afrika na dunia.',
    ],
    footerNote: 'Maudhui yanalindwa na yanaonekana tu kwa wanachama walioingia.',
    suspendedTitle: 'Akaunti imesimamishwa',
    suspendedDesc: 'Msimamizi amesimamisha akaunti hii kwa muda. Tafadhali toka nje.',
    signOut: 'Toka nje',
    popupBlocked: 'Dirisha la Google limezuiwa. Ruhusu pop-ups kisha jaribu tena.',
    popupClosed: 'Dirisha lilifungwa kabla ya kumaliza. Jaribu tena.',
    networkError: 'Hakuna mtandao. Unganisha intaneti kisha jaribu tena.',
    genericError: 'Haiwezekani kuingia na Google kwa sasa.',
  },
  yo: {
    kicker: 'Jagorar Kiwo · Ìwọlé Ààbò',
    title: 'Wọlé pẹ̀lú Google láti ṣí pẹpẹ ìkẹ́kọ̀ọ́ ẹran.',
    subtitle:
      'Ó pọn dandan láti wọlé kí o tó lè rí ìtọ́sọ́nà ẹran, oògùn, yàrá ìdánwò, àti Olùdámọ̀ràn AI.',
    button: 'Tẹ̀síwájú pẹ̀lú Google',
    signingIn: 'Ń wọlé...',
    points: [
      'Ìtọ́sọ́nà kíkún fún oríṣi ẹran mẹ́jọ.',
      'Ìṣirò ìwọ̀n oògùn àti àkókò ìdádúró.',
      'Olùdámọ̀ràn AI yíyá ní èdè mẹ́jọ.',
    ],
    footerNote: 'Àwọn ọmọ ẹgbẹ́ tó ti wọlé nìkan ló lè rí ohun inú ohun èlò yìí.',
    suspendedTitle: 'Àkáǹtì ti di dídadúró',
    suspendedDesc: 'Alákòóso ti dá àkáǹtì yìí dúró fún ìgbà díẹ̀. Jọ̀wọ́ jáde.',
    signOut: 'Jáde',
    popupBlocked: 'Bíàúsà dí fèrèsé Google. Gba pop-up láàyè kí o tún gbìyànjú.',
    popupClosed: 'Fèrèsé ti pa kí ó tó parí. Tún gbìyànjú.',
    networkError: 'Kò sí ìsopọ̀ íntánẹ́ẹ̀tì. Ṣàyẹ̀wò rẹ̀ kí o tún gbìyànjú.',
    genericError: 'Kò ṣeé ṣe láti wọlé pẹ̀lú Google báyìí.',
  },
  ig: {
    kicker: 'Jagorar Kiwo · Nbanye Nchekwa',
    title: 'Banye na Google ka i mepee usoro ọzụzụ anụmanụ.',
    subtitle:
      'Achọrọ ka ị banye tupu ị hụ ndụmọdụ anụmanụ, ọgwụ, ụlọ nyocha na AI Onye Ndụmọdụ.',
    button: 'Gaa n’ihu na Google',
    signingIn: 'Na-abanye...',
    points: [
      'Ndụmọdụ zuru oke maka ụdị anụmanụ 8.',
      'Ihe mgbako ọgwụ na oge nchere tupu ire ere.',
      'AI Onye Ndụmọdụ ngwa ngwa n’asụsụ 8.',
    ],
    footerNote: 'Ọ bụ naanị ndị banyere n’usoro a ga-ahụ ọdịnaya ya.',
    suspendedTitle: 'Ekwụsịrị akaụntụ a',
    suspendedDesc: 'Onye nchịkwa kwụsịrị akaụntụ a nwa oge. Biko pụọ.',
    signOut: 'Pụọ',
    popupBlocked: 'E gbochiri windo Google. Kwe ka pop-up rụọ ọrụ ma nwaa ọzọ.',
    popupClosed: 'E mechiri windo tupu ọ gwụchaa. Nwaa ọzọ.',
    networkError: 'Enweghị ịntanetị. Lelee netwọkụ gị ma nwaa ọzọ.',
    genericError: 'Enweghị ike iji Google banye ugbu a.',
  },
  pt: {
    kicker: 'Jagorar Kiwo · Acesso Seguro',
    title: 'Entre com o Google para acessar a plataforma.',
    subtitle:
      'É necessário entrar com uma conta para acessar os guias de criação, farmacologia, laboratório interativo e o Consultor IA.',
    button: 'Continuar com Google',
    signingIn: 'Entrando...',
    points: [
      'Guias completos para 8 espécies de aves, pecuária e aquicultura.',
      'Calculadoras de dosagem, compatibilidade e períodos de carência.',
      'Consultor IA rápido disponível em 8 idiomas.',
    ],
    footerNote: 'O conteúdo é protegido e visível apenas para membros conectados.',
    suspendedTitle: 'Conta suspensa',
    suspendedDesc: 'Um administrador suspendeu temporariamente esta conta. Faça logout.',
    signOut: 'Sair',
    popupBlocked: 'A janela do Google foi bloqueada. Permita pop-ups e tente novamente.',
    popupClosed: 'A janela foi fechada antes de concluir. Tente novamente.',
    networkError: 'Sem conexão com a internet. Reconecte e tente novamente.',
    genericError: 'Não foi possível entrar com o Google agora.',
  },
};

interface AuthGateProps {
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onSignIn: () => Promise<void>;
  suspendedUser?: { email: string } | null;
  onSignOut?: () => Promise<void>;
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.6 4.58 1.79l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76z"
      />
    </svg>
  );
}

export function AuthGate({
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  onSignIn,
  suspendedUser,
  onSignOut,
}: AuthGateProps) {
  const copy = AUTH_COPY[language] ?? AUTH_COPY.ha;
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLogin = async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      await onSignIn();
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (code === 'auth/popup-blocked') {
        setErrorMsg(copy.popupBlocked);
      } else if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setErrorMsg(copy.popupClosed);
      } else if (code === 'auth/network-request-failed' || !navigator.onLine) {
        setErrorMsg(copy.networkError);
      } else {
        setErrorMsg(copy.genericError);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-no-translate className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Top controls */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
        <span className="font-display text-xl font-semibold tracking-tight text-ink">
          Jagorar Kiwo
        </span>
        <div className="flex items-center gap-2.5">
          <div className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2.5">
            <Globe className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <select
              aria-label="Language"
              data-no-translate
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="bg-transparent text-xs font-medium text-ink focus:outline-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code} className="bg-surface text-ink">
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle theme"
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink hover:border-[#1B5E3C] cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-[#FCD34D]" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-[#1B5E3C]" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Main Gate */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:px-8">
        {suspendedUser ? (
          <div className="mx-auto w-full max-w-md rounded-2xl border border-[#FCA5A5] bg-surface p-8 text-center dark:border-[#991B1B]">
            <ShieldAlert className="mx-auto h-10 w-10 text-[#991B1B] dark:text-[#FCA5A5]" aria-hidden="true" />
            <h1 className="mt-4 font-display text-2xl font-semibold text-ink">
              {copy.suspendedTitle}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              {copy.suspendedDesc}
            </p>
            <p className="mt-3 text-xs font-mono text-ink-soft">{suspendedUser.email}</p>
            {onSignOut && (
              <button
                type="button"
                onClick={() => void onSignOut()}
                className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#1B5E3C] px-5 text-sm font-semibold text-white hover:bg-[#14472D] cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>{copy.signOut}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid w-full items-center gap-10 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#1B5E3C] dark:text-[#86EFAC]">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{copy.kicker}</span>
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
                {copy.title}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-muted">
                {copy.subtitle}
              </p>

              <ul className="mt-8 space-y-3 border-t border-border-subtle pt-6 text-sm text-ink-muted">
                {copy.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1B5E3C] dark:bg-[#86EFAC]"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Sign-In Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-border-subtle bg-surface p-7 sm:p-8">
                <h2 className="font-display text-2xl font-semibold text-ink">
                  Jagorar Kiwo
                </h2>
                <p className="mt-2 text-sm text-ink-muted">{copy.footerNote}</p>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleLogin()}
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-3 rounded-lg border border-border-subtle bg-canvas px-5 text-sm font-semibold text-ink transition-colors hover:border-[#1B5E3C] hover:bg-accent-soft disabled:opacity-60 cursor-pointer"
                >
                  <GoogleMark />
                  <span>{busy ? copy.signingIn : copy.button}</span>
                </button>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mt-4 flex items-start gap-2 rounded-lg border border-[#FCA5A5] bg-danger-soft p-3 text-xs leading-relaxed text-[#7F1D1D] dark:border-[#991B1B] dark:text-[#FCA5A5]"
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
