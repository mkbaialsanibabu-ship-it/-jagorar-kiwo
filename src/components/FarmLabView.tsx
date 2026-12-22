import { FlaskConical, Home, Ruler, Sparkles, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import type { FarmBatch } from '../types';
import { BroilerGrowthSimulator } from './BroilerGrowthSimulator';
import { DrugCompatibilityChecker } from './DrugCompatibilityChecker';
import { FarmAutopilotPlanner } from './FarmAutopilotPlanner';
import { FarmHouseSimulator } from './FarmHouseSimulator';
import { HouseBlueprintDesigner } from './HouseBlueprintDesigner';

type LabTab = 'autopilot' | 'house-sim' | 'blueprint' | 'drug-guard' | 'growth-sim';

interface FarmLabViewProps {
  onCreateBatch?: (batch: FarmBatch) => void;
  onOpenRecords?: () => void;
}

export function FarmLabView({ onCreateBatch, onOpenRecords }: FarmLabViewProps) {
  const [activeTab, setActiveTab] = useState<LabTab>('autopilot');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="no-print border-b border-border-subtle pb-8">
        <p className="text-sm font-medium text-[#1B5E3C] dark:text-[#86EFAC]">
          Gidan Gwaji · Tsarin Kai-Tsaye, Kwaikwayo & Kimiyyar Magani
        </p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Tsara kiwonka, duba hasashen riba, zana gida da gwada magani
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-ink-muted">
          Kayan aikin zamani guda biyar: Tsarin Kiwo na Kai-Tsaye mai kalanda da
          hasashen riba, gidan kaji mai motsi, zanen gini da kasafin kuɗi,
          binciken haɗin magunguna, da girman broiler na kwana 42.
        </p>

        {/* Segmented Tabs */}
        <div className="mt-6 flex items-center gap-1 overflow-x-auto rounded-lg bg-surface-muted p-1">
          <button
            type="button"
            onClick={() => setActiveTab('autopilot')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'autopilot'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sparkles className="h-4 w-4 text-[#1B5E3C] dark:text-[#86EFAC]" aria-hidden="true" />
            <span>Tsarin Kiwo & Riba</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('house-sim')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'house-sim'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Gidan Kaji Mai Motsi</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('blueprint')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'blueprint'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Ruler className="h-4 w-4" aria-hidden="true" />
            <span>Zanen Gidan Kaji</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('drug-guard')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'drug-guard'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <FlaskConical className="h-4 w-4" aria-hidden="true" />
            <span>Gwajin Haɗin Magani</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('growth-sim')}
            className={`inline-flex min-h-[42px] shrink-0 items-center gap-2 whitespace-nowrap rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === 'growth-sim'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <TrendingUp className="h-4 w-4" aria-hidden="true" />
            <span>Girman Broiler (Kwana 42)</span>
          </button>
        </div>
      </div>

      {/* Active Interactive Instrument */}
      <div className="mt-8">
        {activeTab === 'autopilot' && (
          <FarmAutopilotPlanner
            onCreateBatch={onCreateBatch}
            onOpenRecords={onOpenRecords}
          />
        )}
        {activeTab === 'house-sim' && <FarmHouseSimulator />}
        {activeTab === 'blueprint' && <HouseBlueprintDesigner />}
        {activeTab === 'drug-guard' && <DrugCompatibilityChecker />}
        {activeTab === 'growth-sim' && <BroilerGrowthSimulator />}
      </div>
    </div>
  );
}
