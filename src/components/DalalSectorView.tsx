import React, { useState, useCallback, useMemo } from 'react';
import { BookOpen, Award, Sparkles } from 'lucide-react';
import { DalalTransitionChannel, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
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
  setCurrentTab,
  onOpenPublisherLink,
  supportedChannelIds = [],
  onToggleSupport,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);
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
        linkedPublisher,
      });
    });
  }, [channels, publishers, c.dlDefaultLocation]);

  const itemByCardId = useMemo(() => {
    const map = new Map<string, (typeof mappedItems)[number]>();
    for (const item of mappedItems) {
      map.set(item.cardPublisher.id, item);
    }
    return map;
  }, [mappedItems]);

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

  const handleViewCardInCore = useCallback(
    (cardId: string) => {
      if (!setCurrentTab) return;
      const mapped = itemByCardId.get(cardId);
      const targetChannel = mapped?.source;
      sectorInterconnector.navigateCrossSector(
        {
          sourceSector: 'dalal',
          targetTab: 'core',
          contextData: {
            targetPublisherId: targetChannel?.publisherId || targetChannel?.id || cardId,
            focusPublisher: targetChannel?.publisherName || '',
          },
        },
        setCurrentTab
      );
    },
    [itemByCardId, setCurrentTab]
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
    <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-8 text-start">
      <div className="bg-gradient-to-r from-teal-50 via-white to-sky-50/70 dark:from-teal-950/80 dark:via-slate-900 dark:to-teal-950/50 border border-teal-200 dark:border-teal-500/30 rounded-2xl p-6 shadow-md relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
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
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">{c.dlPhaseTitle}</h2>
        </div>
        {setCurrentTab && (
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab('jasmine')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/90 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-300 dark:hover:text-amber-100 rounded-xl border border-amber-300 dark:border-amber-500/40 text-xs font-bold transition shadow-xs active:scale-95 cursor-pointer min-h-[44px]"
              title={c.dlJasmineBtnTitle}
            >
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{c.dlJasmineBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('raeda')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/90 dark:hover:bg-indigo-900 text-indigo-800 dark:text-indigo-300 dark:hover:text-indigo-100 rounded-xl border border-indigo-300 dark:border-indigo-500/40 text-xs font-bold transition shadow-xs active:scale-95 cursor-pointer min-h-[44px]"
              title={c.dlRaedaBtnTitle}
            >
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>{c.dlRaedaBtn}</span>
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mappedItems.map((item) => (
          <UnifiedPublisherCard
            key={item.source.id}
            publisher={item.cardPublisher}
            variant="compact-near-monetization"
            lang={lang}
            showCognitiveHelp
            isSupported={supportedSet.has(item.canonicalId)}
            onSupportChannel={onToggleSupport ? handleToggleCardSupport : undefined}
            onOpenPublisher={handleOpenCardPublisher}
            onViewInCore={setCurrentTab ? handleViewCardInCore : undefined}
          />
        ))}
      </div>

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
