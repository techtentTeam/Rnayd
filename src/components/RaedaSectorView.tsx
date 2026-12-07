import React, { useState, useCallback, useMemo } from 'react';
import { Award } from 'lucide-react';
import { RaedaSuccessArchive, Language, Publisher, CategoryType } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { OutboundNoticeModal } from './common/OutboundNoticeModal';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { normalizeChannelId } from '../lib/supporterStorageSync';

interface RaedaSectorViewProps {
  setCurrentTab?: (tab: string, context?: Record<string, unknown>) => void;
  archiveList: RaedaSuccessArchive[];
  lang: Language;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const RaedaSectorView: React.FC<RaedaSectorViewProps> = ({
  archiveList,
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

  const handleVisitClick = useCallback((item: RaedaSuccessArchive) => {
    const pub: Publisher = {
      id: item.publisherId || item.id,
      name: item.publisherName,
      platform: item.platform || 'YouTube',
      externalUrl: item.externalUrl,
      category: c.rdSuccessCategory as unknown as CategoryType,
      subscribersCount: String(item.totalOutboundVisitsAchieved),
      avatar: item.avatar,
      location: item.location || c.rdDefaultLocation,
      description: item.successStorySummary,
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'STABILIZATION',
      totalVisitsFromPlatform: item.totalOutboundVisitsAchieved,
      lastImpressionTime: new Date().toISOString(),
      reportsCount: 0,
      joinedDate: '2026-01-01',
      contactPhone: '',
      contactEmail: '',
      isGazaPilot: true,
    };
    setActiveOutboundPublisher(pub);
  }, [c.rdSuccessCategory, c.rdDefaultLocation]);

  const handleCloseOutboundModal = useCallback(() => {
    setActiveOutboundPublisher(null);
  }, []);

  const handleConfirmOutbound = useCallback(() => {
    if (!activeOutboundPublisher) return;
    if (onOpenPublisherLink) {
      onOpenPublisherLink(activeOutboundPublisher);
    } else {
      const targetUrl = activeOutboundPublisher.externalUrl || '#';
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
    }
    setActiveOutboundPublisher(null);
  }, [activeOutboundPublisher, onOpenPublisherLink]);

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-8 text-start">
      <div className="bg-gradient-to-r from-indigo-50 via-white to-sky-50/70 dark:from-indigo-950/80 dark:via-slate-900 dark:to-indigo-950/50 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl p-6 shadow-md relative overflow-hidden">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {archiveList.map((item) => {
          const pub: Publisher = {
            id: item.id,
            name: item.publisherName,
            platform: item.platform || 'YouTube',
            externalUrl: item.externalUrl,
            category: c.rdSuccessCategory as unknown as CategoryType,
            subscribersCount: String(item.totalOutboundVisitsAchieved),
            avatar: item.avatar,
            location: item.location || c.rdDefaultLocation,
            description: item.successStorySummary,
            verificationLevel: 'PLATINUM',
            status: 'VERIFIED',
            lifecycleStage: 'RAEDA_SUCCESS',
            totalVisitsFromPlatform: item.totalOutboundVisitsAchieved,
            lastImpressionTime: new Date().toISOString(),
            reportsCount: 0,
            joinedDate: item.graduationDate || '2026-01-01',
            contactPhone: '',
            contactEmail: '',
            isGazaPilot: true,
          };

          const canonicalId = normalizeChannelId(item.publisherId || item.id);

          return (
            <UnifiedPublisherCard
              key={item.id}
              publisher={pub}
              variant="raeda-archive"
              raedaArchiveItem={item}
              lang={lang}
              showCognitiveHelp
              isSupported={supportedSet.has(canonicalId)}
              onSupportChannel={onToggleSupport ? () => onToggleSupport(canonicalId) : undefined}
              onOpenPublisher={() => handleVisitClick(item)}
              onInspectCrossSector={() => {
                if (setCurrentTab) {
                  sectorInterconnector.navigateCrossSector(
                    {
                      sourceSector: 'raeda',
                      targetTab: 'core',
                      contextData: {
                        targetPublisherId: item.publisherId || item.id,
                        focusPublisher: item.publisherName,
                      },
                    },
                    setCurrentTab
                  );
                }
              }}
            />
          );
        })}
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
