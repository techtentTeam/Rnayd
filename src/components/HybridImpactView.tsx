import React, { useMemo } from 'react';
import { ArrowRight, Award, Check, ExternalLink, Heart, LineChart, Plus, Sparkles, Users } from 'lucide-react';
import { Publisher, SupporterAction, Language } from '../types';
import { useImpactAnalytics } from '../hooks/useImpactAnalytics';
import { motion } from 'framer-motion';
import { HelpTooltip } from './common/HelpTooltip';
import { sanitizeAndVerifyOutboundUrl } from '../lib/outboundSecurity';
import { normalizeChannelId } from '../lib/supporterStorageSync';
import { isRTL, translations } from '../lib/i18n';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { computeSectorImpactPulse } from '../lib/analyticsMetrics';

interface HybridImpactViewProps {
  publishers: Publisher[];
  supporterActions: SupporterAction[];
  lang: Language;
  setCurrentTab: (tab: string) => void;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const HybridImpactView: React.FC<HybridImpactViewProps> = ({
  publishers,
  supporterActions,
  lang,
  setCurrentTab,
  onOpenPublisherLink,
  supportedChannelIds = [],
  onToggleSupport,
}) => {
  const rtl = isRTL(lang);
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const supportedSet = useMemo(
    () => new Set(supportedChannelIds.map((id) => normalizeChannelId(id))),
    [supportedChannelIds]
  );

  const { analytics } = useImpactAnalytics(supporterActions);

  const interactedPublisherIds = useMemo(() => {
    const ids = new Set<string>();
    supporterActions.forEach((a) => ids.add(a.publisherId));
    return ids;
  }, [supporterActions]);

  const userPublishers = useMemo(() => {
    return publishers.filter((p) => interactedPublisherIds.has(p.id));
  }, [publishers, interactedPublisherIds]);

  const dominantCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    userPublishers.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || 'GENERAL';
  }, [userPublishers]);

  if (userPublishers.length === 0) {
    return (
      <div dir={rtl ? 'rtl' : 'ltr'} className="w-full min-w-0 p-1 sm:p-2 space-y-4 animate-fade-in pb-4">
        <div className="relative text-center space-y-4 py-12 sm:py-16 px-4 bg-white dark:bg-transparent rounded-2xl sm:rounded-3xl border border-stone-200 dark:border-transparent shadow-sm dark:shadow-none">
          <div className="absolute top-4 end-4">
            <HelpTooltip id="cqm-impact-empty-btn" helpKey="impactEmpty" lang={lang} accent="emerald" />
          </div>
          <div className="w-16 h-16 mx-auto bg-emerald-50 dark:bg-slate-900 border border-emerald-200 dark:border-slate-800 rounded-full flex items-center justify-center text-emerald-600 dark:text-slate-500 shadow-xs">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">{c.hiEmptyTitle}</h2>
          <div className="pt-4">
            <button
              type="button"
              onClick={() => setCurrentTab('home')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-medium transition-all shadow-sm border border-[#7030A0] dark:border-[#8A44BE]/50 cursor-pointer"
            >
              <span>{c.hiExploreBtn}</span>
              <ArrowRight className={`w-4 h-4 ${rtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const {
    sectorPublishers,
    sectorTotalVisits,
    sectorVerifiedCount,
    sectorProgress,
    growthRatePct,
  } = computeSectorImpactPulse(
    publishers,
    supporterActions,
    dominantCategory,
    analytics.contributionRatio
  );

  const getCategoryName = (cat: string) => {
    if (cat === 'JASMINE') return c.hiCatJasmine;
    if (cat === 'DALAL') return c.hiCatDalal;
    if (cat === 'RAEDA') return c.hiCatRaeda;
    return c.hiCatGeneral;
  };

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="w-full min-w-0 p-0.5 sm:p-1.5 space-y-5 sm:space-y-6 animate-fade-in pb-4 text-start">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3 mb-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-700 dark:text-rose-400 text-[10px] font-bold font-mono tracking-wider">
            <Award className="w-3.5 h-3.5" />
            <span>{c.hiBadge}</span>
          </div>
          <HelpTooltip id="cqm-impact-header-btn" helpKey="impactHeader" lang={lang} accent="amber" />
        </div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 dark:text-white tracking-tight">{c.hiTitle}</h1>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Heart className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{c.hiDirectTitle}</span>
          </h2>
          <HelpTooltip id="cqm-impact-direct-btn" helpKey="impactDirect" lang={lang} accent="emerald" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {userPublishers.slice(0, 4).map((pub, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={pub.id}
              onClick={() => {
                if (onOpenPublisherLink) {
                  onOpenPublisherLink(pub);
                  return;
                }
                const validation = sanitizeAndVerifyOutboundUrl(pub.externalUrl, pub.platform);
                if (validation.isValid && validation.safeUrl) {
                  window.open(validation.safeUrl, '_blank', 'noopener,noreferrer');
                }
              }}
              className="zero-waste-card w-full min-w-0 overflow-hidden group cursor-pointer bg-white dark:bg-slate-900 hover:bg-[#FAF8F4] dark:hover:bg-slate-800/80 border border-stone-200 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500/30 rounded-2xl p-3.5 sm:p-4 transition-all shadow-sm"
            >
              <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {pub.name}
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <span className="truncate">{getCategoryName(pub.category)}</span>
                    <span className="w-1 h-1 rounded-full bg-stone-400 dark:bg-slate-700" />
                    <span className="text-emerald-700 dark:text-emerald-500/80 font-medium">{c.hiVisitedRecently}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onToggleSupport && (() => {
                    const isSupported = supportedSet.has(normalizeChannelId(pub.id));
                    return (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleSupport(pub.id);
                        }}
                        aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                        title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1 cursor-pointer ${
                          isSupported
                            ? 'bg-emerald-50 hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700 text-emerald-800 border-emerald-300 dark:bg-emerald-950/80 dark:hover:bg-rose-950/80 dark:hover:border-rose-500/50 dark:hover:text-rose-300 dark:text-emerald-300 dark:border-emerald-500/60'
                            : 'bg-white hover:bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-emerald-400 dark:border-emerald-500/30'
                        }`}
                      >
                        {isSupported ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-300" />
                            <span>{c.hiInAccount}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>{c.hiSupportBtn}</span>
                          </>
                        )}
                      </button>
                    );
                  })()}
                  <div className="w-8 h-8 rounded-full bg-[#FAF8F4] dark:bg-slate-950 flex items-center justify-center border border-stone-200 dark:border-slate-800 group-hover:bg-emerald-50 dark:group-hover:bg-emerald-500/10 group-hover:border-emerald-300 dark:group-hover:border-emerald-500/20 transition-colors">
                    <ExternalLink className="w-4 h-4 text-slate-500 dark:text-slate-400 group-hover:text-emerald-600 dark:group-hover:text-emerald-400" />
                  </div>
                </div>
              </div>

              <div className="bg-[#FAF8F4] dark:bg-slate-950/50 rounded-xl p-3 border border-stone-200 dark:border-slate-800/50">
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed flex items-start gap-2">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <span>{c.hiCardStory}</span>
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="space-y-4 pt-4 border-t border-stone-200 dark:border-slate-800/60">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-teal-600 dark:text-teal-400" />
              <span>{c.hiPulseTitle}</span>
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {formatI18nTemplate(c.hiPulseDescTpl, { category: getCategoryName(dominantCategory) })}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-end">
              <div className="text-2xl font-black text-slate-900 dark:text-white">{sectorProgress}%</div>
              <div className="text-[10px] text-teal-700 dark:text-teal-400 font-mono tracking-wide">
                {c.hiStabilityIndex}
              </div>
            </div>
            <HelpTooltip id="cqm-impact-pulse-btn" helpKey="impactPulse" lang={lang} accent="teal" />
          </div>
        </div>

        <div className="bg-gradient-to-br from-teal-50 via-white to-emerald-50/70 dark:from-slate-900 dark:to-slate-950 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-teal-200 dark:border-teal-500/10 shadow-md relative overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              <path d="M0,100 L0,80 Q25,60 50,70 T100,30 L100,100 Z" fill="url(#tealGrad)" />
              <path d="M0,80 Q25,60 50,70 T100,30" fill="none" stroke="#14b8a6" strokeWidth="2" />
              <defs>
                <linearGradient id="tealGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
            <div className="space-y-1">
              <div className="text-slate-600 dark:text-slate-400 text-xs">{c.hiActiveChannels}</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">{sectorPublishers.length}</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-600 dark:text-slate-400 text-xs">{c.hiVerifiedChannels}</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white">{sectorVerifiedCount}</div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-600 dark:text-slate-400 text-xs">{c.hiTotalVisits}</div>
              <div className="text-xl font-bold text-teal-700 dark:text-teal-400">
                {sectorTotalVisits >= 1000
                  ? `${(sectorTotalVisits / 1000).toFixed(1)}k+`
                  : sectorTotalVisits.toLocaleString()}
              </div>
            </div>
            <div className="space-y-1">
              <div className="text-slate-600 dark:text-slate-400 text-xs">{c.hiGrowthRate}</div>
              <div className="text-xl font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <span>+{growthRatePct}%</span>
                <LineChart className="w-4 h-4 opacity-70" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
