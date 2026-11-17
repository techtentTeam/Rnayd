import React, { useMemo } from 'react';
import { Milestone, Sparkles, Users } from 'lucide-react';
import { Language, LifecycleStage, PublisherEntityType } from '../../types';
import { translations } from '../../lib/i18n';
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

/**
 * PUBLISHER LIFECYCLE PIPELINE (مسار دورة حياة القناة الميدانية نحو الاكتفاء الذاتي)
 * Decoupled container component with Adaptive Lifecycle Nomenclature
 * Protocols: Protocol 18 (Dumb UI Decoupling), Protocol 43 (Loose Coupling),
 * Protocol 88 (Resource Shield & SRP), Zero-Wasted-Pixel Law.
 */
export const PublisherLifecyclePipeline: React.FC<PublisherLifecyclePipelineProps> = ({
  lifecycleTitle,
  currentStage,
  entityType = 'INDIVIDUAL_CREATOR',
  lang = 'ar',
  isAr = true,
}) => {
  const t = translations[lang] || translations.ar;
  const activeStep = getCurrentStepNumber(currentStage);
  const isInitiative = entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  const dynamicStages = useMemo(
    () => getLifecycleStagesForEntity(entityType, lang),
    [entityType, lang]
  );

  return (
    <div
      id="publisher-lifecycle-pipeline"
      className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl relative overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          {isInitiative ? (
            <Users className="w-4 h-4 text-amber-400" />
          ) : (
            <Milestone className="w-4 h-4 text-emerald-400" />
          )}
          <span>
            {lifecycleTitle ||
              (isInitiative
                ? (t.lifecycleInitiativePipelineTitle || (isAr ? 'مسار دورة حياة المبادرة الإنسانية نحو الاستدامة الميدانية (5 مراحل)' : 'Humanitarian Initiative Lifecycle to Field Sustainability (5 Stages)'))
                : (t.lifecyclePipelineTitle || (isAr ? 'مسار دورة حياة القناة الميدانية نحو الاكتفاء (5 مراحل سيادية)' : 'Channel Lifecycle to Self-Reliance (5 Sovereign Stages)')))}
          </span>
        </h3>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {currentStage && (
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${
                isInitiative
                  ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
              }`}
            >
              <Sparkles
                className={`w-3.5 h-3.5 ${
                  isInitiative ? 'text-amber-400' : 'text-emerald-400'
                }`}
              />
              <span>
                {t.stageProgressLabel
                  ? `${t.stageProgressLabel} ${activeStep}/5`
                  : (isAr
                    ? `${isInitiative ? 'مبادرتكم' : 'قناتكم'} في المرحلة: ${activeStep}/5`
                    : `Active Status in Stage: ${activeStep}/5`)}
              </span>
            </span>
          )}
          <HelpTooltip id="cqm-pub-lifecycle-btn" helpKey="pubLifecycle" lang={lang} accent="emerald" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {dynamicStages.map((stg) => (
          <PublisherStageCard
            key={stg.stageCode}
            stage={stg}
            activeStep={activeStep}
            lang={lang}
            isAr={isAr}
          />
        ))}
      </div>

      <p className="text-[11px] text-slate-400/90 leading-relaxed pt-2 border-t border-slate-800/80">
        <span
          className={`font-bold ${
            isInitiative ? 'text-amber-400' : 'text-emerald-400'
          }`}
        >
          {t.governancePurposeTitle || (isAr ? 'الغاية الحوكمية للدورة: ' : 'Governance Purpose: ')}
        </span>
        {isInitiative
          ? (t.governancePurposeInitiative || (isAr
            ? 'توجيه الداعمين بنزاهة لمتابعة عمليات المبادرة الميدانية وتكثيف التفاعل الرقمي، لتحويل عائدات القناة الأصلية إلى رافعة مستدامة لمصاريف الإغاثة والمطابخ والمعدات دون جمع تبرعات نقدية.'
            : 'Directing supporters honestly to witness and amplify field relief operations, converting native digital channel proceeds into sustainable logistics and supplies without collecting cash donations.'))
          : (t.governancePurposeCreator || (isAr
            ? 'توجيه الداعمين بنزاهة نحو المنصات الأصلية لتوليد ساعات مشاهدة واشتراكات حقيقية، لنقل صانع المحتوى مرحلياً من التحقق والدعم إلى التمكين ثم التسييل المستدام والاكتفاء الذاتي دون جمع تبرعات مالية.'
            : 'Directing supporters honestly to original platforms to generate organic watch hours and subscribers, progressively graduating creators into self-reliance without collecting monetary donations.'))}
      </p>
    </div>
  );
};

PublisherLifecyclePipeline.displayName = 'PublisherLifecyclePipeline';
