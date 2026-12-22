import { Globe, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import type { AppView } from '../types';

const SIGN_OUT_LABELS: Record<LanguageCode, string> = {
  ha: 'Fita daga asusu',
  en: 'Sign out',
  fr: 'Se déconnecter',
  ar: 'تسجيل الخروج',
  sw: 'Toka',
  yo: 'Jáde kúrò',
  ig: 'Pụọ na akaụntụ',
  pt: 'Sair',
};

interface NavbarProps {
  activeView: AppView;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  onNavigate: (view: AppView) => void;
  isAdmin?: boolean;
  onSignOut?: () => void;
}

export function Navbar({
  activeView,
  language,
  onChangeLanguage,
  onNavigate,
  isAdmin = false,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const t = TRANSLATIONS[language].nav;

  const navItems: { view: AppView; label: string }[] = [
    { view: 'animals', label: t.animals },
    { view: 'poultry-hub', label: t.poultry },
    { view: 'medicines', label: t.medicines },
    { view: 'diseases', label: t.diseases },
    { view: 'tools', label: t.tools },
  ];

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header data-no-translate className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <button
          type="button"
          data-no-translate
          onClick={() => handleSelect('home')}
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-tight text-ink transition-colors hover:text-[#1B5E3C] cursor-pointer"
        >
          Jagorar Kiwo
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Main navigation" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => {
            const isActive =
              activeView === item.view ||
              (item.view === 'animals' && activeView === 'animal-detail');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelect(item.view)}
                className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#1B5E3C] dark:text-[#86EFAC]'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#1B5E3C] dark:bg-[#86EFAC]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language selector + 1 primary action button */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div
            data-no-translate
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <label htmlFor="nav-lang" className="sr-only">
              {TRANSLATIONS[language].theme.langLabel}
            </label>
            <select
              id="nav-lang"
              data-no-translate
              value={language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
              className="max-w-[92px] bg-transparent text-xs font-medium text-ink focus:outline-none cursor-pointer sm:max-w-none"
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
            onClick={() => handleSelect('premium')}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#1B5E3C] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer sm:inline-flex"
          >
            {t.cta}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border-subtle bg-surface text-ink transition-colors hover:bg-surface-muted lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border-subtle bg-surface px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const isActive =
                activeView === item.view ||
                (item.view === 'animals' && activeView === 'animal-detail');
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleSelect(item.view)}
                  className={`flex min-h-[44px] w-full items-center rounded-lg px-3 text-start text-sm font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-accent-soft text-[#1B5E3C] dark:text-[#86EFAC]'
                      : 'text-ink hover:bg-surface-muted'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleSelect('premium')}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#1B5E3C] px-4 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              {t.cta}
            </button>
            <button
              type="button"
              onClick={() => handleSelect('support')}
              className="mt-1 flex min-h-[44px] w-full items-center rounded-lg px-3 text-start text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
            >
              {language === 'ha' ? 'Taimako / Admin' : 'Help / Support'}
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleSelect('admin')}
                className="mt-1 flex min-h-[44px] w-full items-center rounded-lg px-3 text-start text-sm font-semibold text-[#1B5E3C] hover:bg-accent-soft dark:text-[#86EFAC] cursor-pointer"
              >
                Admin
              </button>
            )}
            {onSignOut && (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onSignOut();
                }}
                className="flex min-h-[44px] w-full items-center rounded-lg px-3 text-start text-sm font-medium text-ink-soft hover:bg-surface-muted cursor-pointer"
              >
                {SIGN_OUT_LABELS[language]}
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
