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
          ? 'bg-emerald-950/80 border-emerald-500/80 text-emerald-200 shadow-[0_0_16px_rgba(16,185,129,0.25)] ring-1 ring-emerald-500/50 -translate-y-0.5'
          : isCompleted
          ? 'bg-slate-950/90 border-emerald-900/40 text-slate-300'
          : 'bg-slate-950/60 border-slate-800 text-slate-400 opacity-90'
      }`}
    >
      <div className="space-y-2">
        <span
          id={`publisher-stage-badge-${stage.stepNumber}`}
          className={`w-8 h-8 rounded-full font-black text-xs flex items-center justify-center mx-auto shadow-sm transition-all duration-300 border ${
            isCurrent
              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.5)] animate-pulse'
              : isCompleted
              ? 'bg-emerald-950 text-emerald-400 border-emerald-700'
              : 'bg-slate-900 text-slate-400 border-slate-700'
          }`}
        >
          {isCompleted ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          ) : (
            stage.stepNumber
          )}
        </span>
        <h4
          id={`publisher-stage-title-${stage.stepNumber}`}
          className={`text-xs font-bold leading-snug line-clamp-1 ${
            isCurrent ? 'text-emerald-300' : isCompleted ? 'text-white' : 'text-slate-300'
          }`}
          title={stageTitle}
        >
          {stageTitle}
        </h4>
        <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3">
          {stageDesc}
        </p>
      </div>

      {isCurrent && (
        <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/90 border border-emerald-500/30 rounded-lg py-0.5 px-2 mt-2 inline-block">
          {t.yourActiveStageBadge}
        </span>
      )}
    </div>
  );
};

PublisherStageCard.displayName = 'PublisherStageCard';
