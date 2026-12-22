import { ArrowRight, Globe, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { HERO_IMAGE_URL } from '../data/animals';
import { LANGUAGES, TRANSLATIONS, type LanguageCode } from '../i18n/translations';
import type { AppView } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  animalCount: number;
  diseaseCount: number;
  medicineCount: number;
  ruleCount: number;
  language: LanguageCode;
  onChangeLanguage: (lang: LanguageCode) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: AppView) => void;
}

export function HeroSection({
  animalCount,
  diseaseCount,
  medicineCount,
  ruleCount,
  language,
  onChangeLanguage,
  isDark,
  onToggleTheme,
  onNavigate,
}: HeroSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const t = TRANSLATIONS[language];

  return (
    <section className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
      <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Copy Column */}
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
            {t.hero.kicker}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.15rem,4vw,3.35rem)] font-semibold leading-[1.12] tracking-tight text-ink">
            {t.hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-muted">
            {t.hero.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('poultry-hub')}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-lg bg-[#1B5E3C] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14472D] cursor-pointer"
            >
              <span>{t.hero.primaryBtn}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('medicines')}
              className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              {t.hero.secondaryBtn}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            {/* 8-Language Switcher */}
            <div
              data-no-translate
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-border-subtle bg-surface px-3 py-1"
            >
              <Globe className="h-4 w-4 shrink-0 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
              <label htmlFor="hero-lang" className="sr-only">
                {t.theme.langLabel}
              </label>
              <select
                id="hero-lang"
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

            <PWAInstallButton />
          </div>
        </div>

        {/* Visual Column */}
        <div className="lg:col-span-6">
          <div className="h-full min-h-[260px] overflow-hidden rounded-xl border border-border-subtle bg-surface-muted lg:min-h-[380px]">
            {!imgFailed ? (
              <img
                src={HERO_IMAGE_URL}
                alt="Gonar kiwon dabbobi mai tsafta da shanu, awaki da kaji a lokacin safe"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1B5E3C] to-[#132018] p-8 text-center text-white">
                <span className="font-display text-xl">Jagorar Kiwo</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Balanced 4-column summary strip directly below hero */}
      <div className="mt-10 grid grid-cols-2 border-y border-border-subtle py-6 sm:grid-cols-4 sm:gap-6">
        <div className="pr-4 pb-4 sm:pb-0 sm:pr-0">
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {animalCount}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{t.hero.statAnimals}</p>
        </div>
        <div className="border-s border-border-subtle ps-4 pb-4 sm:pb-0 sm:ps-6">
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {medicineCount}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{t.hero.statMedicines}</p>
        </div>
        <div className="pt-4 pe-4 sm:border-s sm:border-border-subtle sm:pt-0 sm:ps-6 sm:pe-0 border-t sm:border-t-0 border-border-subtle">
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {diseaseCount}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{t.hero.statDiseases}</p>
        </div>
        <div className="border-s border-t border-border-subtle pt-4 ps-4 sm:border-t-0 sm:pt-0 sm:ps-6">
          <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
            {ruleCount}
          </p>
          <p className="mt-1 text-sm text-ink-muted">{t.hero.statRules}</p>
        </div>
      </div>
    </section>
  );
}
