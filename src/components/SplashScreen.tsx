import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import splashHeroImg from '../assets/images/splash_animals_medicines_1797941037707.jpg';
import type { LanguageCode } from '../i18n/translations';

interface SplashScreenProps {
  language: LanguageCode;
  onEnter: () => void;
}

const SPLASH_DURATION_MS = 3200;

export function SplashScreen({ language, onEnter }: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  const handleEnter = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(() => onEnter(), 320);
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setExiting(true);
      window.setTimeout(() => onEnter(), 320);
    }, SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const tagline =
    language === 'ha'
      ? 'Jagorar Kiwon Dabbobi, Allura da Magunguna'
      : 'Modern Livestock Care, Vaccines & Medicine Guide';
  const enterLabel = language === 'ha' ? 'Shiga Manhaja' : 'Enter App';

  return (
    <div
      data-no-translate
      role="region"
      aria-label="Jagorar Kiwo Welcome"
      className={`fixed inset-0 z-50 flex flex-col justify-end overflow-hidden bg-[#0D1611] transition-opacity duration-300 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Full-bleed Hero Artwork of Livestock & Medicines */}
      <img
        src={splashHeroImg}
        alt="Dabbobin kiwo da magunguna a gona"
        className="absolute inset-0 h-full w-full object-cover object-center scale-[1.03] transition-transform duration-[3200ms] ease-out"
      />

      {/* Soft editorial bottom scrim so text stays crystal clear while preserving bright top photo */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#0B140F]/90 via-[#0B140F]/30 to-transparent"
      />

      {/* Bottom Editorial Title & CTA */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-10 pt-20 sm:px-10 sm:pb-14">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-white drop-shadow-sm sm:text-6xl">
              Jagorar Kiwo
            </h1>
            <p className="mt-2.5 text-base font-medium text-[#E6F0EA] sm:text-xl">
              {tagline}
            </p>
          </div>

          <button
            type="button"
            onClick={handleEnter}
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-lg bg-[#1B5E3C] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#14472D] cursor-pointer"
          >
            <span>{enterLabel}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Minimal thin loading progress bar */}
        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-[#86EFAC] origin-left"
            style={{
              animation: `jk-splash-bar ${SPLASH_DURATION_MS}ms linear forwards`,
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes jk-splash-bar {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}
