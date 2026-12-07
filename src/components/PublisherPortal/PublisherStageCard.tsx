import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { resolvePublisherLang } from '../../lib/i18n/publisher';
import { SovereignStageDefinition } from '../../services/publisherLifecycleService';

interface PublisherStageCardProps {
  stage: SovereignStageDefinition;
  activeStep: number;
  lang?: Language;
  isAr?: boolean;
}

export const PublisherStageCard: React.FC<PublisherStageCardProps> = ({
  stage,
  activeStep,
  lang,
  isAr = true,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const isCompleted = activeStep > stage.stepNumber;
  const isCurrent = activeStep === stage.stepNumber;
  const stageTitle = stage.title || (effectiveLang === 'ar' ? stage.titleAr : stage.titleEn);
  const stageDesc = stage.desc || (effectiveLang === 'ar' ? stage.descAr : stage.descEn);

  return (
    <div
      id={`publisher-stage-card-${stage.stepNumber}`}
      className={`rounded-2xl p-4 text-center space-y-2 transition-all duration-300 relative border flex flex-col justify-between ${
        isCurrent
          ? 'bg-emerald-50 border-emerald-400 text-emerald-900 shadow-[0_0_16px_rgba(16,185,129,0.18)] ring-1 ring-emerald-400/50 dark:bg-emerald-950/80 dark:border-emerald-500/80 dark:text-emerald-200 dark:shadow-[0_0_16px_rgba(16,185,129,0.25)] dark:ring-emerald-500/50 -translate-y-0.5'
          : isCompleted
          ? 'bg-[#FAF8F4] border-emerald-200 text-slate-700 dark:bg-slate-950/90 dark:border-emerald-900/40 dark:text-slate-300'
          : 'bg-[#FAF8F4] border-stone-200 text-slate-600 dark:bg-slate-950/60 dark:border-slate-800 dark:text-slate-400 opacity-90'
      }`}
    >
      <div className="space-y-2">
        <span
          id={`publisher-stage-badge-${stage.stepNumber}`}
          className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center mx-auto shadow-sm transition-all duration-300 border ${
            isCurrent
              ? 'bg-emerald-600 text-white border-emerald-500 dark:bg-emerald-500 dark:text-slate-950 dark:border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.4)] animate-pulse'
              : isCompleted
              ? 'bg-emerald-100 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-400 dark:border-emerald-700'
              : 'bg-white text-slate-500 border-stone-300 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-700'
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          ) : (
            stage.stepNumber
          )}
        </span>
        <h4
          id={`publisher-stage-title-${stage.stepNumber}`}
          className={`text-xs font-bold leading-snug line-clamp-1 ${
            isCurrent ? 'text-emerald-800 dark:text-emerald-300' : isCompleted ? 'text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'
          }`}
          title={stageTitle}
        >
          {stageTitle}
        </h4>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
          {stageDesc}
        </p>
      </div>

      {isCurrent && (
        <span className="text-[10px] font-bold text-emerald-700 bg-white border border-emerald-300 dark:text-emerald-400 dark:bg-emerald-950/90 dark:border-emerald-500/30 rounded-lg py-0.5 px-2 mt-2 inline-block">
          {t.yourActiveStageBadge}
        </span>
      )}
    </div>
  );
};

PublisherStageCard.displayName = 'PublisherStageCard';
