import { Download, X } from 'lucide-react';
import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-[#1B5E3C] cursor-pointer"
      >
        <Download className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
        <span>Saka a Waya (Offline)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-[#1B5E3C] cursor-pointer"
        >
          <Download className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
          <span>Saka a iPhone</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-xl border border-border-subtle bg-surface p-6 shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-lg font-semibold text-ink">
                  Saka Jagorar Kiwo a iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Rufe"
                  className="rounded p-1 text-ink-soft hover:text-ink cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm text-ink-muted">
                <li>1. Danna maɓallin <strong>Share</strong> a ƙasan Safari.</li>
                <li>2. Gungura ƙasa ka zaɓi <strong>Add to Home Screen</strong>.</li>
                <li>3. Danna <strong>Add</strong> — manhajar za ta riƙa buɗewa ko babu intanet!</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 min-h-[42px] w-full rounded-lg bg-[#1B5E3C] text-sm font-medium text-white hover:bg-[#14472D] cursor-pointer"
              >
                Na gane
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
