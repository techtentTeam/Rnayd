import React from 'react';
import {
  BarChart3,
  Calculator,
  FolderArchive,
  Globe,
  MessageSquare,
  Radar,
  Video,
} from 'lucide-react';
import { AdopterStageId } from '../../types';

export interface AdopterSectionOption {
  id: AdopterStageId;
  labelAr: string;
  labelEn: string;
  shortLabelAr: string;
  shortLabelEn: string;
  badge?: string;
  icon: React.ReactNode;
  activeColorClass: string;
  badgeColorClass: string;
}

interface AdopterSectionRailProps {
  activeStage: AdopterStageId;
  onSelectStage: (stage: AdopterStageId) => void;
  isAr: boolean;
  sponsoredCount?: number;
  availableChannelsCount?: number;
}

export const ADOPTER_STAGE_OPTIONS: AdopterSectionOption[] = [
  {
    id: 'overview',
    labelAr: 'شاشة القيادة وأثر الكفالات',
    labelEn: 'Leadership & Impact',
    shortLabelAr: 'القيادة والأثر',
    shortLabelEn: 'Dashboard',
    icon: <BarChart3 className="w-4 h-4 shrink-0" />,
    activeColorClass: 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 shadow-emerald-500/10',
    badgeColorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'guidance',
    labelAr: 'إرسال التوجيهات والدفعة المرورية',
    labelEn: 'Guidance & Boost',
    shortLabelAr: 'التوجيه المباشر',
    shortLabelEn: 'Guidance',
    icon: <MessageSquare className="w-4 h-4 shrink-0" />,
    activeColorClass: 'border-amber-500/60 bg-amber-500/20 text-amber-300 shadow-amber-500/10',
    badgeColorClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
  {
    id: 'my_media',
    labelAr: 'بيانات الإشهار والفيديوهات المرفوعة',
    labelEn: 'Media Statements',
    shortLabelAr: 'بيانات الإشهار',
    shortLabelEn: 'Statements',
    icon: <Video className="w-4 h-4 shrink-0" />,
    activeColorClass: 'border-purple-500/60 bg-purple-500/20 text-purple-300 shadow-purple-500/10',
    badgeColorClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  },
  {
    id: 'explore',
    labelAr: 'دليل القنوات الميدانية المتاحة',
    labelEn: 'Explore Channels',
    shortLabelAr: 'دليل القنوات',
    shortLabelEn: 'Channels',
    icon: <Globe className="w-4 h-4 shrink-0" />,
    activeColorClass: 'border-teal-500/60 bg-teal-500/20 text-teal-300 shadow-teal-500/10',
    badgeColorClass: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
  },
  {
    id: 'calculator',
    labelAr: 'حاسبة الأثر والتبني الفوري',
    labelEn: 'Impact Calculator',
    shortLabelAr: 'حاسبة التبني',
    shortLabelEn: 'Calculator',
    icon: <Calculator className="w-4 h-4 text-emerald-400 shrink-0" />,
    activeColorClass: 'border-emerald-500/60 bg-emerald-500/20 text-emerald-300 shadow-emerald-500/10',
    badgeColorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  {
    id: 'radar',
    labelAr: 'رادار النقاء وفحص القنوات',
    labelEn: 'Integrity Health Radar',
    shortLabelAr: 'رادار النقاء',
    shortLabelEn: 'Purity Radar',
    icon: <Radar className="w-4 h-4 text-cyan-400 shrink-0" />,
    activeColorClass: 'border-cyan-500/60 bg-cyan-500/20 text-cyan-300 shadow-cyan-500/10',
    badgeColorClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
  },
  {
    id: 'vault',
    labelAr: 'الخزانة السيادية والشهادات',
    labelEn: 'Sovereign Vault',
    shortLabelAr: 'الخزانة والشهادات',
    shortLabelEn: 'Vault',
    icon: <FolderArchive className="w-4 h-4 text-amber-400 shrink-0" />,
    activeColorClass: 'border-amber-500/60 bg-amber-500/20 text-amber-300 shadow-amber-500/10',
    badgeColorClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  },
];

/**
 * شريط الملاحة والكبسولات السيادي لقطاع المتبني (AdopterSectionRail)
 * [CMD-2026-0828-SOVEREIGN-PIXEL-SUPREMACY-LAW-001]
 * - استغلال 100% من مساحة الشاشة (Zero-Wasted-Pixel).
 * - وصول مباشر بنقرة واحدة لكافة أقسام ومسارح قطاع المتبني دون حشو أو قوائم جانبية ثقيلة.
 */
export const AdopterSectionRail: React.FC<AdopterSectionRailProps> = React.memo(({
  activeStage,
  onSelectStage,
  isAr,
  sponsoredCount,
  availableChannelsCount,
}) => {
  return (
    <nav
      id="adopter-section-rail-nav"
      aria-label={isAr ? 'شريط مسارح قطاع المتبني' : 'Adopter Stage Navigation Rail'}
      className="w-full bg-slate-950/90 border border-slate-800/90 rounded-xl p-1 sm:p-1.5 shadow-lg backdrop-blur-sm flex items-center gap-1 sm:gap-1.5 overflow-x-auto scrollbar-none"
    >
      {ADOPTER_STAGE_OPTIONS.map((stage) => {
        const isActive = activeStage === stage.id;
        const badgeText =
          stage.id === 'overview' && sponsoredCount !== undefined
            ? String(sponsoredCount)
            : stage.id === 'explore' && availableChannelsCount !== undefined
            ? String(availableChannelsCount)
            : stage.badge;

        return (
          <button
            key={stage.id}
            id={`adopter-stage-btn-${stage.id}`}
            type="button"
            onClick={() => onSelectStage(stage.id)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all duration-150 whitespace-nowrap cursor-pointer shrink-0 min-h-[40px] select-none active:scale-95 ${
              isActive
                ? `${stage.activeColorClass} border font-black shadow-sm`
                : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 border border-transparent'
            }`}
            title={isAr ? stage.labelAr : stage.labelEn}
          >
            {stage.icon}
            <span>{isAr ? stage.shortLabelAr : stage.shortLabelEn}</span>
            {badgeText && (
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full border ${
                  isActive
                    ? stage.badgeColorClass
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {badgeText}
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
});

AdopterSectionRail.displayName = 'AdopterSectionRail';
