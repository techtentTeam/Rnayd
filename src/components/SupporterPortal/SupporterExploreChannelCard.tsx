import React from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  ExternalLink,
  MapPin,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XIcon,
} from 'lucide-react';
import { Publisher, Language, isGodfatherSponsorship } from '../../types';
import { TrustBadge } from '../TrustBadge';
import { getCrisisNatureDefinition, getVolunteerDomainDefinition, getIndividualDomainDefinition } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { OpportunityLifecycleBanner } from '../marketplace/opportunity/OpportunityLifecycleBanner';

export interface SupporterExploreChannelCardProps {
  publisher: Publisher;
  isAr: boolean;
  lang: Language;
  isAdopted: boolean;
  onToggleSponsorship: (publisherId: string) => void;
  onSelectOutboundPublisher: (publisher: Publisher) => void;
  onReportPublisher: (publisher: Publisher) => void;
}

export const SupporterExploreChannelCard: React.FC<SupporterExploreChannelCardProps> = React.memo(({
  publisher,
  isAr,
  lang,
  isAdopted,
  onToggleSponsorship,
  onSelectOutboundPublisher,
  onReportPublisher,
}) => {
  const isGodfather = React.useMemo(() => isGodfatherSponsorship(publisher), [publisher]);

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(publisher.crisisNature), [publisher.crisisNature]);
  const volunteerDef = React.useMemo(() => (
    publisher.volunteerDomain ? getVolunteerDomainDefinition(publisher.volunteerDomain) : null
  ), [publisher.volunteerDomain]);
  const contentDef = React.useMemo(() => (
    publisher.contentDomain ? getIndividualDomainDefinition(publisher.contentDomain) : null
  ), [publisher.contentDomain]);

  const handleToggle = React.useCallback(() => {
    onToggleSponsorship(publisher.id);
  }, [onToggleSponsorship, publisher.id]);

  const handleSelectOutbound = React.useCallback(() => {
    onSelectOutboundPublisher(publisher);
  }, [onSelectOutboundPublisher, publisher]);

  const handleReport = React.useCallback(() => {
    onReportPublisher(publisher);
  }, [onReportPublisher, publisher]);

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm border border-slate-800/80 hover:border-emerald-500/50 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-3.5 shadow-xl hover:shadow-2xl transition-all duration-300 group relative overflow-hidden">
      {/* Subtle Emerald & Gold Gradient Background Accent */}
      <div className="absolute top-0 right-0 w-36 h-36 bg-gradient-to-br from-emerald-500/10 via-amber-500/5 to-transparent rounded-full blur-2xl pointer-events-none group-hover:from-emerald-500/20 group-hover:via-amber-500/15 transition-all duration-500"></div>

      <div className="space-y-3 relative z-10">
        {/* Top Status Badges */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/60 text-[11px] font-bold">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 backdrop-blur-sm">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{isAr ? 'موثق بمحرك العدالة' : 'Verified Channel'}</span>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30 backdrop-blur-sm">
            <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{publisher.fairScore ? `${publisher.fairScore} ${isAr ? 'نقطة عدالة' : 'Fair Score'}` : (isAr ? 'وسام الدعم' : 'Award Tier')}</span>
          </div>
        </div>

        <div className="flex items-start justify-between gap-3 pt-1">
          <div className="flex items-center gap-3">
            <img
              src={publisher.avatar}
              alt={publisher.name}
              className="w-11 h-11 rounded-xl object-cover border border-emerald-500/30 shadow-md group-hover:scale-105 transition shrink-0"
            />
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5 flex-wrap">
                <span>{publisher.name}</span>
                <TrustBadge
                  score={publisher.fairScore || 50}
                  lang={lang}
                  size="sm"
                  hasPendingReports={publisher.reportsCount > 0}
                  openReportsCount={publisher.reportsCount}
                />
              </h3>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>{publisher.location}</span>
                <span className="text-slate-600">•</span>
                <span className="text-slate-400 font-mono text-[10px] flex items-center gap-1">
                  {getPlatformIcon(publisher.platform, 'w-3 h-3')}
                  <span>{publisher.platform}</span>
                </span>
              </p>
            </div>
          </div>

          <button
            onClick={handleReport}
            className="text-slate-500 hover:text-rose-400 p-2 rounded-lg bg-slate-950 border border-slate-800 transition min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
            title={isAr ? 'تقديم بلاغ عن القناة' : 'Report channel'}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Crisis and Domain Badges Row */}
        {(crisisDef || volunteerDef || contentDef || publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE') && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10px] pt-1">
            {crisisDef && (
              <span className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}>
                {isAr ? crisisDef.nameAr : crisisDef.nameEn}
              </span>
            )}
            {volunteerDef && (
              <span className="bg-amber-950/70 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/40 font-bold flex items-center gap-1">
                <span>{volunteerDef.icon}</span>
                <span>{isAr ? volunteerDef.nameAr : volunteerDef.nameEn}</span>
              </span>
            )}
            {contentDef && (
              <span className="bg-sky-950/70 text-sky-300 px-2 py-0.5 rounded-md border border-sky-500/40 font-bold flex items-center gap-1">
                <span>{contentDef.icon}</span>
                <span>{isAr ? contentDef.nameAr : contentDef.nameEn}</span>
              </span>
            )}
            {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
              <span className="bg-amber-500/25 text-amber-300 font-extrabold px-1.5 py-0.5 rounded-md border border-amber-500/50">
                🌾 {isAr ? 'أولوية IPC-5' : 'IPC-5 Top Priority'}
              </span>
            )}
          </div>
        )}

        {isAdopted && (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[11px] font-bold">
            <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{isAr ? 'قناة متبناة ومكفولة حالياً' : 'Currently Sponsored Channel'}</span>
          </div>
        )}

        {/* Unified SSOT Sponsorship Tier Badge */}
        <div className="flex items-center justify-between text-[11px] pt-0.5">
          <span className="text-slate-400">{isAr ? 'نوعية الكفالة والتبني:' : 'Sponsorship Type:'}</span>
          {isGodfather ? (
            <span className="bg-amber-500/15 text-amber-300 px-2.5 py-0.5 rounded-lg border border-amber-500/30 font-bold flex items-center gap-1">
              <Crown className="w-3 h-3 text-amber-400 shrink-0" />
              <span>{isAr ? 'عرّاب (كفالة شاملة)' : 'Godfather'}</span>
            </span>
          ) : (
            <span className="bg-purple-500/15 text-purple-300 px-2.5 py-0.5 rounded-lg border border-purple-500/30 font-bold flex items-center gap-1">
              <MessageSquare className="w-3 h-3 text-purple-400 shrink-0" />
              <span>{isAr ? 'توجيه وإسناد معنوي' : 'Guidance'}</span>
            </span>
          )}
        </div>

        {/* Adaptive Lifecycle Banner: Audit / Active Equity / Dalal Threshold / Raeda Success */}
        <OpportunityLifecycleBanner publisher={publisher} lang={lang} />

        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
          {publisher.description}
        </p>

        {/* Adoption Goal Callout */}
        {publisher.adoptionGoalText && (
          <div className="rounded-xl p-2 bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-200/90 leading-snug">
            <span className="font-bold text-amber-300 block mb-0.5">
              {isAr ? 'هدف التبني والتمكين:' : 'Adoption Goal:'}
            </span>
            <span className="line-clamp-2">{publisher.adoptionGoalText}</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 pt-2.5 border-t border-slate-800/80">
        <button
          onClick={handleToggle}
          className={`adopt-channel-button flex-1 text-xs font-bold py-2 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            isAdopted
              ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40'
              : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-md'
          }`}
        >
          {isAdopted ? (
            <>
              <XIcon className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'إلغاء تبني القناة' : 'Cancel Adoption'}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'تبني الكفالة غير المالية' : 'Adopt Channel'}</span>
            </>
          )}
        </button>

        <button
          onClick={handleSelectOutbound}
          className="bg-slate-950 hover:bg-slate-800 text-slate-300 text-xs font-bold p-2.5 rounded-xl border border-slate-800 transition cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
          title={isAr ? 'زيارة رابط القناة' : 'Visit link'}
        >
          <ExternalLink className="w-4 h-4 text-emerald-400" />
        </button>
      </div>
    </div>
  );
});

SupporterExploreChannelCard.displayName = 'SupporterExploreChannelCard';
