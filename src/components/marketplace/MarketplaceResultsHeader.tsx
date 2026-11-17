import React, { useMemo } from 'react';
import { ArrowUpDown, Award, HeartHandshake, ShieldAlert, ShieldCheck, Sparkle, Sparkles, Target, Truck, User, Zap } from 'lucide-react';

import {
  Language,
  PublisherEntityType,
  Publisher,
  GeopoliticalRegionCode,
  CrisisNatureType,
  SortByType,
} from '../../types';
import { translations } from '../../lib/i18n';
import { HelpTooltip } from '../common/HelpTooltip';

export type { SortByType };

interface MarketplaceResultsHeaderProps {
  lang: Language;
  resultsCount: number;
  selectedEntityType: PublisherEntityType | 'ALL';
  processedPublishers: Publisher[];
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
  selectedCountry?: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  selectedCrisisNature?: CrisisNatureType | 'ALL';
  isAiUnRankingEnabled?: boolean;
  sortBy?: SortByType;
  onSortChange?: (newSort: SortByType) => void;
}

export const MarketplaceResultsHeader: React.FC<MarketplaceResultsHeaderProps> = React.memo(({
  lang,
  resultsCount,
  selectedEntityType,
  processedPublishers,
  onOpenFocusMode,
  selectedCountry,
  selectedCrisisNature,
  sortBy = 'FAIR',
  onSortChange,
}) => {
  const t = translations[lang];
  const isAr = lang === 'ar';

  // Count distribution between collective initiatives vs individual creators with memoization (Protocol 88)
  const collectiveCount = useMemo(
    () => processedPublishers.filter((p) => p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE').length,
    [processedPublishers]
  );
  const individualCount = useMemo(
    () => processedPublishers.filter((p) => p.entityType === 'INDIVIDUAL_CREATOR').length,
    [processedPublishers]
  );

  const isHotspotActive =
    (selectedCountry && selectedCountry !== 'ALL') ||
    (selectedCrisisNature && selectedCrisisNature !== 'ALL');

  // Contextual Dynamic Ranking Badge Definition
  const sortBadgeInfo = useMemo(() => {
    switch (sortBy) {
      case 'LOGISTICS_VERINAQL':
        return {
          icon: <Truck className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
          label: isAr ? 'الإسناد الميداني والإغاثة الحيوية' : 'Field Relief & Life-Line Aid',
          bg: 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.2)]',
        };
      case 'DALAL_SPONSORSHIP':
        return {
          icon: <Award className="w-3.5 h-3.5 text-purple-400 animate-pulse" />,
          label: isAr ? 'تبني المشاهير ورعاية دلال' : 'Dalal & Celebrity Adoption',
          bg: 'bg-purple-950/70 border-purple-500/50 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.2)]',
        };
      case 'AI_UN_URGENCY':
        return {
          icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-400 animate-pulse" />,
          label: isAr ? 'طوارئ أممية (UN Radar)' : 'UN Urgency Radar',
          bg: 'bg-rose-950/60 border-rose-500/40 text-rose-300',
        };
      case 'VISITS_ASC':
        return {
          icon: <Zap className="w-3.5 h-3.5 text-cyan-400" />,
          label: isAr ? 'الأقل دعماً (تكافؤ الفرص)' : 'Opportunity (Least Supported)',
          bg: 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300',
        };
      case 'NEWEST':
        return {
          icon: <Sparkle className="w-3.5 h-3.5 text-emerald-400" />,
          label: isAr ? 'الأحدث انضماماً' : 'Newest Additions',
          bg: 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300',
        };
      case 'NEAR_MONETIZATION':
        return {
          icon: <Target className="w-3.5 h-3.5 text-amber-400 animate-pulse" />,
          label: isAr ? 'الأقرب لتحقيق شروط الربح' : 'Near Monetization Target',
          bg: 'bg-amber-950/70 border-amber-500/50 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
        };
      case 'VERIFICATION':
        return {
          icon: <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />,
          label: isAr ? 'مستوى التوثيق' : 'Verification Level',
          bg: 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300',
        };
      case 'FAIR':
      default:
        return {
          icon: <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />,
          label: isAr ? 'خوارزمية العدالة (FairScore)' : 'FairScore Algorithm',
          bg: 'bg-amber-950/60 border-amber-500/40 text-amber-300',
        };
    }
  }, [sortBy, isAr]);

  return (
    <div
      id="marketplace-opportunities-section"
      className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400 px-1 py-1"
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-2.5 py-1 rounded-xl">
          <span>{t.publisherCount}</span>
          <span className="bg-emerald-500/20 text-emerald-300 font-extrabold px-2 py-0.5 rounded-lg border border-emerald-500/40 text-xs">
            {resultsCount}
          </span>
        </div>

        {/* Directional Hotspot Support Flow Counter */}
        {isHotspotActive && (
          <div
            id="hotspot-support-flow-counter"
            className="flex items-center gap-2 bg-gradient-to-r from-blue-950/90 via-slate-900 to-emerald-950/80 border border-blue-500/40 px-2.5 py-1 rounded-xl text-[11px] text-slate-200 shadow-sm"
          >
            <div className="flex items-center gap-1.5 text-blue-300 font-bold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>
                {selectedCountry && selectedCountry !== 'ALL'
                  ? `${isAr ? 'بؤرة موجهة:' : 'Hotspot:'} ${selectedCountry}`
                  : isAr
                  ? 'بؤرة أزمة معتمدة'
                  : 'Certified Crisis Hotspot'}
              </span>
            </div>
            <span className="text-slate-600 font-bold">|</span>
            <span className="text-amber-300 font-extrabold flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>
                {isAr
                  ? 'تدفق دعم موجه: أولوية FairScore نشطة'
                  : 'Target Flow: Active FairScore'}
              </span>
            </span>
          </div>
        )}

        {selectedEntityType === 'ALL' && resultsCount > 0 && !isHotspotActive && (
          <div className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-800/90 px-2.5 py-1 rounded-xl text-[11px]">
            <span className="flex items-center gap-1 text-amber-300 font-bold bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
              <HeartHandshake className="w-3 h-3 text-amber-400" />
              <span>{collectiveCount}</span>
              <span className="text-[10px] text-amber-300/80 font-normal">
                {isAr ? 'مبادرات جماعية' : 'Initiatives'}
              </span>
            </span>
            <span className="text-slate-600 font-bold">|</span>
            <span className="flex items-center gap-1 text-sky-300 font-bold bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-500/30">
              <User className="w-3 h-3 text-sky-400" />
              <span>{individualCount}</span>
              <span className="text-[10px] text-sky-300/80 font-normal">
                {isAr ? 'صنّاع محتوى' : 'Creators'}
              </span>
            </span>
          </div>
        )}

        {selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' && (
          <span className="bg-amber-500/15 text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'مبادرات تطوعية جماعية غير ربحية' : 'Non-profit Collective Initiatives'}</span>
          </span>
        )}
        {selectedEntityType === 'INDIVIDUAL_CREATOR' && (
          <span className="bg-blue-500/15 text-blue-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-blue-500/30 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-400" />
            <span>{isAr ? 'صنّاع محتوى وأفراد مستقلون' : 'Individual Creators'}</span>
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
        {onOpenFocusMode && processedPublishers.length > 0 && (
          <button
            onClick={() => onOpenFocusMode(processedPublishers)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[11px] font-semibold transition shadow-sm hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            title={
              isAr
                ? 'تصفح النتائج الحالية في قمرة التصفح الهادئ'
                : 'Browse filtered results in Focused Mode'
            }
          >
            <Zap className="w-3 h-3 fill-yellow-400/20" />
            <span>{isAr ? 'تصفح هادئ للنتائج' : 'Focus Filtered'}</span>
          </button>
        )}

        {/* Interactive Contextual Dynamic Ranking Badge */}
        {onSortChange ? (
          <div className="relative inline-flex items-center">
            <label htmlFor="dynamic-sort-select" className="sr-only">
              {isAr ? 'معيار الترتيب الديناميكي' : 'Dynamic Sort Criterion'}
            </label>
            <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-xl border transition shadow-sm ${sortBadgeInfo.bg}`}>
              {sortBadgeInfo.icon}
              <span className="text-slate-400 font-normal">{isAr ? 'ترتيب ديناميكي:' : 'Dynamic:'}</span>
              <select
                id="dynamic-sort-select"
                value={sortBy}
                onChange={(e) => onSortChange(e.target.value as SortByType)}
                className="bg-transparent text-current font-bold text-[11px] focus:outline-none cursor-pointer pr-1"
              >
                <option value="FAIR" className="bg-slate-900 text-amber-300">
                  {isAr ? '⚡ خوارزمية العدالة (FairScore)' : '⚡ FairScore Algorithm'}
                </option>
                <option value="NEAR_MONETIZATION" className="bg-slate-900 text-amber-300">
                  {isAr ? '🎯 الأقرب لتحقيق شروط الربح' : '🎯 Near Monetization Target'}
                </option>
                <option value="LOGISTICS_VERINAQL" className="bg-slate-900 text-emerald-300">
                  {isAr ? '🚛 أولوية الإسناد الميداني والإغاثة العاجلة (فرق الميدان والإيواء)' : '🚛 Field Relief & Urgent Life Support (Field Teams)'}
                </option>
                <option value="DALAL_SPONSORSHIP" className="bg-slate-900 text-purple-300">
                  {isAr ? '⭐ مسار رعاية دلال وتبني المشاهير' : '⭐ Dalal Sector & Celebrity Adoption'}
                </option>
                <option value="AI_UN_URGENCY" className="bg-slate-900 text-rose-300">
                  {isAr ? '🚨 طوارئ أممية (UN Radar)' : '🚨 UN Urgency Radar'}
                </option>
                <option value="VISITS_ASC" className="bg-slate-900 text-cyan-300">
                  {isAr ? '🌱 الأقل دعماً (تكافؤ الفرص)' : '🌱 Opportunity (Least Supported)'}
                </option>
                <option value="NEWEST" className="bg-slate-900 text-emerald-300">
                  {isAr ? '✨ الأحدث انضماماً' : '✨ Newest Additions'}
                </option>
                <option value="VERIFICATION" className="bg-slate-900 text-indigo-300">
                  {isAr ? '🛡️ مستوى التوثيق المعتمد' : '🛡️ Verification Level'}
                </option>
              </select>
              <ArrowUpDown className="w-3 h-3 opacity-60 ml-0.5" />
            </div>
          </div>
        ) : (
          <div className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-xl border ${sortBadgeInfo.bg}`}>
            {sortBadgeInfo.icon}
            <span>{isAr ? `تحديث ديناميكي: ${sortBadgeInfo.label}` : `Dynamic: ${sortBadgeInfo.label}`}</span>
          </div>
        )}
        <HelpTooltip id="cqm-mkt-results-bar-btn" helpKey="mktResultsBar" lang={lang} accent="amber" />
      </div>
    </div>
  );
});

MarketplaceResultsHeader.displayName = 'MarketplaceResultsHeader';

