/**
 * Humanitarian Matrix Digital Layer: Channels, Content Goals & Sustainability Funding Models
 * Dumb UI Presentational Component — Protocol 18, 19, 88 & Article (100) Compliant.
 */

import React from 'react';
import { Radio } from 'lucide-react';
import type { Language } from '../../types';
import type {
  ContentGoal,
  DigitalDocumentationChannel,
  FundingModel,
} from '../../modules/humanitarian-taxonomy/types';
import {
  getLocalizedChannel,
  getLocalizedContentGoal,
  getLocalizedFundingModel,
  getTaxonomyUi,
} from '../../lib/i18n/taxonomy';

export interface HumanitarianMatrixDigitalLayerProps {
  lang: Language;
  channels: DigitalDocumentationChannel[];
  selectedChannels: { platform: string; handleOrUrl: string }[];
  onToggleChannel: (platformName: string) => void;
  contentGoals: ContentGoal[];
  contentGoalIds: string[];
  onToggleContentGoal: (goalId: string) => void;
  fundingModels: FundingModel[];
  fundingModelIds: string[];
  onToggleFundingModel: (modelId: string) => void;
}

export const HumanitarianMatrixDigitalLayer: React.FC<HumanitarianMatrixDigitalLayerProps> = React.memo(({
  lang,
  channels,
  selectedChannels,
  onToggleChannel,
  contentGoals,
  contentGoalIds,
  onToggleContentGoal,
  fundingModels,
  fundingModelIds,
  onToggleFundingModel,
}) => {
  const ui = getTaxonomyUi(lang);

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humDigitalChannelsHeading}</h4>
        <p className="text-xs text-slate-600 dark:text-slate-400">{ui.humDigitalChannelsSub}</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
          {channels.map((ch) => {
            const isSelected = selectedChannels.some((c) => c.platform === ch.platform);
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => onToggleChannel(ch.platform)}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-300 font-bold'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Radio className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span className="text-xs">{getLocalizedChannel(ch, lang)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humContentGoalsHeading}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {contentGoals.map((cg) => {
            const isSelected = contentGoalIds.includes(cg.id);
            const loc = getLocalizedContentGoal(cg, lang);
            return (
              <button
                key={cg.id}
                type="button"
                onClick={() => onToggleContentGoal(cg.id)}
                className={`p-3 rounded-xl border text-start transition-all space-y-1 cursor-pointer ${
                  isSelected
                    ? 'bg-purple-50 dark:bg-purple-950/30 border-purple-400 dark:border-purple-500/80 text-purple-900 dark:text-purple-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                <p className="text-[10px] text-slate-600 dark:text-slate-400">{loc.desc}</p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-slate-800">
        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">{ui.humFundingHeading}</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {fundingModels.map((fm) => {
            const isSelected = fundingModelIds.includes(fm.id);
            const loc = getLocalizedFundingModel(fm, lang);
            return (
              <button
                key={fm.id}
                type="button"
                onClick={() => onToggleFundingModel(fm.id)}
                className={`p-3 rounded-xl border text-start transition-all space-y-1 cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50 dark:bg-amber-950/30 border-amber-400 dark:border-amber-500/80 text-amber-900 dark:text-amber-200'
                    : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">{loc.name}</span>
                <p className="text-[10px] text-slate-600 dark:text-slate-400">{loc.desc}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});
