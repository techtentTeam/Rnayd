import React from 'react';
import { Milestone, Sparkles } from 'lucide-react';
import { LifecycleStage } from '../../types';
import {
  SOVEREIGN_STAGES,
  getCurrentStepNumber,
} from '../../services/publisherLifecycleService';
import { PublisherStageCard } from './PublisherStageCard';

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
  isAr?: boolean;
}

/**
 * PUBLISHER LIFECYCLE PIPELINE (مسار دورة حياة القناة الميدانية نحو الاكتفاء الذاتي)
 * Decoupled container component
 * Protocols: Protocol 18 (Dumb UI Decoupling), Protocol 43 (Loose Coupling),
 * Protocol 88 (Resource Shield & SRP), Zero-Wasted-Pixel Law.
 */
export const PublisherLifecyclePipeline: React.FC<PublisherLifecyclePipelineProps> = ({
  lifecycleTitle,
  currentStage,
  isAr = true,
}) => {
  const activeStep = getCurrentStepNumber(currentStage);

  return (
    <div
      id="publisher-lifecycle-pipeline"
      className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl relative overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <h3 className="text-sm font-black text-white flex items-center gap-2">
          <Milestone className="w-4 h-4 text-emerald-400" />
          <span>
            {lifecycleTitle ||
              (isAr
                ? 'مسار دورة حياة القناة الميدانية نحو الاكتفاء (5 مراحل سيادية)'
                : 'Channel Lifecycle to Self-Reliance (5 Sovereign Stages)')}
          </span>
        </h3>
        {currentStage && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-300 text-xs font-bold border border-emerald-500/40 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              {isAr
                ? `قناتك الحالية في المرحلة: ${activeStep}/5`
                : `Active Channel in Stage: ${activeStep}/5`}
            </span>
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {SOVEREIGN_STAGES.map((stg) => (
          <PublisherStageCard
            key={stg.stageCode}
            stage={stg}
            activeStep={activeStep}
            isAr={isAr}
          />
        ))}
      </div>

      <p className="text-[11px] text-slate-400/90 leading-relaxed pt-2 border-t border-slate-800/80">
        <span className="text-emerald-400 font-bold">
          {isAr ? 'الغاية الحوكمية للدورة: ' : 'Governance Purpose: '}
        </span>
        {isAr
          ? 'توجيه الداعمين بنزاهة نحو المنصات الأصلية لتوليد ساعات مشاهدة واشتراكات حقيقية، لنقل صانع المحتوى مرحلياً من التحقق والدعم إلى التمكين ثم التسييل المستدام والاكتفاء الذاتي دون جمع تبرعات مالية.'
          : 'Directing supporters honestly to original platforms to generate organic watch hours and subscribers, progressively graduating creators into self-reliance without collecting monetary donations.'}
      </p>
    </div>
  );
};

PublisherLifecyclePipeline.displayName = 'PublisherLifecyclePipeline';
