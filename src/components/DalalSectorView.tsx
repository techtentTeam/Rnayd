import React, { useState, useCallback, useMemo } from 'react';
import { BookOpen, Award, Sparkles } from 'lucide-react';
import { DalalTransitionChannel, Language, Publisher } from '../types';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { translations, isRTL } from '../lib/i18n';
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

  const handleSupportClick = useCallback((channel: DalalTransitionChannel) => {
    // Wrap channel into a standard Publisher representation for OutboundNoticeModal
    const pub: Publisher = {
      id: channel.publisherId || channel.id,
      name: channel.publisherName,
      platform: (channel.platform || 'YouTube') as any,
      externalUrl: channel.externalUrl,
      category: channel.category as any,
      subscribersCount: String(channel.growthTargetVisits),
      avatar: channel.avatar,
      location: channel.location || 'فلسطين',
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
      <div className="bg-gradient-to-r from-teal-950/80 via-slate-900 to-teal-950/50 border border-teal-500/30 rounded-2xl p-6 shadow-xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-400 text-xs font-semibold border border-teal-500/20">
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
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {lang === 'ar' ? 'مرحلة التمكين والاستقرار الذاتي' : 'Empowerment & Sustained Support Phase'}
          </h2>
        </div>
        {setCurrentTab && (
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-center shrink-0">
            <button
              type="button"
              onClick={() => setCurrentTab('jasmine')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-amber-950/90 hover:bg-amber-900 text-amber-300 hover:text-amber-100 rounded-xl border border-amber-500/40 text-xs font-bold transition shadow-md active:scale-95 cursor-pointer min-h-[44px]"
              title={lang === 'ar' ? 'الانتقال إلى لوحة شرف المشاهير والكفلاء في قطاع الياسمين' : 'View Jasmine Celebrity Honor Wall'}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>{lang === 'ar' ? 'لوحة شرف الياسمين' : 'Jasmine Honor Wall'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentTab('raeda')}
              className="flex items-center gap-2 px-3.5 py-2.5 bg-indigo-950/90 hover:bg-indigo-900 text-indigo-300 hover:text-indigo-100 rounded-xl border border-indigo-500/40 text-xs font-bold transition shadow-md active:scale-95 cursor-pointer min-h-[44px]"
              title={lang === 'ar' ? 'الانتقال إلى أرشيف قصص النجاح في قطاع رائدة' : 'View Raeda Graduated Success Stories'}
            >
              <Award className="w-4 h-4 text-indigo-400" />
              <span>{lang === 'ar' ? 'أرشيف رائدة' : 'Raeda Archive'}</span>
            </button>
          </div>
        )}
      </div>

      {/* Dalal Channels List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {channels.map((channel) => {
          const progressPercent = Math.min(
            100,
            Math.round((channel.currentVisitsAchieved / channel.growthTargetVisits) * 100)
          );

          const pub: Publisher = {
            id: channel.id,
            name: channel.publisherName,
            platform: (channel.platform || 'YouTube') as any,
            externalUrl: channel.externalUrl,
            category: channel.category as any,
            subscribersCount: String(channel.growthTargetVisits),
            avatar: channel.avatar,
            location: channel.location || 'فلسطين',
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
              isAr={isAr}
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

      {/* Outbound Notice Modal for Sovereign Compliance */}
      {activeOutboundPublisher && (
        <OutboundNoticeModal
          publisher={activeOutboundPublisher}
          onClose={handleCloseOutboundModal}
          onConfirm={handleConfirmOutbound}
          isAr={isAr}
          title={isAr ? 'سياسة الانتقال المباشر لدعم قناة دلال' : 'Direct Redirection Policy for Dalal Channel'}
          desc={
            isAr
              ? 'أنت الآن تغادر منصة نور الأماني باتجاه المنصة الأصلية المالكة للمحتوى لدعم القناة ومساعدتها في تحقيق الاكتفاء الذاتي. المنصة وسيط معلوماتي ولا تستضيف المحتوى ولا تجمع تبرعات.'
              : 'You are now leaving Noor Al-Amani Platform to the original hosting platform to support this channel toward self-reliance. Noor Al-Amani does not host videos or collect funds.'
          }
          confirmText={isAr ? 'متابعة إلى المنصة الأصلية' : 'Proceed to Platform'}
          cancelText={isAr ? 'إلغاء' : 'Cancel'}
        />
      )}
    </div>
  );
};

