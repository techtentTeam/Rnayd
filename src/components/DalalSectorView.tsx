import React, { useState, useCallback, useMemo } from 'react';
import { BookOpen, Award, Sparkles } from 'lucide-react';
import { DalalTransitionChannel, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations, isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { OutboundNoticeModal } from './common/OutboundNoticeModal';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { normalizeChannelId } from '../lib/supporterStorageSync';

interface DalalSectorViewProps {
  setCurrentTab?: (tab: string, context?: Record<string, unknown>) => void;
  channels: DalalTransitionChannel[];
  lang: Language;
  onOpenPublisherLink?: (publisher: Publisher) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const DalalSectorView: React.FC<DalalSectorViewProps> = ({
  channels,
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

  const handleSupportClick = useCallback((channel: DalalTransitionChannel) => {
    const pub: Publisher = {
      id: channel.publisherId || channel.id,
      name: channel.publisherName,
      platform: channel.platform || 'YouTube',
      externalUrl: channel.externalUrl,
      category: channel.category,
      subscribersCount: String(channel.growthTargetVisits),
      avatar: channel.avatar,
      location: channel.location || c.dlDefaultLocation,
      description: channel.supportNeedsDescription,
      verificationLevel: 'PLATINUM',
      status: 'VERIFIED',
      lifecycleStage: 'STABILIZATION',
      totalVisitsFromPlatform: channel.currentVisitsAchieved,
      lastImpressionTime: new Date().toISOString(),
      reportsCount: 0,
      joinedDate: '2026-01-01',
      contactPhone: '',
      contactEmail: '',
      isGazaPilot: true,
    };
    setActiveOutboundPublisher(pub);
  }, [c.dlDefaultLocation]);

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
        {channels.map((channel) => {
          const progressPercent = Math.min(
            100,
            Math.round((channel.currentVisitsAchieved / channel.growthTargetVisits) * 100)
          );

          const pub: Publisher = {
            id: channel.id,
            name: channel.publisherName,
            platform: channel.platform || 'YouTube',
            externalUrl: channel.externalUrl,
            category: channel.category,
            subscribersCount: String(channel.growthTargetVisits),
            avatar: channel.avatar,
            location: channel.location || c.dlDefaultLocation,
            description: channel.supportNeedsDescription,
            verificationLevel: 'GOLD',
            status: 'VERIFIED',
            lifecycleStage: 'DALAL_TRANSITION',
            isNearMonetization: true,
            monetizationProgressPercent: progressPercent,
            monetizationNeedsNote: channel.supportNeedsDescription,
            totalVisitsFromPlatform: channel.currentVisitsAchieved,
            lastImpressionTime: new Date().toISOString(),
            reportsCount: 0,
            joinedDate: '2026-01-01',
            contactPhone: '',
            contactEmail: '',
            isGazaPilot: true,
          };

          const canonicalId = normalizeChannelId(channel.publisherId || channel.id);

          return (
            <UnifiedPublisherCard
              key={channel.id}
              publisher={pub}
              variant="compact-near-monetization"
              lang={lang}
              showCognitiveHelp
              isSupported={supportedSet.has(canonicalId)}
              onSupportChannel={onToggleSupport ? () => onToggleSupport(canonicalId) : undefined}
              onOpenPublisher={() => handleSupportClick(channel)}
              onViewInCore={() => {
                if (setCurrentTab) {
                  sectorInterconnector.navigateCrossSector(
                    {
                      sourceSector: 'dalal',
                      targetTab: 'core',
                      contextData: {
                        targetPublisherId: channel.publisherId || channel.id,
                        focusPublisher: channel.publisherName,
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
          title={c.dlOutboundTitle}
          desc={c.dlOutboundDesc}
          confirmText={c.dlProceedBtn}
          cancelText={c.dlCancelBtn}
        />
      )}
    </div>
  );
};
