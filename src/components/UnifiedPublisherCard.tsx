import React from 'react';
import { Publisher, PublisherCardProps } from '../types';
import { PublisherOpportunityCard } from './marketplace/PublisherOpportunityCard';
import { SupporterAccountChannelCard } from './SupporterPortal/SupporterAccountChannelCard';
import { SpotlightPublisherCard } from './marketplace/SpotlightPublisherCard';
import { CompactNearMonetizationCard } from './marketplace/CompactNearMonetizationCard';

/**
 * UNIFIED PUBLISHER CARD (مكون البطاقة المرجعي الموحد ذو الأنماط التكيفية)
 * [الأمر السيادي رقم 2.1] [CMD-2026-0915-ADAPTIVE-DISPLAY-CARD-002]
 * 
 * Architectural Role:
 * - Sovereign Adaptive Dispatcher adhering strictly to Single Responsibility Principle (SRP)
 * - Decouples card variants across platform sectors without code bloat or folder labyrinth
 * 
 * Supported Variants:
 * - variant="spotlight": للشاشة الأساسية (FairEngine Spotlight Opportunity) -> SpotlightPublisherCard
 * - variant="marketplace": للشاشة الرئيسية (Core Platform Marketplace Card) -> PublisherOpportunityCard
 * - variant="supporter-portfolio": لقطاع المتبني والداعم الإنساني (Supporter Account Portfolio) -> SupporterAccountChannelCard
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

    case 'marketplace':
    default:
      return <PublisherOpportunityCard {...props} publisher={publisher} pub={publisher} lang={lang} isAr={isAr} />;
  }
});

UnifiedPublisherCard.displayName = 'UnifiedPublisherCard';
