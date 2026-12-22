import { useState } from 'react';
import type { AnimalGuide } from '../types';

interface AnimalIllustrationProps {
  animal: AnimalGuide;
  className?: string;
}

function CustomFieldGraphic({ symbol, name }: { symbol: AnimalGuide['fallbackSymbol']; name: string }) {
  if (symbol === 'fish') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#164A5B] via-[#1D5E6B] to-[#0E313D] p-6 text-white">
        <svg viewBox="0 0 240 140" className="h-28 w-44 text-[#E6F4F1]" fill="none" aria-hidden="true">
          <path d="M18 106c24-12 48-12 72 0s48 12 72 0 42-10 60-2" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
          <path d="M10 122c28-10 56-10 84 0s56 10 84 0 36-8 52-2" stroke="currentColor" strokeWidth="1.5" opacity="0.22" />
          <path
            d="M44 68c16-24 56-34 94-22 18 6 32 14 42 22-10 8-24 16-42 22-38 12-78 2-94-22Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M44 68 20 50v36l24-18Z" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          <path d="M112 45c8-12 22-16 32-12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M102 90c8 10 20 14 30 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M168 62c12-10 24-10 34-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M170 72c12 4 22 10 30 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="152" cy="61" r="3.2" fill="currentColor" />
        </svg>
        <span className="mt-2 font-display text-sm tracking-wide text-[#CFE7E3]">{name}</span>
      </div>
    );
  }

  if (symbol === 'duck') {
    return (
      <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#234A38] via-[#2F614A] to-[#1A3528] p-6 text-white">
        <svg viewBox="0 0 240 140" className="h-28 w-44 text-[#EDF5EE]" fill="none" aria-hidden="true">
          <path d="M26 112h188" stroke="currentColor" strokeWidth="1.5" opacity="0.28" strokeLinecap="round" />
          <path
            d="M68 88c0-20 18-32 46-32h22c14 0 24-8 26-22 1-8 8-14 16-14 10 0 18 7 18 16 0 6-2 10-6 14l14 4-16 8c-4 28-24 44-56 44H94c-16 0-26-8-26-18Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M98 78c18-6 36-4 50 6-14 10-34 12-50 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M56 76l16 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M114 106v14M132 106v14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <circle cx="176" cy="36" r="2.8" fill="currentColor" />
        </svg>
        <span className="mt-2 font-display text-sm tracking-wide text-[#CFE1D3]">{name}</span>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#5A4935] via-[#6E5940] to-[#3E3122] p-6 text-white">
      <svg viewBox="0 0 240 140" className="h-28 w-44 text-[#F5EFE6]" fill="none" aria-hidden="true">
        <path d="M20 112c40-8 80 8 120 0s60-6 80 0" stroke="currentColor" strokeWidth="1.5" opacity="0.3" />
        <path
          d="M58 84V62c0-10 8-16 18-16 8 0 12-16 26-16s20 16 30 16h12c10 0 14-14 22-22 6-6 18-6 22 2 2 4 6 6 12 6l4 6-10 6c-6 12-8 26-22 30l-4 10v28m-18-24v24m-64-24v24m-18-28v28"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="184" cy="28" r="2.5" fill="currentColor" />
      </svg>
      <span className="mt-2 font-display text-sm tracking-wide text-[#E6D9C6]">{name}</span>
    </div>
  );
}

export function AnimalIllustration({ animal, className = '' }: AnimalIllustrationProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (!animal.imageUrl || imgFailed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <CustomFieldGraphic symbol={animal.fallbackSymbol} name={animal.name} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface-muted ${className}`}>
      <img
        src={animal.imageUrl}
        alt={animal.imageAlt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
}
