import React, { useState, useCallback } from 'react';
import { ChevronDown, Radio } from 'lucide-react';

import { Language, Publisher, PlatformType } from '../../types';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';
import { UnifiedPublisherCard } from '../UnifiedPublisherCard';
import { HelpTooltip } from '../common/HelpTooltip';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SponsoredChannelsGridProps {
  sponsoredPublishers: Publisher[];
  isAr: boolean;
  lang?: Language;
  onExploreClick: () => void;
  onSendGuidanceClick: (publisherId: string) => void;
  onCancelSponsorshipClick: (publisherId: string) => void;
  getPlatformIcon?: (platform: PlatformType) => React.ReactNode;
}

export const SponsoredChannelsGrid: React.FC<SponsoredChannelsGridProps> = React.memo(({
  sponsoredPublishers,
  isAr,
  lang,
  onExploreClick,
  onSendGuidanceClick,
  onCancelSponsorshipClick,
}) => {
  const [isOpen, setIsOpen] = useState(true);
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  const toggleAccordion = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <section className="w-full bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/80 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm dark:shadow-xl transition-all duration-300">
      {/* Accordion Header */}
      <div
        onClick={toggleAccordion}
        className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer hover:bg-[#FAF8F4] dark:hover:bg-slate-800/40 transition group select-none min-h-[52px] w-full"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 group-hover:scale-105 transition">
            <Radio className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap leading-tight">
              <span>{s.sgTitle}</span>
              <span className="text-xs font-mono tabular-nums text-amber-700 dark:text-amber-300 font-bold">
                ({sponsoredPublishers.length})
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {s.sgSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            aria-expanded={isOpen}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition text-xs font-bold min-h-[40px] whitespace-nowrap cursor-pointer touch-manipulation active:scale-95"
            title={isOpen ? s.sgCollapseTitle : s.sgExpandTitle}
          >
            <span>{isOpen ? s.sgCollapseBtn : s.sgViewBtn}</span>
            <ChevronDown className={`w-4 h-4 text-slate-950 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
          <HelpTooltip id="cqm-sup-sponsored-grid-btn" helpKey="supSponsoredGrid" lang={resolvedLang} accent="amber" />
        </div>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-3.5 sm:p-4 animate-fade-in border-t border-stone-200 dark:border-slate-800/60 bg-[#FAF8F4]/70 dark:bg-slate-900/40">
          {sponsoredPublishers.length === 0 ? (
            <AccordionEmptyState
              title={s.sgEmptyTitle}
              description={s.sgEmptyDesc}
              icon={Radio}
              actionLabel={s.sgEmptyAction}
              onAction={onExploreClick}
              badgeText={s.sgEmptyBadge}
              lang={resolvedLang}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-3.5">
              {sponsoredPublishers.map((pub) => (
                <UnifiedPublisherCard
                  key={pub.id}
                  publisher={pub}
                  variant="supporter-portfolio"
                  isAr={resolvedLang === 'ar'}
                  lang={resolvedLang}
                  onSendGuidance={onSendGuidanceClick}
                  onCancelSponsorship={onCancelSponsorshipClick}
                  onOpenPublisher={() => onExploreClick()}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
});

SponsoredChannelsGrid.displayName = 'SponsoredChannelsGrid';
