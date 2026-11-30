import React, { useState, useCallback } from 'react';
import { ChevronDown, Radio } from 'lucide-react';

import { Publisher, PlatformType } from '../../types';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';
import { UnifiedPublisherCard } from '../UnifiedPublisherCard';
import { HelpTooltip } from '../common/HelpTooltip';

interface SponsoredChannelsGridProps {
  sponsoredPublishers: Publisher[];
  isAr: boolean;
  onExploreClick: () => void;
  onSendGuidanceClick: (publisherId: string) => void;
  onCancelSponsorshipClick: (publisherId: string) => void;
  getPlatformIcon?: (platform: PlatformType) => React.ReactNode;
}

export const SponsoredChannelsGrid: React.FC<SponsoredChannelsGridProps> = React.memo(({
  sponsoredPublishers,
  isAr,
  onExploreClick,
  onSendGuidanceClick,
  onCancelSponsorshipClick,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const toggleAccordion = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  return (
    <section className="w-full bg-slate-900/90 border border-slate-800/80 rounded-xl sm:rounded-2xl overflow-hidden shadow-xl transition-all duration-300">
      {/* Accordion Header */}
      <div
        onClick={toggleAccordion}
        className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 cursor-pointer hover:bg-slate-800/40 transition group select-none min-h-[52px] w-full"
      >
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 group-hover:scale-105 transition">
            <Radio className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2 flex-wrap leading-tight">
              <span>
                {isAr
                  ? 'القنوات الميدانية المكفولة'
                  : 'Active Sponsored Channels'}
              </span>
              <span className="text-xs font-mono tabular-nums text-amber-300 font-bold">
                ({sponsoredPublishers.length})
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              {isAr
                ? 'قمرة المتابعة والرادار المباشر للقنوات المندرجة تحت كفالتك.'
                : 'Direct radar and monitoring deck for your adopted field channels.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center shrink-0" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            aria-expanded={isOpen}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-amber-400 hover:border-amber-500/40 transition text-xs font-bold min-h-[40px] whitespace-nowrap cursor-pointer touch-manipulation active:scale-95"
            title={isOpen ? (isAr ? 'طي القائمة' : 'Collapse') : (isAr ? 'عرض القنوات' : 'View Channels')}
          >
            <span>{isOpen ? (isAr ? 'طَي الكروت' : 'Collapse') : (isAr ? 'عرض الكروت' : 'View Channels')}</span>
            <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
          <HelpTooltip id="cqm-sup-sponsored-grid-btn" helpKey="supSponsoredGrid" accent="amber" />
        </div>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-3.5 sm:p-4 animate-fade-in border-t border-slate-800/60 bg-slate-900/40">
          {sponsoredPublishers.length === 0 ? (
            <AccordionEmptyState
              titleAr="لم تقم بتبني أي قناة ميدانية بعد"
              titleEn="No Field Channels Adopted Yet"
              descriptionAr="تصفح قائمة القنوات الميدانية المعتمدة وقم بتبني قناتين أو أكثر لتأكيد شارة التوثيق وتفعيل كافة مزايا جناح الكفيل السيادي."
              descriptionEn="Explore field channels and adopt 2 or more channels to unlock all sponsor suite privileges."
              icon={Radio}
              actionLabelAr="استكشاف وتبني قناة جديدة"
              actionLabelEn="Explore & Adopt Channel"
              onAction={onExploreClick}
              badgeTextAr="جاهز للتبني"
              badgeTextEn="Ready for Adoption"
              lang={isAr ? 'ar' : 'en'}
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-3.5">
              {sponsoredPublishers.map((pub) => (
                <UnifiedPublisherCard
                  key={pub.id}
                  publisher={pub}
                  variant="supporter-portfolio"
                  isAr={isAr}
                  lang={isAr ? 'ar' : 'en'}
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
