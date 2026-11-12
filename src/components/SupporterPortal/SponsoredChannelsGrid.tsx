import React, { useState, useCallback } from 'react';
import { ChevronDown, Radio } from 'lucide-react';

import { Publisher, PlatformType } from '../../types';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';
import { UnifiedPublisherCard } from '../UnifiedPublisherCard';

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
    <div className="w-full bg-slate-900/90 border border-slate-800/80 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl transition-all duration-300">
      {/* Accordion Header */}
      <div
        onClick={toggleAccordion}
        className="p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 cursor-pointer hover:bg-slate-850/60 transition group select-none min-h-[52px] w-full"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-inner group-hover:scale-105 transition">
            <Radio className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-black text-white flex items-center gap-2 flex-wrap">
              <span>
                {isAr
                  ? 'القنوات الميدانية المكفولة (قمرة المتابعة والرادار)'
                  : 'Active Sponsored Channels'}
              </span>
              <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono px-2 py-0.5 rounded-full font-bold">
                {sponsoredPublishers.length}
              </span>
            </h3>
            <p className="text-[11px] text-slate-400 font-medium mt-0.5">
              {isAr
                ? 'إدارة كفالاتك المباشرة، ومتابعة النشاط ونقاء المحتوى الميداني'
                : 'Monitor active channel sponsorships, publishing cadence, and integrity metrics'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={toggleAccordion}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-amber-400 hover:border-amber-500/40 transition text-xs font-bold min-h-[40px] cursor-pointer touch-manipulation active:scale-95"
            title={isOpen ? (isAr ? 'طي القائمة' : 'Collapse') : (isAr ? 'عرض القنوات' : 'View Channels')}
          >
            <span>{isOpen ? (isAr ? 'طَي الكروت' : 'Collapse') : (isAr ? 'عرض الكروت' : 'View Channels')}</span>
            <ChevronDown className={`w-4 h-4 text-amber-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-3 sm:p-4 md:p-5 animate-fade-in border-t border-slate-800/60 bg-slate-900/40">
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
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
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
    </div>
  );
});

SponsoredChannelsGrid.displayName = 'SponsoredChannelsGrid';
