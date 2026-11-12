import React from 'react';
import { Publisher, PublisherCardProps } from '../types';
import { PublisherOpportunityCard } from './marketplace/PublisherOpportunityCard';
import { SupporterAccountChannelCard } from './common/SupporterAccountChannelCard';
import { SpotlightPublisherCard } from './marketplace/SpotlightPublisherCard';
import { CompactNearMonetizationCard } from './marketplace/CompactNearMonetizationCard';
import { SupporterExploreChannelCard } from './SupporterPortal/SupporterExploreChannelCard';
import { RaedaGraduationCard } from './raeda/RaedaGraduationCard';

/**
 * UNIFIED PUBLISHER CARD (مكون البطاقة المرجعي الموحد ذو الأنماط التكيفية)
 * [الأمر السيادي رقم 187] [CMD-2026-1014-UNIFIED-PUBLISHER-CARD-CONSOLIDATION-187]
 * 
 * Architectural Role:
 * - Sovereign Adaptive Dispatcher adhering strictly to Single Responsibility Principle (SRP)
 * - Single Source of Truth (SSOT) unifying publisher cards across all lifecycle stages
 * - Direct mapping from Registration & Verification -> Marketplace -> Supporter -> Dalal -> Raeda Success
 * 
 * Supported Variants:
 * - variant="spotlight": للشاشة الأساسية (FairEngine Spotlight Opportunity) -> SpotlightPublisherCard
 * - variant="marketplace": للشاشة الرئيسية (Core Platform Marketplace Card) -> PublisherOpportunityCard
 * - variant="supporter-portfolio": لقطاع المتبني والداعم الإنساني (Supporter Account Portfolio) -> SupporterAccountChannelCard
 * - variant="supporter-explore": لبوابة استكشاف الداعمين (Supporter Exploration Grid) -> SupporterExploreChannelCard
 * - variant="raeda-archive": لقطاع رائدة وقصص النجاح المكتفية (Raeda Graduation Archive) -> RaedaGraduationCard
 * - variant="compact-near-monetization": لودجت الأقرب للربح (Near Monetization Widget) -> CompactNearMonetizationCard
 *
 * Protocols: Protocol 18 (Dumb UI Decoupling), Protocol 43 (Loose Coupling), 
 * Protocol 88 (Resource Shield & Local Memoization), Zero-Wasted-Pixel Law.
 */
export const UnifiedPublisherCard: React.FC<PublisherCardProps> = React.memo((props) => {
  const {
    publisher: rawPublisher,
    pub,
    variant = 'marketplace',
    lang = 'ar',
    isAr: customIsAr,
  } = props;

  const publisher = (rawPublisher || pub) as Publisher | undefined;
  if (!publisher) return null;

  const isAr = customIsAr !== undefined ? customIsAr : lang === 'ar';

  switch (variant) {
    case 'spotlight':
      return <SpotlightPublisherCard {...props} publisher={publisher} isAr={isAr} lang={lang} />;

    case 'compact-near-monetization':
    case 'near-monetization':
      return <CompactNearMonetizationCard {...props} publisher={publisher} isAr={isAr} lang={lang} />;

    case 'supporter-portfolio':
      return <SupporterAccountChannelCard {...props} publisher={publisher} pub={publisher} isAr={isAr} />;

    case 'supporter-explore':
      return (
        <SupporterExploreChannelCard
          publisher={publisher}
          isAr={isAr}
          lang={lang}
          isAdopted={!!props.isAdopted}
          onToggleSponsorship={props.onToggleSponsorship || (() => {})}
          onSelectOutboundPublisher={props.onSelectOutboundPublisher || props.onOpenPublisher || (() => {})}
          onReportPublisher={props.onReportPublisher || (() => {})}
        />
      );

    case 'raeda-archive':
      return <RaedaGraduationCard {...props} publisher={publisher} pub={publisher} isAr={isAr} lang={lang} />;

    case 'marketplace':
    default:
      return <PublisherOpportunityCard {...props} publisher={publisher} pub={publisher} lang={lang} isAr={isAr} />;
  }
});

UnifiedPublisherCard.displayName = 'UnifiedPublisherCard';
