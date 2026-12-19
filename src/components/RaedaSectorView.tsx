import React, { useState, useCallback, useMemo } from 'react';
import { Award } from 'lucide-react';
import { RaedaSuccessArchive, Language, Publisher, CategoryType } from '../types';
import {
  buildPublishersLookup,
  dispatchSectorOutboundLink,
  mapRaedaArchiveToPublisher,
} from '../services/sectorPublisherMapper';
import { translations, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { OutboundNoticeModal } from './common/OutboundNoticeModal';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { normalizeChannelId } from '../lib/supporterStorageSync';

interface RaedaSectorViewProps {
  setCurrentTab?: (tab: string, context?: Record<string, unknown>) => void;
  archiveList: RaedaSuccessArchive[];
  publishers?: Publisher[];
  lang: Language;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const RaedaSectorView: React.FC<RaedaSectorViewProps> = ({
  archiveList,
  publishers,
  lang,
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
    return archiveList.map((item) => {
      const linkedPublisher =
        lookup.get(item.publisherId || item.id) ||
        lookup.get(normalizeChannelId(item.publisherId || item.id));
      return mapRaedaArchiveToPublisher(item, {
        defaultCategory: c.rdSuccessCategory as unknown as CategoryType,
        defaultLocation: c.rdDefaultLocation,
        linkedPublisher,
      });
    });
  }, [archiveList, publishers, c.rdSuccessCategory, c.rdDefaultLocation]);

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

  const handleCloseOutboundModal = useCallback(() => {
    setActiveOutboundPublisher(null);
  }, []);

  const handleConfirmOutbound = useCallback(() => {
    if (!activeOutboundPublisher) return;
    dispatchSectorOutboundLink(activeOutboundPublisher, onOpenPublisherLink);
    setActiveOutboundPublisher(null);
  }, [activeOutboundPublisher, onOpenPublisherLink]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="w-full min-w-0 space-y-4 sm:space-y-5 text-start">
      <div className="bg-gradient-to-r from-indigo-50 via-white to-sky-50/70 dark:from-indigo-950/80 dark:via-slate-900 dark:to-indigo-950/50 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl p-3.5 sm:p-5 shadow-md relative overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-500/10 text-indigo-800 dark:text-indigo-400 text-xs font-semibold border border-indigo-200 dark:border-indigo-500/20">
              <Award className="w-3.5 h-3.5" />
              <span>{t.raedaTitle}</span>
            </div>
            <CognitiveHelpButton
              id="cqm-raeda-banner-btn"
              accent="indigo"
              isRtl={rtl}
              title={t.cqmRaedaBannerTitle}
              purpose={t.cqmRaedaBannerPurpose}
              controls={t.cqmRaedaBannerControls}
              instructions={t.cqmRaedaBannerInstructions}
              labels={cqmLabels}
            />
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-wide">
            {c.rdArchiveTitle}
          </h2>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-4">
        {mappedItems.map((mapped) => (
          <UnifiedPublisherCard
            key={mapped.source.id}
            publisher={mapped.cardPublisher}
            variant="raeda-archive"
            raedaArchiveItem={mapped.source}
            lang={lang}
            showCognitiveHelp
            isSupported={supportedSet.has(mapped.canonicalId)}
            onSupportChannel={onToggleSupport ? handleToggleCardSupport : undefined}
            onOpenPublisher={handleOpenCardPublisher}
          />
        ))}
      </div>

      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          lang={lang}
          title={c.rdOutboundTitle}
          desc={c.rdOutboundDesc}
          confirmText={c.rdProceedBtn}
          cancelText={c.rdCancelBtn}
        />
      )}
    </div>
  );
};
