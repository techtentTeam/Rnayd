import React from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Plus,
  ShieldCheck,
  Sparkles,
  User,
  Users,
  Zap,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { FocusModePreferences, Language, Publisher } from '../../types';
import { getCategoryLabel, isRTL, translations } from '../../lib/i18n';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';
import { getPlatformIcon } from '../../lib/platformIcons';
import { normalizeChannelId } from '../../lib/supporterStorageSync';

interface FocusedModeViewsProps {
  lang: Language;
  focusedPublishers: Publisher[];
  currentPublisher: Publisher | null;
  currentIndex: number;
  prefs: FocusModePreferences;
  supportedSet: Set<string>;
  onToggleSupport?: (publisherId: string) => void;
  onSelectOutbound: (publisher: Publisher) => void;
  onPrev: () => void;
  onNext: () => void;
  onRandom: () => void;
  onResetToAll?: () => void;
}

export const FocusedModeViews: React.FC<FocusedModeViewsProps> = React.memo(({
  lang,
  focusedPublishers,
  currentPublisher,
  currentIndex,
  prefs,
  supportedSet,
  onToggleSupport,
  onSelectOutbound,
  onPrev,
  onNext,
  onRandom,
  onResetToAll,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);

  if (focusedPublishers.length === 0) {
    return (
      <div className="my-auto max-w-md mx-auto text-center p-8 bg-white dark:bg-slate-900/60 rounded-2xl border border-stone-200 dark:border-slate-800 shadow-lg dark:shadow-none">
        <Zap className="w-12 h-12 text-amber-500 dark:text-slate-600 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{t.noChannelsMatchFocus}</h3>
        <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">{t.focusedModeSubtitle}</p>
        {onResetToAll && (
          <button
            type="button"
            onClick={onResetToAll}
            className="bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold px-4 py-2 rounded-xl text-xs transition inline-flex items-center gap-2 cursor-pointer"
          >
            <span>{c.fmShowAllBtn}</span>
          </button>
        )}
      </div>
    );
  }

  if (prefs.viewLayout === 'SINGLE_CARD' && currentPublisher) {
    const isSupported = supportedSet.has(normalizeChannelId(currentPublisher.id));
    return (
      <div className="my-auto max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPublisher.id}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="bg-gradient-to-b from-white to-[#FAF8F4] dark:from-slate-900 dark:to-slate-950 border border-stone-200 dark:border-slate-800/90 hover:border-emerald-400 dark:hover:border-emerald-500/40 rounded-3xl p-6 md:p-8 shadow-xl shadow-stone-300/40 dark:shadow-2xl hover:shadow-emerald-500/10 transition-all duration-300 relative overflow-hidden group hover:-translate-y-0.5"
          >
            <div className="absolute -top-24 -end-24 w-48 h-48 bg-emerald-400/15 dark:bg-emerald-500/10 group-hover:bg-emerald-400/25 dark:group-hover:bg-emerald-500/20 rounded-full blur-3xl pointer-events-none transition-all duration-500 group-hover:scale-125" />

            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  {currentPublisher.avatar?.trim() ? (
                    <img
                      src={currentPublisher.avatar}
                      alt={currentPublisher.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-stone-200 dark:border-slate-700 shadow-md group-hover:border-emerald-500/50 transition-colors duration-300"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label={currentPublisher.name}
                      className="w-16 h-16 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border-2 border-stone-200 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shadow-md"
                    >
                      <User className="w-7 h-7" />
                    </div>
                  )}
                  <div className="absolute -bottom-1 -end-1 bg-white dark:bg-slate-900 p-1 rounded-lg border border-stone-200 dark:border-slate-700 shadow-sm">
                    {getPlatformIcon(currentPublisher.platform)}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors duration-300">
                      {currentPublisher.name}
                    </h3>
                    {currentPublisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE' ? (
                      <span className="inline-flex items-center gap-1 bg-teal-50 dark:bg-teal-500/20 text-teal-800 dark:text-teal-300 text-xs px-2.5 py-0.5 rounded-full border border-teal-200 dark:border-teal-500/30 font-semibold">
                        <Users className="w-3 h-3 text-teal-600 dark:text-teal-400" />
                        {c.fmInitiativeTag}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-sky-50 dark:bg-blue-500/20 text-sky-800 dark:text-blue-300 text-xs px-2.5 py-0.5 rounded-full border border-sky-200 dark:border-blue-500/30 font-semibold">
                        <User className="w-3 h-3 text-sky-600 dark:text-blue-400" />
                        {c.fmCreatorTag}
                      </span>
                    )}
                    {currentPublisher.verificationLevel === 'PLATINUM' ? (
                      <span className="inline-flex items-center gap-1 bg-purple-50 dark:bg-purple-500/20 text-purple-800 dark:text-purple-300 text-xs px-2.5 py-0.5 rounded-full border border-purple-200 dark:border-purple-500/30 font-semibold">
                        <Sparkles className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                        {currentPublisher.verificationLevel}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-500/30 font-semibold">
                        <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                        {currentPublisher.verificationLevel}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mt-1">
                    <span>{currentPublisher.countryName || currentPublisher.location}</span>
                    <span>•</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                      {getCategoryLabel(currentPublisher.category, lang)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F4EFE6] dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300 font-mono">
                {currentIndex + 1} / {focusedPublishers.length}
              </div>
            </div>

            <div className="bg-[#F4EFE6]/80 dark:bg-slate-950/60 p-4 rounded-2xl border border-stone-200 dark:border-slate-800/80 group-hover:border-stone-300 dark:group-hover:border-slate-700/80 mb-6 text-sm text-slate-700 dark:text-slate-200 leading-relaxed transition-colors duration-300">
              {currentPublisher.description}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8 text-xs">
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-stone-200 dark:border-slate-800/80">
                <span className="text-slate-600 dark:text-slate-400 block mb-1">{t.totalOutboundVisits}</span>
                <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
                  {currentPublisher.totalVisitsFromPlatform}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-stone-200 dark:border-slate-800/80">
                <span className="text-slate-600 dark:text-slate-400 block mb-1">{t.fairOpportunityScore}</span>
                <span className="text-base font-bold text-teal-700 dark:text-teal-300">
                  {currentPublisher.fairScore || 85}/100
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-stone-200 dark:border-slate-800/80 col-span-2 sm:col-span-1">
                <span className="text-slate-600 dark:text-slate-400 block mb-1">{t.platformSelect}</span>
                <span className="text-base font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  {getPlatformIcon(currentPublisher.platform)}
                  {currentPublisher.platform}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onSelectOutbound(currentPublisher)}
                className="flex-1 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-black text-base py-4 px-6 rounded-2xl transition shadow-lg shadow-[#7030A0]/25 flex items-center justify-center gap-3 group/btn cursor-pointer"
              >
                <span className="text-white">{t.supportDirectly}</span>
                <ExternalLink className="w-5 h-5 text-white transition-transform group-hover/btn:translate-x-1" />
              </button>
              {onToggleSupport && (
                <button
                  type="button"
                  onClick={() => onToggleSupport(currentPublisher.id)}
                  aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                  title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                  className={`sm:w-44 py-4 px-5 rounded-2xl border font-bold text-sm transition flex items-center justify-center gap-2 cursor-pointer shrink-0 ${
                    isSupported
                      ? 'bg-emerald-50 dark:bg-emerald-950/80 hover:bg-rose-50 dark:hover:bg-rose-950/80 hover:border-rose-300 dark:hover:border-rose-500/50 hover:text-rose-700 dark:hover:text-rose-300 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/60'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                >
                  {isSupported ? (
                    <>
                      <Check className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-300" />
                      <span>{c.fmInAccount}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>{c.fmSupportBtn}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between gap-4 mt-6">
          <button
            type="button"
            onClick={onPrev}
            className="flex items-center gap-2 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold px-4 py-2.5 rounded-xl border border-[#5E9639]/60 dark:border-[#7FBC56]/50 shadow-sm transition text-xs active:scale-95 cursor-pointer"
          >
            {rtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{t.prevChannel}</span>
          </button>

          <button
            type="button"
            onClick={onRandom}
            className="bg-white dark:bg-slate-900 hover:bg-teal-50 dark:hover:bg-slate-800 text-teal-700 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-300 px-4 py-2.5 rounded-xl border border-stone-200 dark:border-slate-800 shadow-sm transition text-xs font-medium flex items-center gap-1.5 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t.randomChannel}</span>
          </button>

          <button
            type="button"
            onClick={onNext}
            className="flex items-center gap-2 bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold px-5 py-2.5 rounded-xl transition text-xs shadow-md active:scale-95 cursor-pointer"
          >
            <span>{t.nextChannel}</span>
            {rtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        <p className="text-center text-xs text-slate-500 mt-4">{t.keyboardNavigationTip}</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full space-y-3 my-auto">
      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 mb-2">
        <span>{t.compactGridMode}</span>
        <span>{focusedPublishers.length} {t.publisherCount}</span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-3 group/grid"
      >
        {focusedPublishers.map((publisher, idx) => {
          const isSupported = supportedSet.has(normalizeChannelId(publisher.id));
          return (
            <motion.div
              key={publisher.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: Math.min(idx * 0.04, 0.3) }}
              className="bg-white dark:bg-slate-900/90 hover:bg-[#FAF8F4] dark:hover:bg-slate-800 border border-stone-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 p-4 rounded-2xl transition-all duration-300 flex items-center justify-between gap-4 group/card group-hover/grid:opacity-50 hover:!opacity-100 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 hover:-translate-y-0.5"
            >
              <div className="flex items-center gap-3 min-w-0">
                {publisher.avatar?.trim() ? (
                  <img
                    src={publisher.avatar}
                    alt={publisher.name}
                    className="w-12 h-12 rounded-xl object-cover border border-stone-200 dark:border-slate-700 group-hover/card:border-emerald-500/50 shrink-0 transition-colors duration-300"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={publisher.name}
                    className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-stone-200 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0"
                  >
                    <User className="w-5 h-5" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-slate-900 dark:text-white group-hover/card:text-emerald-700 dark:group-hover/card:text-emerald-300 text-sm truncate transition-colors duration-300">
                      {publisher.name}
                    </h4>
                    <span className="shrink-0">{getPlatformIcon(publisher.platform)}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 truncate mt-0.5">
                    {publisher.countryName || publisher.location} • {getCategoryLabel(publisher.category, lang)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectOutbound(publisher)}
                  className="shrink-0 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-[#7030A0] dark:hover:bg-[#7030A0] text-emerald-700 dark:text-emerald-400 hover:text-white dark:hover:text-white border border-emerald-200 dark:border-emerald-500/20 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{t.openChannelLink}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                {onToggleSupport && (
                  <button
                    type="button"
                    onClick={() => onToggleSupport(publisher.id)}
                    aria-label={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                    title={isSupported ? t.removeSupporterAccountTooltip : t.addSupporterAccountTooltip}
                    className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 cursor-pointer ${
                      isSupported
                        ? 'bg-emerald-50 dark:bg-emerald-950/80 hover:bg-rose-50 dark:hover:bg-rose-950/80 hover:border-rose-300 dark:hover:border-rose-500/50 hover:text-rose-700 dark:hover:text-rose-300 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/60'
                        : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                    }`}
                  >
                    {isSupported ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0 text-emerald-700 dark:text-emerald-300" />
                        <span>{c.fmInAccount}</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5 shrink-0" />
                        <span>{c.fmSupportBtn}</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
});

FocusedModeViews.displayName = 'FocusedModeViews';
