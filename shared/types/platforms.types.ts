/**
 * Noor Al-Amani Platform - Platforms & Distribution Matrix Types
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * Domain: Digital Video, Streaming, and Community Platforms (28 Platforms)
 */

import { ContinentCode } from './taxonomy.types';

export type PlatformInteractiveCategory =
  | 'LONG_VIDEO_DOCUMENTARY'   // منصات الفيديو الطويل والوثائقيات
  | 'SHORT_VIDEO_REELS'        // مقاطع الفيديو القصيرة والحراك الميداني
  | 'LIVE_STREAMING'           // البث المباشر والألعاب
  | 'COMMUNITY_CHANNELS'       // قنوات المراسلة والتغطيات المجتمعية
  | 'DECENTRALIZED_JOURNALISM' // الصحافة الاستقصائية والشبكات اللامركزية
  | 'PAN_AFRICAN_NETWORK'      // شبكات المحتوى الأفريقية الموحدة
  | 'GENERAL_WEB_DISCOVERY';   // مواقع ومنصات الويب العامة

export type PlatformGeographicZone =
  | 'GLOBAL'
  | 'ASIA_PACIFIC'
  | 'AFRICA'
  | 'EUROPE'
  | 'RUSSIA_EURASIA'
  | 'LATIN_AMERICA'
  | 'NORTH_AMERICA'
  | 'OCEANIA_AUSTRALIA';

export type PlatformType =
  // 1. المنصات العالمية وأمريكا الشمالية
  | 'YouTube'
  | 'TikTok'
  | 'Facebook'
  | 'Instagram'
  | 'Telegram'
  | 'X'
  | 'WhatsApp'
  | 'Rumble'
  | 'Vimeo'
  | 'Twitch'
  | 'Kick'
  | 'Substack'
  | 'Website'
  // 2. المنصات الآسيوية الكبرى
  | 'Bilibili'
  | 'WeChat'
  | 'Kuaishou'
  | 'LINEVOOM'
  | 'Aparat'
  | 'ShareChat'
  | 'Niconico'
  // 3. المنصات الأوروبية
  | 'Dailymotion'
  | 'PeerTube'
  | 'Odysee'
  // 4. المنصات الروسية والأوراسية
  | 'VKVideo'
  | 'Rutube'
  | 'OKru'
  | 'Dzen'
  // 5. المنصات الأفريقية
  | 'Ayoba'
  | 'Boomplay'
  // 6. منصات أمريكا اللاتينية
  | 'Kwai'
  | 'Globoplay';

export interface PlatformDefinition {
  type: PlatformType;
  nameAr: string;
  nameEn: string;
  geographicZone: PlatformGeographicZone;
  continentCode: ContinentCode | 'GLOBAL';
  interactiveCategory: PlatformInteractiveCategory;
  fieldImpactTier: 'CRITICAL_GLOBAL' | 'HIGH_REGIONAL_MASS' | 'SPECIALIZED_INDEPENDENT';
  descriptionAr: string;
  descriptionEn: string;
  officialDomain: string;
  representativeCountries: string[];
  colorHex: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
}
