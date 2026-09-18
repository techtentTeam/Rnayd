import React from 'react';
import { Check, CheckCircle2, ExternalLink, HeartHandshake, MapPin, Plus, ShieldCheck, Target, TrendingUp, User, Users, Zap } from 'lucide-react';
import { Publisher, Language, PublisherCardProps } from '../../types';
import { translations, getCategoryLabel, getLifecycleLabel } from '../../lib/i18n';
import { TrustBadge } from '../TrustBadge';
import { getCrisisNatureDefinition, getContinentIcon, getVolunteerDomainDefinition, getIndividualDomainDefinition, getCategoryStyle } from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { unCrisisIntelligenceService } from '../../services/unCrisisIntelligenceService';


/**
 * Unified Card Props for Marketplace Sector
 * [الأمر السيادي رقم 1.1] [CMD-2026-0915-UNIFIED-CARD-CONTRACT-001]
 */
export type PublisherOpportunityCardProps = PublisherCardProps;

export const PublisherOpportunityCard: React.FC<PublisherOpportunityCardProps> = React.memo(({
  publisher: rawPublisher,
  pub,
  lang = 'ar',
  isAiUnRankingEnabled = false,
  isSupported = false,
  isFocused = false,
  rankIndex,
  onOpenPublisher,
  onOpen,
  onSupportChannel,
}) => {
  const publisher = (rawPublisher || pub) as Publisher;
  if (!publisher) return null;

  const t = translations[lang];

  const crisisDef = React.useMemo(() => getCrisisNatureDefinition(publisher.crisisNature), [publisher.crisisNature]);
  const continentIcon = React.useMemo(() => (publisher.continent ? getContinentIcon(publisher.continent) : '🌍'), [publisher.continent]);
  const urgencyBoost = (publisher as any).aiUrgencyMultiplier || 1.0;
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  const volunteerDef = React.useMemo(() => (publisher.volunteerDomain ? getVolunteerDomainDefinition(publisher.volunteerDomain) : null), [publisher.volunteerDomain]);
  const individualContentDef = React.useMemo(() => (publisher.contentDomain ? getIndividualDomainDefinition(publisher.contentDomain) : null), [publisher.contentDomain]);
  const categoryStyle = React.useMemo(() => getCategoryStyle(publisher.category), [publisher.category]);

  const rankBadge = React.useMemo(() => {
    if (!rankIndex) return null;
    if (rankIndex === 1) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/25 text-amber-300 border border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)] flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الأول في الترتيب اللحظي' : 'Rank #1 in live dynamic ranking'}
        >
          <span>🏆</span>
          <span>#1</span>
        </span>
      );
    }
    if (rankIndex === 2) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-300/20 text-slate-200 border border-slate-400/40 shadow-sm flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الثاني في الترتيب اللحظي' : 'Rank #2 in live dynamic ranking'}
        >
          <span>🥈</span>
          <span>#2</span>
        </span>
      );
    }
    if (rankIndex === 3) {
      return (
        <span
          className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-orange-600/20 text-orange-300 border border-orange-500/40 shadow-sm flex items-center gap-1 shrink-0"
          title={lang === 'ar' ? 'المركز الثالث في الترتيب اللحظي' : 'Rank #3 in live dynamic ranking'}
        >
          <span>🥉</span>
          <span>#3</span>
        </span>
      );
    }
    return (
      <span
        className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-800/80 text-slate-400 border border-slate-700/60 shrink-0"
        title={lang === 'ar' ? `الترتيب #${rankIndex}` : `Rank #${rankIndex}`}
      >
        #{rankIndex}
      </span>
    );
  }, [rankIndex, lang]);

  const matchedAlert = React.useMemo(() => {
    return unCrisisIntelligenceService.getMatchedAlertForPublisher(publisher);
  }, [publisher]);

  const handleOpen = React.useCallback(() => {
    if (onOpenPublisher) {
      onOpenPublisher(publisher);
    } else if (onOpen) {
      onOpen(publisher);
    }
  }, [onOpenPublisher, onOpen, publisher]);

  const handleSupport = React.useCallback(() => {
    onSupportChannel?.(publisher.id);
  }, [onSupportChannel, publisher.id]);

  return (
    <div
      id={`publisher-opportunity-card-${publisher.id}`}
      className={`h-full bg-slate-900 border ${
        isFocused
          ? 'border-emerald-400 ring-2 ring-emerald-400/80 shadow-[0_0_30px_rgba(16,185,129,0.35)]'
          : isCollective
          ? 'border-amber-500/40 hover:border-amber-400/70 shadow-[0_0_20px_rgba(245,158,11,0.08)]'
          : 'border-slate-800 hover:border-slate-700 shadow-lg'
      } rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-4 hover:shadow-2xl transition duration-300 group relative overflow-hidden`}
    >
      {/* Top Accent Line based on verification level or collective nature */}
      <div
        className={`absolute top-0 right-0 left-0 h-1 ${
          isFocused
            ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-500 animate-pulse'
            : isCollective
            ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-emerald-400'
            : publisher.verificationLevel === 'PLATINUM'
            ? 'bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-400'
            : publisher.verificationLevel === 'GOLD'
            ? 'bg-gradient-to-r from-amber-400 to-emerald-500'
            : 'bg-slate-700'
        }`}
      ></div>

      <div className="flex-1 flex flex-col space-y-3">
        {/* Focused Artery Indicator Banner */}
        {isFocused && (
          <div className="flex items-center justify-between bg-emerald-950/90 border border-emerald-500/60 text-emerald-200 text-xs px-3 py-1.5 rounded-xl font-bold animate-pulse">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              {lang === 'ar' ? 'تم الوصول عبر الرابط المباشر من الشاشة الرئيسية' : 'Direct Spotlight from Home Screen'}
            </span>
            <span className="text-[10px] text-emerald-400 font-mono bg-emerald-900/80 px-2 py-0.5 rounded-md border border-emerald-600/40">
              #FOCUS
            </span>
          </div>
        )}

        {/* Entity Type Pillar Banner Tag + Rank Badge (WCAG AA Contrast Optimized) */}
        <div className="flex flex-wrap items-center justify-between gap-1.5 pt-0.5 border-b border-slate-800/60 pb-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {rankBadge}
            {isCollective ? (
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-amber-200 bg-amber-950/80 border border-amber-500/50 px-2.5 py-0.5 rounded-full shadow-sm truncate">
                <HeartHandshake className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="truncate">
                  {lang === 'ar'
                    ? 'مبادرة تطوعية جماعية'
                    : 'Collective Initiative'}
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200 bg-cyan-950/80 border border-cyan-500/40 px-2.5 py-0.5 rounded-full truncate">
                <User className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                <span className="truncate">
                  {lang === 'ar'
                    ? 'صانع محتوى مستقل'
                    : 'Independent Creator'}
                </span>
              </span>
            )}
          </div>

          {/* Primary Media Platform Pill with Distinct Neutral Border Contrast */}
          <span
            className={`flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-lg border shrink-0 transition ${
              !isCollective
                ? 'bg-slate-950 text-slate-200 border-slate-700/90 shadow-sm font-semibold'
                : 'bg-slate-950 text-slate-200 border-slate-800'
            }`}
          >
            {getPlatformIcon(publisher.platform)}
            <span>{publisher.platform}</span>
            {!isCollective && (
              <span className="text-[9px] bg-cyan-500/20 text-cyan-200 px-1 py-0.2 rounded font-normal border border-cyan-500/30">
                {lang === 'ar' ? 'المنصة الرئيسية' : 'Primary'}
              </span>
            )}
          </span>
        </div>

        {/* Contextual UN Crisis Highlight Badge */}
        {matchedAlert && (
          <div
            id={`un-context-badge-${publisher.id}`}
            className="bg-gradient-to-r from-blue-950/90 via-slate-900 to-indigo-950/80 border border-blue-500/40 rounded-xl p-2.5 flex items-start gap-2.5 shadow-sm relative overflow-hidden"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-500/20 border border-blue-400/40 flex items-center justify-center text-sm shrink-0 mt-0.5 shadow-inner">
              {matchedAlert.agencyIcon || '🇺🇳'}
            </div>
            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                <span className="text-[11px] font-extrabold text-blue-300 flex items-center gap-1">
                  <span>{lang === 'ar' ? 'تغطية بؤرة طوارئ أممية معتمدة' : 'Certified UN Crisis Coverage'}</span>
                  <span className="text-slate-400 text-[10px] font-normal">
                    ({lang === 'ar' ? matchedAlert.agencyNameAr.split('(')[0].trim() : matchedAlert.agencyNameEn.split('(')[0].trim()})
                  </span>
                </span>
                <span className="text-[10px] font-bold text-amber-300 bg-amber-500/20 px-1.5 py-0.5 rounded-md border border-amber-500/40 flex items-center gap-0.5">
                  <Zap className="w-2.5 h-2.5 text-amber-400" />
                  <span>+{Math.round(((matchedAlert.aiUrgencyWeightBoost || 1.4) - 1) * 100)}%</span>
                </span>
              </div>
              <p className="text-[10.5px] text-slate-300 leading-snug line-clamp-1 font-medium">
                {lang === 'ar' ? matchedAlert.headlineAr : matchedAlert.headlineEn}
              </p>
            </div>
          </div>
        )}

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
          {publisher.platform && (
            <span className="bg-slate-900/90 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700 font-medium flex items-center gap-1">
              {getPlatformIcon(publisher.platform, 'w-3 h-3')}
              <span>{publisher.platform}</span>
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
            <div className="flex items-center gap-2 flex-wrap">
              {publisher.teamMembersCount && (
                <span className="text-amber-300 flex items-center gap-1.5 font-bold bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20" title={lang === 'ar' ? 'فريق العمل الميداني' : 'Field Team Members'}>
                  <Users className="w-3.5 h-3.5 text-amber-400" />
                  <span>{publisher.teamMembersCount}</span>
                  <span className="text-[10px] text-amber-400/70 font-normal">{lang === 'ar' ? 'متطوع' : 'Volunteers'}</span>
                </span>
              )}
              {publisher.targetBeneficiariesCount && (
                <span className="text-emerald-300 flex items-center gap-1.5 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20" title={lang === 'ar' ? 'المستفيدون المستهدفون' : 'Target Beneficiaries'}>
                  <Target className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{publisher.targetBeneficiariesCount}</span>
                  <span className="text-[10px] text-emerald-400/70 font-normal">{lang === 'ar' ? 'مستفيد' : 'Beneficiaries'}</span>
                </span>
              )}
              {publisher.operationsScopeCountries && publisher.operationsScopeCountries.length > 0 && (
                <span className="text-slate-300 flex items-center gap-1 text-[10px] bg-slate-950 px-2 py-0.5 rounded-lg border border-slate-800" title={lang === 'ar' ? 'نطاق العمليات الميدانية' : 'Field Operations Scope'}>
                  <span>📍</span>
                  <span>{publisher.operationsScopeCountries.join('، ')}</span>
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
          <span className={`${categoryStyle.badgeBg} ${categoryStyle.badgeText} ${categoryStyle.badgeBorder} px-2 py-0.5 rounded border flex items-center gap-1 font-medium`}>
            <span>{categoryStyle.icon}</span>
            <span>{getCategoryLabel(publisher.category, lang)}</span>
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

        {/* Description - Equal Height Grid Alignment with line-clamp-2 */}
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">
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
              type="button"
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

        {/* Action Buttons (Strict min-h-[44px] Touch Target & Grid Alignment) */}
        <div className="flex gap-2 items-stretch">
          <button
            type="button"
            onClick={handleOpen}
            className={`flex-1 min-h-[44px] px-3 flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition cursor-pointer active:scale-[0.98] ${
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
            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleSupport}
            aria-label={
              isSupported
                ? lang === 'ar'
                  ? `إلغاء إضافة قناة ${publisher.name} من حسابك`
                  : `Remove channel ${publisher.name} from your account`
                : lang === 'ar'
                ? `إضافة قناة ${publisher.name} إلى حسابك في بوابة الداعم الإنساني`
                : `Add channel ${publisher.name} to your supporter account`
            }
            className={`min-h-[44px] px-3 flex-[0.42] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-md cursor-pointer active:scale-[0.98] ${
              isSupported
                ? 'bg-emerald-950/80 hover:bg-rose-950/80 hover:border-rose-500/50 hover:text-rose-300 text-emerald-300 border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30 group-hover:shadow-emerald-950/20'
            }`}
            title={
              isSupported
                ? lang === 'ar'
                  ? 'مُضافة لحسابك في بوابة الداعم (انقر للإلغاء)'
                  : 'In your supporter account (Click to remove)'
                : lang === 'ar'
                ? 'إضافة القناة إلى حسابك في بوابة الداعم الإنساني'
                : 'Add to your supporter account'
            }
          >
            {isSupported ? (
              <>
                <Check className="w-4 h-4 shrink-0 text-emerald-300" />
                <span className="inline">
                  {lang === 'ar' ? 'في حسابك' : 'In Account'}
                </span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 shrink-0" />
                <span className="inline">
                  {lang === 'ar' ? 'دعم القناة' : 'Support'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

PublisherOpportunityCard.displayName = 'PublisherOpportunityCard';
