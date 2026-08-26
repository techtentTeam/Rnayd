import React from 'react';
import { Zap, Sparkles, HeartHandshake, User } from 'lucide-react';
import { Language, PublisherEntityType, Publisher } from '../../types';
import { translations } from '../../lib/i18n';

interface MarketplaceResultsHeaderProps {
  lang: Language;
  resultsCount: number;
  selectedEntityType: PublisherEntityType | 'ALL';
  processedPublishers: Publisher[];
  onOpenFocusMode?: (customPublishers?: Publisher[]) => void;
}

export const MarketplaceResultsHeader: React.FC<MarketplaceResultsHeaderProps> = ({
  lang,
  resultsCount,
  selectedEntityType,
  processedPublishers,
  onOpenFocusMode,
}) => {
  const t = translations[lang];

  // Count distribution between collective initiatives vs individual creators
  const collectiveCount = processedPublishers.filter(
    (p) => p.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
  ).length;
  const individualCount = processedPublishers.filter(
    (p) => p.entityType === 'INDIVIDUAL_CREATOR'
  ).length;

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

        {selectedEntityType === 'ALL' && resultsCount > 0 && (
          <div className="flex items-center gap-1.5 bg-slate-950/90 border border-slate-800/90 px-2.5 py-1 rounded-xl text-[11px]">
            <span className="flex items-center gap-1 text-amber-300 font-bold bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
              <HeartHandshake className="w-3 h-3 text-amber-400" />
              <span>{collectiveCount}</span>
              <span className="text-[10px] text-amber-300/80 font-normal">
                {lang === 'ar' ? 'مبادرات جماعية' : 'Initiatives'}
              </span>
            </span>
            <span className="text-slate-600 font-bold">|</span>
            <span className="flex items-center gap-1 text-sky-300 font-bold bg-sky-950/60 px-2 py-0.5 rounded-md border border-sky-500/30">
              <User className="w-3 h-3 text-sky-400" />
              <span>{individualCount}</span>
              <span className="text-[10px] text-sky-300/80 font-normal">
                {lang === 'ar' ? 'صنّاع محتوى' : 'Creators'}
              </span>
            </span>
          </div>
        )}

        {selectedEntityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' && (
          <span className="bg-amber-500/15 text-amber-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1.5">
            <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
            <span>{lang === 'ar' ? 'مبادرات تطوعية جماعية غير ربحية' : 'Non-profit Collective Initiatives'}</span>
          </span>
        )}
        {selectedEntityType === 'INDIVIDUAL_CREATOR' && (
          <span className="bg-blue-500/15 text-blue-300 text-[11px] font-bold px-2.5 py-1 rounded-xl border border-blue-500/30 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-blue-400" />
            <span>{lang === 'ar' ? 'صنّاع محتوى وأفراد مستقلون' : 'Individual Creators'}</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
        {onOpenFocusMode && processedPublishers.length > 0 && (
          <button
            onClick={() => onOpenFocusMode(processedPublishers)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-[11px] font-semibold transition shadow-sm hover:scale-[1.02] active:scale-[0.98]"
            title={
              lang === 'ar'
                ? 'تصفح النتائج الحالية في قمرة التصفح الهادئ'
                : 'Browse filtered results in Focused Mode'
            }
          >
            <Zap className="w-3 h-3 fill-yellow-400/20" />
            <span>{lang === 'ar' ? 'تصفح هادئ للنتائج' : 'Focus Filtered'}</span>
          </button>
        )}
        <div className="flex items-center gap-1.5 text-slate-500 text-[11px] bg-slate-900/50 px-2.5 py-1 rounded-xl border border-slate-800/40">
          <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
          <span>{t.liveDynamicRanking}</span>
        </div>
      </div>
    </div>
  );
};
