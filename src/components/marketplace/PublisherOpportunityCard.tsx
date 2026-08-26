import React from 'react';
import {
  Publisher,
  Language,
  PlatformType,
} from '../../types';
import { translations, getCategoryLabel, getLifecycleLabel } from '../../lib/i18n';
import { TrustBadge } from '../TrustBadge';
import {
  getCrisisNatureDefinition,
  getContinentIcon,
  getVolunteerDomainDefinition,
  getIndividualDomainDefinition,
} from '../../lib/geoData';
import {
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Zap,
  Users,
  Target,
  HeartHandshake,
  User,
  TrendingUp,
  ExternalLink,
  Plus,
  Youtube,
  Send,
  X as XIcon,
  Facebook,
  Instagram,
  Video,
  Globe,
} from 'lucide-react';

interface PublisherOpportunityCardProps {
  publisher: Publisher;
  lang: Language;
  isAiUnRankingEnabled: boolean;
  isContentSupporter: boolean;
  onOpenPublisher: (publisher: Publisher) => void;
  onSupportChannel: (id: string) => void;
}

export const PublisherOpportunityCard: React.FC<PublisherOpportunityCardProps> = ({
  publisher,
  lang,
  isAiUnRankingEnabled,
  isContentSupporter,
  onOpenPublisher,
  onSupportChannel,
}) => {
  const t = translations[lang];

  const crisisDef = getCrisisNatureDefinition(publisher.crisisNature);
  const continentIcon = publisher.continent ? getContinentIcon(publisher.continent) : '🌍';
  const urgencyBoost = (publisher as any).aiUrgencyMultiplier || 1.0;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  const volunteerDef = publisher.volunteerDomain
    ? getVolunteerDomainDefinition(publisher.volunteerDomain)
    : null;
  const individualContentDef = publisher.contentDomain
    ? getIndividualDomainDefinition(publisher.contentDomain)
    : null;

  const getPlatformIcon = (platform: PlatformType) => {
    switch (platform) {
      case 'YouTube':
        return <Youtube className="w-4 h-4 text-red-500" />;
      case 'Telegram':
        return <Send className="w-4 h-4 text-sky-400" />;
      case 'X':
        return <XIcon className="w-4 h-4 text-slate-200" />;
      case 'Facebook':
        return <Facebook className="w-4 h-4 text-blue-500" />;
      case 'Instagram':
        return <Instagram className="w-4 h-4 text-pink-500" />;
      case 'TikTok':
        return <Video className="w-4 h-4 text-teal-400" />;
      default:
        return <Globe className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div
      className={`bg-slate-900 border ${
        isCollective
          ? 'border-amber-500/30 hover:border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.06)]'
          : 'border-slate-800 hover:border-slate-700 shadow-lg'
      } rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:shadow-2xl transition group relative overflow-hidden`}
    >
      {/* Top Accent Line based on verification level or collective nature */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isCollective
            ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400'
            : publisher.verificationLevel === 'PLATINUM'
            ? 'bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400'
            : publisher.verificationLevel === 'GOLD'
            ? 'bg-gradient-to-r from-amber-400 to-emerald-500'
            : 'bg-slate-700'
        }`}
      ></div>

      <div className="space-y-3">
        {/* Entity Type Pillar Banner Tag */}
        <div className="flex items-center justify-between gap-2 pt-1 border-b border-slate-800/60 pb-2">
          {isCollective ? (
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/40 px-2.5 py-0.5 rounded-full shadow-sm">
              <HeartHandshake className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'مبادرة تطوعية جماعية (غير ربحية)'
                  : 'Collective Volunteer Initiative (Non-Profit)'}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2.5 py-0.5 rounded-full">
              <User className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>
                {lang === 'ar'
                  ? 'صانع محتوى وفرد مستقل (دعم المشاهدات)'
                  : 'Independent Creator (Content Support)'}
              </span>
            </span>
          )}

          {/* Primary Media Platform Pill */}
          <span
            className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-lg border shrink-0 transition ${
              !isCollective
                ? 'bg-sky-950/80 text-sky-300 border-sky-500/40 shadow-[0_0_10px_rgba(14,165,233,0.12)] font-bold'
                : 'bg-slate-950 text-slate-300 border-slate-800'
            }`}
          >
            {getPlatformIcon(publisher.platform)}
            <span>{publisher.platform}</span>
            {!isCollective && (
              <span className="text-[9px] bg-sky-500/20 text-sky-300 px-1 py-0.2 rounded font-normal border border-sky-500/30">
                {lang === 'ar' ? 'المنصة الرئيسية' : 'Primary'}
              </span>
            )}
          </span>
        </div>

        {/* Header row: Avatar + Name + Trust Badge */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={publisher.avatar}
              alt={publisher.name}
              className="w-12 h-12 rounded-xl object-cover border border-slate-700 shadow-md group-hover:scale-105 transition shrink-0"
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
                {publisher.verificationLevel === 'PLATINUM' && (
                  <span title="Platinum Verified">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                  </span>
                )}
                {publisher.verificationLevel === 'GOLD' && (
                  <span title="Gold Verified">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                <span>
                  {continentIcon} {publisher.location}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Geopolitical & Crisis Badges Row */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
          {crisisDef && (
            <span
              className={`px-2 py-0.5 rounded-md font-semibold border ${crisisDef.badgeBg} ${crisisDef.badgeText} ${crisisDef.badgeBorder}`}
            >
              {lang === 'ar' ? crisisDef.nameAr : crisisDef.nameEn}
            </span>
          )}
          {publisher.countryName && (
            <span className="bg-slate-800/90 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700 font-medium">
              📍 {publisher.countryName}
            </span>
          )}
          {volunteerDef && (
            <span className="bg-amber-950/70 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/40 font-bold flex items-center gap-1">
              <span>{volunteerDef.icon}</span>
              <span>{lang === 'ar' ? volunteerDef.nameAr : volunteerDef.nameEn}</span>
            </span>
          )}
          {!isCollective && individualContentDef && (
            <span className="bg-sky-950/70 text-sky-300 px-2 py-0.5 rounded-md border border-sky-500/40 font-bold flex items-center gap-1">
              <span>{individualContentDef.icon}</span>
              <span>{lang === 'ar' ? individualContentDef.nameAr : individualContentDef.nameEn}</span>
            </span>
          )}
          {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' && (
            <span className="bg-amber-500/25 text-amber-300 font-extrabold px-2 py-0.5 rounded-md border border-amber-500/50 shadow-[0_0_8px_rgba(245,158,11,0.25)] flex items-center gap-1">
              <span>🌾</span>
              <span>{lang === 'ar' ? 'أولوية قصوى IPC-5' : 'Top Priority IPC-5'}</span>
            </span>
          )}
          {isAiUnRankingEnabled && urgencyBoost > 1.05 && (
            <span className="bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-400" />
              <span>
                {lang === 'ar'
                  ? `طوارئ أممية: +${Math.round((urgencyBoost - 1) * 100)}%`
                  : `UN Boost: +${Math.round((urgencyBoost - 1) * 100)}%`}
              </span>
            </span>
          )}
        </div>

        {/* Collective Initiative Field Impact Metrics Bar */}
        {isCollective && (
          <div className="bg-gradient-to-r from-amber-950/40 via-slate-950/80 to-slate-950 border border-amber-500/30 rounded-xl p-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shadow-sm">
            <div className="flex items-center gap-3">
              {publisher.teamMembersCount && (
                <span className="text-amber-300 flex items-center gap-1.5 font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{publisher.teamMembersCount}</span>
                </span>
              )}
              {publisher.targetBeneficiariesCount && (
                <span className="text-emerald-300 flex items-center gap-1.5 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{publisher.targetBeneficiariesCount}</span>
                </span>
              )}
            </div>
            <span className="text-[10px] text-amber-400/90 font-medium flex items-center gap-1 bg-amber-950/60 px-2 py-0.5 rounded-md border border-amber-500/30">
              <span>🤝</span>
              <span>{lang === 'ar' ? 'جاهز للتبني الميداني' : 'Adoption Ready'}</span>
            </span>
          </div>
        )}

        {/* Badges: Category & Lifecycle Stage */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="bg-emerald-950/60 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800/50">
            {getCategoryLabel(publisher.category, lang)}
          </span>
          <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">
            {getLifecycleLabel(publisher.lifecycleStage, lang)}
          </span>
          {publisher.subscribersCount && (
            <span className="text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800/80">
              {publisher.subscribersCount}
            </span>
          )}
        </div>

        {/* Description */}
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
          {publisher.description}
        </p>

        {/* Adoption / Content Goal Callout Box */}
        {publisher.adoptionGoalText && (
          <div
            className={`rounded-xl p-2.5 text-[11px] border space-y-1.5 ${
              isCollective
                ? 'bg-amber-950/30 border-amber-500/30 text-amber-200/90'
                : 'bg-sky-950/30 border-sky-500/30 text-sky-200/90'
            }`}
          >
            <div className="flex items-center justify-between gap-1.5 font-bold flex-wrap">
              {isCollective ? (
                <>
                  <div className="flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-amber-300">
                      {lang === 'ar'
                        ? 'هدف التبني للمشاهير والداعمين:'
                        : 'Adoption Goal (Celebrities & Supporters):'}
                    </span>
                  </div>
                  {/* Collective Adoption Scope Tag */}
                  <span className="bg-amber-500/20 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-1">
                    <span>{publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE' ? '🌾' : '🤝'}</span>
                    <span>
                      {publisher.crisisNature === 'SIEGE_MANUFACTURED_FAMINE'
                        ? lang === 'ar'
                          ? 'استجابة مجاعة طارئة IPC-5'
                          : 'Emergency Famine Response'
                        : lang === 'ar'
                        ? 'تبني إغاثي ميداني'
                        : 'Field Relief Adoption'}
                    </span>
                  </span>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-sky-400" />
                    <span className="text-sky-300">
                      {lang === 'ar'
                        ? 'هدف تمكين المحتوى والتأهيل الرقمي:'
                        : 'Content Empowerment Goal:'}
                    </span>
                  </div>
                  {/* Creator Empowerment Type Tag */}
                  <span className="bg-sky-500/20 text-sky-300 text-[10px] font-bold px-2 py-0.5 rounded-md border border-sky-500/40 flex items-center gap-1">
                    <span>🎯</span>
                    <span>
                      {publisher.isNearMonetization
                        ? lang === 'ar'
                          ? 'تسريع شروط الربح'
                          : 'Monetization Speed'
                        : lang === 'ar'
                        ? 'دعم المشاهدات والوصول'
                        : 'Reach & Views Boost'}
                    </span>
                  </span>
                </>
              )}
            </div>
            <p className="leading-relaxed text-slate-300 text-[11px]">
              {publisher.adoptionGoalText}
            </p>
            {!isCollective && publisher.monetizationNeedsNote && (
              <div className="mt-1 pt-1.5 border-t border-sky-500/20 text-[10px] text-sky-300/90 font-medium flex items-center gap-1">
                <span>⚡ {lang === 'ar' ? 'الاحتياج الرقمي المتبقي:' : 'Remaining Need:'}</span>
                <span className="text-slate-200">{publisher.monetizationNeedsNote}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Metrics & Outbound Redirection Button */}
      <div className="space-y-3 pt-3 border-t border-slate-800/80">
        {/* Metrics Row */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/50">
          <div>
            <span className="text-slate-500 block text-[10px]">{t.totalOutboundVisits}</span>
            <span className="font-bold text-white text-xs">
              {publisher.totalVisitsFromPlatform.toLocaleString()}
            </span>
          </div>

          <div className="text-left">
            <span className="text-slate-500 block text-[10px]">{t.fairOpportunityScore}</span>
            <button
              className="flex items-center gap-1 group/score cursor-default"
              title={t.fairOpportunityScore}
            >
              <span className="font-extrabold text-emerald-400 text-xs">
                {publisher.fairScore}/100
              </span>
              <TrendingUp className="w-3 h-3 text-emerald-400" />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onOpenPublisher(publisher)}
            className={`flex-1 flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition ${
              isCollective
                ? 'bg-gradient-to-r from-amber-600 via-emerald-600 to-teal-600 hover:from-amber-500 hover:to-teal-500 group-hover:shadow-amber-950/50'
                : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 group-hover:shadow-emerald-950/50'
            }`}
          >
            <span>
              {isCollective
                ? lang === 'ar'
                  ? 'تبني المبادرة والتواصل الميداني'
                  : 'Adopt Initiative & Connect'
                : t.openChannelLink}
            </span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {isContentSupporter && (
            <button
              onClick={() => onSupportChannel(publisher.id)}
              className="flex-[0.4] flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-bold py-2.5 rounded-xl border border-emerald-500/30 transition shadow-md group-hover:shadow-emerald-950/20"
              title={lang === 'ar' ? 'إضافة إلى مسار الدعم' : 'Add to support track'}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{lang === 'ar' ? 'دعم' : 'Support'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
