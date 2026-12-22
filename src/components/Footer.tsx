import { Globe, Moon, ShieldAlert, Sun } from 'lucide-react';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import type { AppView } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

const FOOTER_SIGN_OUT: Record<LanguageCode, string> = {
  ha: 'Fita',
  en: 'Sign out',
  fr: 'Déconnexion',
  ar: 'خروج',
  sw: 'Toka',
  yo: 'Jáde',
  ig: 'Pụọ',
  pt: 'Sair',
};

interface FooterProps {
  onNavigate: (view: AppView) => void;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  isAdmin?: boolean;
  onSignOut?: () => void;
}

export function Footer({
  onNavigate,
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  isAdmin = false,
  onSignOut,
}: FooterProps) {
  const t = TRANSLATIONS[language];

  return (
    <footer className="mt-16 border-t border-border-subtle bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div data-no-translate className="rounded-lg border border-[#FCD34D] bg-warning-soft p-4 text-sm text-[#78350F] dark:border-[#92400E] dark:text-[#FDE68A]">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309] dark:text-[#FCD34D]" aria-hidden="true" />
            <p className="leading-relaxed">
              <strong className="font-semibold">{t.footer.safetyTitle}</strong>{' '}
              {t.footer.safetyBody}
            </p>
          </div>
        </div>

        <div data-no-translate className="mt-8 flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-lg font-semibold text-ink">
              Jagorar Kiwo
            </p>
            <p className="mt-1 text-sm text-ink-muted">{t.footer.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-sm text-ink-muted">
            <button type="button" onClick={() => onNavigate('animals')} className="hover:text-ink hover:underline cursor-pointer">
              {t.nav.animals}
            </button>
            <button type="button" onClick={() => onNavigate('poultry-hub')} className="hover:text-ink hover:underline cursor-pointer">
              {t.nav.poultry}
            </button>
            <button type="button" onClick={() => onNavigate('fish-rabbit')} className="hover:text-ink hover:underline cursor-pointer">
              {t.footer.fishRabbit}
            </button>
            <button type="button" onClick={() => onNavigate('medicines')} className="hover:text-ink hover:underline cursor-pointer">
              {t.nav.medicines}
            </button>
            <button type="button" onClick={() => onNavigate('principles')} className="hover:text-ink hover:underline cursor-pointer">
              {t.footer.principles}
            </button>
            <button type="button" onClick={() => onNavigate('diseases')} className="hover:text-ink hover:underline cursor-pointer">
              {t.nav.diseases}
            </button>
            <button type="button" onClick={() => onNavigate('farm-lab')} className="hover:text-ink hover:underline cursor-pointer">
              {t.footer.farmLab}
            </button>
            <button type="button" onClick={() => onNavigate('premium')} className="font-medium text-[#1B5E3C] hover:underline dark:text-[#86EFAC] cursor-pointer">
              {t.footer.premiumAI}
            </button>
            <button type="button" onClick={() => onNavigate('tools')} className="hover:text-ink hover:underline cursor-pointer">
              {t.nav.tools}
            </button>
            <button type="button" onClick={() => onNavigate('support')} className="hover:text-ink hover:underline cursor-pointer">
              {language === 'ha' ? 'Taimako / Admin' : 'Support'}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="font-semibold text-[#1B5E3C] hover:underline dark:text-[#86EFAC] cursor-pointer"
              >
                Admin
              </button>
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="text-ink-soft hover:text-ink hover:underline cursor-pointer"
              >
                {FOOTER_SIGN_OUT[language]}
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-surface-muted pt-6">
          <p className="text-xs text-ink-soft">
            © {new Date().getFullYear()} Jagorar Kiwo · {t.footer.copyright}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <div
              data-no-translate
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-1"
            >
              <Globe className="h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
              <label htmlFor="footer-lang" className="sr-only">
                {t.theme.langLabel}
              </label>
              <select
                id="footer-lang"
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
            <PWAInstallButton />
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.theme.light : t.theme.dark}
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-[#1B5E3C] cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 text-[#FCD34D]" aria-hidden="true" />
                  <span>{t.theme.light}</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-[#1B5E3C]" aria-hidden="true" />
                  <span>{t.theme.dark}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
