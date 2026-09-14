import React, { useState, useCallback } from 'react';
import { AlertTriangle, CheckCircle2, ChevronDown, Crown, History, MapPin, MessageSquare, Radio, ShieldCheck } from 'lucide-react';

import { Publisher, PlatformType, isGodfatherSponsorship } from '../../types';
import { AccordionEmptyState } from '../layout/AccordionEmptyState';

interface SponsoredChannelsGridProps {
  sponsoredPublishers: Publisher[];
  isAr: boolean;
  onExploreClick: () => void;
  onSendGuidanceClick: (publisherId: string) => void;
  onCancelSponsorshipClick: (publisherId: string) => void;
  getPlatformIcon: (platform: PlatformType) => React.ReactNode;
}

export const SponsoredChannelsGrid: React.FC<SponsoredChannelsGridProps> = React.memo(({
  sponsoredPublishers,
  isAr,
  onExploreClick,
  onSendGuidanceClick,
  onCancelSponsorshipClick,
  getPlatformIcon,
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
              {sponsoredPublishers.map((pub) => {
                const isGodfather = isGodfatherSponsorship(pub);
                return (
                  <div
                    key={pub.id}
                    className="bg-slate-950/80 hover:bg-slate-950 border border-slate-800/90 hover:border-amber-500/40 rounded-xl p-3.5 shadow-lg relative transition-all duration-200 flex flex-col justify-between gap-2.5"
                  >
                    {/* Top Row: Channel Identity & Status Badges */}
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={pub.avatar}
                          alt={pub.name}
                          className="w-10 h-10 rounded-lg object-cover border border-amber-400/30 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1 truncate">
                            <span className="truncate">{pub.name}</span>
                            <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          </h4>
                          <p className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                            <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span className="truncate">{pub.location}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {isGodfather ? (
                          <span className="bg-amber-500/15 text-amber-300 text-[10px] px-2 py-0.5 rounded border border-amber-500/30 font-bold flex items-center gap-1">
                            <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                            <span>{isAr ? 'عرّاب' : 'Godfather'}</span>
                          </span>
                        ) : (
                          <span className="bg-purple-500/15 text-purple-300 text-[10px] px-2 py-0.5 rounded border border-purple-500/30 font-bold flex items-center gap-1">
                            <MessageSquare className="w-3 h-3 text-purple-400 shrink-0" />
                            <span>{isAr ? 'توجيه' : 'Guidance'}</span>
                          </span>
                        )}
                        <span className="flex items-center gap-1 bg-slate-900 text-slate-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-slate-800">
                          {getPlatformIcon(pub.platform)}
                          <span>{pub.platform}</span>
                        </span>
                      </div>
                    </div>

                    {/* Middle Row: Integrity & Activity Status in 1 line */}
                    <div className="flex items-center justify-between text-[10px] pt-2 border-t border-slate-900/80">
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">{isAr ? 'النقاء:' : 'Integrity:'}</span>
                        {pub.reportsCount > 0 ? (
                          <span className="text-rose-400 font-bold flex items-center gap-0.5">
                            <AlertTriangle className="w-3 h-3" />
                            <span>{isAr ? 'بلاغ قيد الفحص' : 'Flagged'}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>{isAr ? '100% نقي' : 'Clean'}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-500">{isAr ? 'النشر:' : 'Activity:'}</span>
                        {pub.status === 'DORMANT_CHANNEL' ? (
                          <span className="text-amber-400 font-bold flex items-center gap-0.5">
                            <History className="w-3 h-3" />
                            <span>{isAr ? 'خاملة' : 'Dormant'}</span>
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-bold">
                            {isAr ? 'نشطة' : 'Active'}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Bottom Row: Executive Direct Action */}
                    <div className="flex items-center gap-2 pt-1.5">
                      <button
                        onClick={() => onSendGuidanceClick(pub.id)}
                        className="flex-1 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold py-2 px-3 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[38px] active:scale-98"
                      >
                        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                        <span>{isAr ? 'إرسال توجيه ودعم' : 'Send Guidance'}</span>
                      </button>

                      <button
                        onClick={() => onCancelSponsorshipClick(pub.id)}
                        className="bg-slate-900/90 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 text-xs font-medium px-3 py-2 rounded-lg border border-slate-800 hover:border-rose-800/40 transition cursor-pointer min-h-[38px]"
                        title={isAr ? 'إلغاء تبني هذه القناة' : 'Cancel Sponsorship'}
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

SponsoredChannelsGrid.displayName = 'SponsoredChannelsGrid';
