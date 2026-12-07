import React, { useMemo } from 'react';
import { Milestone, Sparkles, Users } from 'lucide-react';
import { Language, LifecycleStage, PublisherEntityType } from '../../types';
import { translations } from '../../lib/i18n';
import { resolvePublisherLang } from '../../lib/i18n/publisher';
import {
  getCurrentStepNumber,
  getLifecycleStagesForEntity,
} from '../../services/publisherLifecycleService';
import { PublisherStageCard } from './PublisherStageCard';
import { HelpTooltip } from '../common/HelpTooltip';

export interface StageItem {
  key: string;
  title: string;
  desc: string;
  stageCode?: LifecycleStage;
}

interface PublisherLifecyclePipelineProps {
  lifecycleTitle?: string;
  stages?: StageItem[];
  currentStage?: LifecycleStage;
  entityType?: PublisherEntityType;
  lang?: Language;
  isAr?: boolean;
}

export const PublisherLifecyclePipeline: React.FC<PublisherLifecyclePipelineProps> = ({
  lifecycleTitle,
  currentStage,
  entityType = 'INDIVIDUAL_CREATOR',
  lang,
  isAr = true,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const activeStep = getCurrentStepNumber(currentStage);
  const isInitiative = entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  const dynamicStages = useMemo(
    () => getLifecycleStagesForEntity(entityType, effectiveLang),
    [entityType, effectiveLang]
  );

  return (
    <div
      id="publisher-lifecycle-pipeline"
      className="bg-white dark:bg-slate-900/95 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-md dark:shadow-xl relative overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800 pb-3">
        <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
          {isInitiative ? (
            <Users className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          ) : (
            <Milestone className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          )}
          <span>
            {lifecycleTitle ||
              (isInitiative ? t.lifecycleInitiativePipelineTitle : t.lifecyclePipelineTitle)}
          </span>
        </h3>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {currentStage && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${
                isInitiative
                  ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-500/40'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/80 dark:text-emerald-300 dark:border-emerald-500/40'
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  isInitiative ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
                }`}
              />
              <span>{`${t.stageProgressLabel} ${activeStep}/5`}</span>
            </span>
          )}
          <HelpTooltip id="cqm-pub-lifecycle-btn" helpKey="pubLifecycle" lang={effectiveLang} accent="emerald" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {dynamicStages.map((stg) => (
          <PublisherStageCard
            key={stg.stageCode}
            stage={stg}
            activeStep={activeStep}
            lang={effectiveLang}
            isAr={effectiveLang === 'ar'}
          />
        ))}
      </div>

      <p className="text-[11px] text-slate-600 dark:text-slate-400/90 leading-relaxed pt-2 border-t border-stone-200 dark:border-slate-800/80">
        <span className={`font-bold ${isInitiative ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
          {t.governancePurposeTitle}{' '}
        </span>
        {isInitiative ? t.governancePurposeInitiative : t.governancePurposeCreator}
      </p>
    </div>
  );
};

PublisherLifecyclePipeline.displayName = 'PublisherLifecyclePipeline';
