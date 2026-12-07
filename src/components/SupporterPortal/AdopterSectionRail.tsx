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
import { AdopterStageId, Language } from '../../types';
import { getAdopterStageMeta, getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

export interface AdopterSectionOption {
  id: AdopterStageId;
  label: string;
  shortLabel: string;
  badge?: string;
  icon: React.ReactNode;
  activeColorClass: string;
  badgeColorClass: string;
}

interface AdopterSectionRailProps {
  activeStage: AdopterStageId;
  onSelectStage: (stage: AdopterStageId) => void;
  isAr: boolean;
  lang?: Language;
  sponsoredCount?: number;
  availableChannelsCount?: number;
}

const STAGE_ICONS: Record<AdopterStageId, React.ReactNode> = {
  overview: <BarChart3 className="w-4 h-4 shrink-0" />,
  guidance: <MessageSquare className="w-4 h-4 shrink-0" />,
  my_media: <Video className="w-4 h-4 shrink-0" />,
  explore: <Globe className="w-4 h-4 shrink-0" />,
  calculator: <Calculator className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
  radar: <Radar className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />,
  vault: <FolderArchive className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />,
};

export const AdopterSectionRail: React.FC<AdopterSectionRailProps> = React.memo(({
  activeStage,
  onSelectStage,
  isAr,
  lang,
  sponsoredCount,
  availableChannelsCount,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);
  const stages = React.useMemo(() => getAdopterStageMeta(s), [s]);

  return (
    <nav
      id="adopter-section-rail-nav"
      aria-label={s.railNavAria}
      className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl p-1 sm:p-1.5 shadow-sm flex items-center gap-1 overflow-x-auto scrollbar-none"
    >
      {stages.map((stage) => {
        const isActive = activeStage === stage.id;
        const badgeText =
          stage.id === 'overview' && sponsoredCount !== undefined
            ? String(sponsoredCount)
            : stage.id === 'explore' && availableChannelsCount !== undefined
            ? String(availableChannelsCount)
            : undefined;

        return (
          <button
            key={stage.id}
            id={`adopter-stage-btn-${stage.id}`}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => onSelectStage(stage.id)}
            className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors duration-150 whitespace-nowrap cursor-pointer shrink-0 min-h-[40px] select-none active:scale-95 ${
              isActive
                ? `${stage.activeColorClass} border font-extrabold`
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-[#F4EFE6] dark:hover:bg-slate-800/80 border border-transparent'
            }`}
            title={stage.label}
          >
            {STAGE_ICONS[stage.id]}
            <span>{stage.shortLabel}</span>
            {badgeText && (
              <span
                className={`text-[11px] font-mono tabular-nums font-bold ${
                  isActive ? 'opacity-100' : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                ({badgeText})
              </span>
            )}
          </button>
        );
      })}
    </nav>
  );
});

AdopterSectionRail.displayName = 'AdopterSectionRail';
