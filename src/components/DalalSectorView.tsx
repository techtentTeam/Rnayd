import React, { useState, useCallback, useMemo } from 'react';
import { BookOpen, Globe, Lock, MapPin, RotateCcw } from 'lucide-react';
import { DalalTransitionChannel, GeopoliticalRegionCode, Language, Publisher } from '../types';
import {
  buildPublishersLookup,
  dispatchSectorOutboundLink,
  mapDalalChannelToPublisher,
} from '../services/sectorPublisherMapper';
import { translations, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { OutboundNoticeModal } from './common/OutboundNoticeModal';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { normalizeChannelId } from '../lib/supporterStorageSync';
import {
  filterDalalItemsByGeo,
  getDalalCountryOptions,
  getDalalRegionOptions,
  isCountryValidForRegion,
  isDalalGeoUnlocked,
} from '../lib/dalalGeoFilter';

interface DalalSectorViewProps {
  setCurrentTab?: (tab: string, context?: Record<string, unknown>) => void;
  channels: DalalTransitionChannel[];
  publishers?: Publisher[];
  lang: Language;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const DalalSectorView: React.FC<DalalSectorViewProps> = ({
  channels,
  publishers,
  lang,
  onOpenPublisherLink,
  supportedChannelIds = [],
  onToggleSupport,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);
  const [selectedRegion, setSelectedRegion] = useState<GeopoliticalRegionCode | ''>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [activeOutboundPublisher, setActiveOutboundPublisher] = useState<Publisher | null>(null);
  const supportedSet = useMemo(
    () => new Set(supportedChannelIds.map((id) => normalizeChannelId(id))),
    [supportedChannelIds]
  );

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const mappedItems = useMemo(() => {
    const lookup = buildPublishersLookup(publishers);
    return channels.map((channel) => {
      const linkedPublisher =
        lookup.get(channel.publisherId || channel.id) ||
        lookup.get(normalizeChannelId(channel.publisherId || channel.id));
      return mapDalalChannelToPublisher(channel, {
        defaultLocation: c.dlDefaultLocation,
        canonicalDefaultCountry: 'فلسطين',
        linkedPublisher,
      });
    });
  }, [channels, publishers, c.dlDefaultLocation]);

  const isGeoUnlocked = isDalalGeoUnlocked(selectedRegion, selectedCountry);

  const regionOptions = useMemo(
    () => getDalalRegionOptions(mappedItems, lang),
    [mappedItems, lang]
  );

  const countryOptions = useMemo(
    () => getDalalCountryOptions(mappedItems, selectedRegion, lang),
    [mappedItems, selectedRegion, lang]
  );

  const visibleItems = useMemo(
    () => filterDalalItemsByGeo(mappedItems, selectedRegion, selectedCountry),
    [mappedItems, selectedRegion, selectedCountry]
  );

  const itemByCardId = useMemo(() => {
    const map = new Map<string, (typeof mappedItems)[number]>();
    for (const item of mappedItems) {
      map.set(item.cardPublisher.id, item);
    }
    return map;
  }, [mappedItems]);

  const handleRegionChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextRegion = e.target.value as GeopoliticalRegionCode | '';
    setSelectedRegion(nextRegion);
    setSelectedCountry((prev) =>
      prev && !isCountryValidForRegion(prev, nextRegion) ? '' : prev
    );
  }, []);

  const handleCountryChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCountry(e.target.value);
  }, []);

  const handleResetGeo = useCallback(() => {
    setSelectedRegion('');
    setSelectedCountry('');
  }, []);

  const handleOpenCardPublisher = useCallback(
    (cardPublisher: Publisher) => {
      const mapped = itemByCardId.get(cardPublisher.id);
      setActiveOutboundPublisher(mapped ? mapped.outboundPublisher : cardPublisher);
    },
    [itemByCardId]
  );

  const handleToggleCardSupport = useCallback(
    (cardId: string) => {
      if (!onToggleSupport) return;
      const mapped = itemByCardId.get(cardId);
      onToggleSupport(mapped ? mapped.canonicalId : normalizeChannelId(cardId));
    },
    [itemByCardId, onToggleSupport]
  );

  const handleCloseOutboundModal = useCallback(() => {
    setActiveOutboundPublisher(null);
  }, []);

  const handleConfirmOutbound = useCallback(() => {
    if (!activeOutboundPublisher) return;
    dispatchSectorOutboundLink(activeOutboundPublisher, onOpenPublisherLink);
    setActiveOutboundPublisher(null);
  }, [activeOutboundPublisher, onOpenPublisherLink]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="w-full min-w-0 space-y-3 sm:space-y-4 text-start">
      <div className="bg-gradient-to-r from-teal-50 via-white to-sky-50/70 dark:from-teal-950/80 dark:via-slate-900 dark:to-teal-950/50 border border-teal-200 dark:border-teal-500/30 rounded-2xl p-3 sm:p-4 shadow-md relative overflow-hidden space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 dark:bg-teal-500/10 text-teal-800 dark:text-teal-400 text-xs font-semibold border border-teal-200 dark:border-teal-500/20">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.dalalTitle}</span>
              </div>
              <CognitiveHelpButton
                id="cqm-dalal-banner-btn"
                accent="teal"
                isRtl={rtl}
                title={t.cqmDalalBannerTitle}
                purpose={t.cqmDalalBannerPurpose}
                controls={t.cqmDalalBannerControls}
                instructions={t.cqmDalalBannerInstructions}
                labels={cqmLabels}
              />
            </div>
            <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">
              {c.dlPhaseTitle}
            </h2>
          </div>

          {isGeoUnlocked && (
            <button
              id="dalal-geo-reset-btn"
              type="button"
              onClick={handleResetGeo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{c.dlClearGeoBtn}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 border-t border-teal-200/70 dark:border-teal-500/20">
          <label htmlFor="dalal-region-select" className="block space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Globe className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {c.dlRegionLabel}
            </span>
            <select
              id="dalal-region-select"
              value={selectedRegion}
              onChange={handleRegionChange}
              aria-label={c.dlRegionLabel}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">{c.dlRegionPlaceholder}</option>
              {regionOptions.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </label>

          <label htmlFor="dalal-country-select" className="block space-y-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              {c.dlCountryLabel}
            </span>
            <select
              id="dalal-country-select"
              value={selectedCountry}
              onChange={handleCountryChange}
              aria-label={c.dlCountryLabel}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="">
                {selectedRegion ? c.dlCountryAllInRegion : c.dlCountryPlaceholder}
              </option>
              {countryOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label} ({opt.count})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {!isGeoUnlocked ? (
        <div
          id="dalal-geo-frozen-gate"
          className="w-full rounded-2xl border border-dashed border-teal-300 dark:border-teal-500/40 bg-white/80 dark:bg-slate-900/70 p-6 sm:p-8 text-center space-y-2.5 shadow-sm"
        >
          <div className="mx-auto w-11 h-11 rounded-full bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 flex items-center justify-center">
            <Lock className="w-5 h-5 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            {c.dlFrozenGateTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            {c.dlFrozenGateDesc}
          </p>
        </div>
      ) : visibleItems.length === 0 ? (
        <div
          id="dalal-geo-empty-state"
          className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-center space-y-2 shadow-sm"
        >
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            {c.dlEmptyGeoTitle}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {c.dlEmptyGeoDesc}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
          {visibleItems.map((item) => (
            <UnifiedPublisherCard
              key={item.source.id}
              publisher={item.cardPublisher}
              variant="compact-near-monetization"
              lang={lang}
              showCognitiveHelp
              isSupported={supportedSet.has(item.canonicalId)}
              onSupportChannel={onToggleSupport ? handleToggleCardSupport : undefined}
              onOpenPublisher={handleOpenCardPublisher}
            />
          ))}
        </div>
      )}

      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          lang={lang}
          title={c.dlOutboundTitle}
          desc={c.dlOutboundDesc}
          confirmText={c.dlProceedBtn}
          cancelText={c.dlCancelBtn}
        />
      )}
    </div>
  );
};
