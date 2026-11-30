import React, { useState, useCallback, useMemo } from 'react';
import { Award } from 'lucide-react';
import { RaedaSuccessArchive, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations, isRTL } from '../lib/i18n';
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
  const t = translations[lang] || translations.ar;
  const isAr = lang === 'ar';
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
      category: 'قصة نجاح وتمكين' as any,
      subscribersCount: String(item.totalOutboundVisitsAchieved),
      avatar: item.avatar,
      location: item.location || 'فلسطين',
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
  }, []);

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
    <div dir={rtl ? 'rtl' : 'ltr'} className={`space-y-8 ${rtl ? 'text-right' : 'text-left'}`}>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950/80 via-slate-900 to-indigo-950/50 border border-indigo-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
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
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {lang === 'ar' ? 'أرشيف قصص النجاح المكتفية' : 'Raeda Success Stories Archive'}
          </h2>
        </div>
      </div>

      {/* Archive Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {archiveList.map((item) => {
          const pub: Publisher = {
            id: item.id,
            name: item.publisherName,
            platform: item.platform || 'YouTube',
            externalUrl: item.externalUrl,
            category: 'قصة نجاح وتمكين' as any,
            subscribersCount: String(item.totalOutboundVisitsAchieved),
            avatar: item.avatar,
            location: item.location || 'فلسطين',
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
              isAr={isAr}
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

      {/* Outbound Notice Modal for Sovereign Compliance */}
      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          isAr={isAr}
          title={isAr ? 'سياسة زيارة قنوات قصص النجاح في قطاع رائدة' : 'Outbound Policy for Raeda Success Stories'}
          desc={
            isAr
              ? 'أنت الآن تتجه لزيارة إحدى القنوات التي حققت الاستقرار الذاتي وأفسحت المجال لصناع محتوى جدد. المنصة دليل معلوماتي ومسؤوليتها تنتهي عند فهرسة الروابط وتوجيه الزيارات.'
              : 'You are now visiting an autonomous channel that graduated from priority queues. Noor Al-Amani Platform is a directory mediator whose role ends at outbound routing.'
          }
          confirmText={isAr ? 'متابعة إلى المنصة الأصلية' : 'Proceed to Platform'}
          cancelText={isAr ? 'إلغاء' : 'Cancel'}
        />
      )}
    </div>
  );
};
