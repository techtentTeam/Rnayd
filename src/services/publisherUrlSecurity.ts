import { Language, PlatformType } from '../types';
import {
  PLATFORM_PLACEHOLDERS,
  getPlatformPlaceholder,
  PLATFORM_DOMAIN_MAP,
  hasOfficialPlatformDomainMap,
  UNALLOWED_SHORTENERS,
  OPEN_REDIRECT_PATTERNS,
  TRACKING_PARAMS,
  OutboundVerificationResult,
  sanitizeAndVerifyOutboundUrl,
} from '../lib/outboundSecurity';
import { getPublisherDictionary } from '../lib/i18n/publisher';

// Re-export SSOT for backward compatibility and Protocol 18/19 loose coupling
export {
  PLATFORM_PLACEHOLDERS,
  getPlatformPlaceholder,
  PLATFORM_DOMAIN_MAP,
  hasOfficialPlatformDomainMap,
  UNALLOWED_SHORTENERS,
  OPEN_REDIRECT_PATTERNS,
  TRACKING_PARAMS,
  sanitizeAndVerifyOutboundUrl,
};
export type { OutboundVerificationResult };

/**
 * Real-time Inline URL Validation Result
 */
export interface InlineUrlValidationResult {
  status: 'EMPTY' | 'INVALID_PROTOCOL' | 'SHORTENER_BLOCKED' | 'DOMAIN_MISMATCH' | 'VALID';
  message?: string;
  messageAr?: string;
  messageEn?: string;
}

/**
 * Pure function for non-blocking instantaneous URL validation
 */
export function validateUrlInline(
  url: string,
  platform: PlatformType,
  lang: Language = 'ar'
): InlineUrlValidationResult {
  const trimmed = url.trim();
  if (!trimmed) return { status: 'EMPTY' };

  const dict = getPublisherDictionary(lang);
  const arDict = getPublisherDictionary('ar');
  const enDict = getPublisherDictionary('en');

  const check = sanitizeAndVerifyOutboundUrl(trimmed, platform);
  if (!check.isValid) {
    if (check.violationType === 'INVALID_SCHEME') {
      return {
        status: 'INVALID_PROTOCOL',
        message: dict.urlInvalidProtocolMsg,
        messageAr: arDict.urlInvalidProtocolMsg,
        messageEn: enDict.urlInvalidProtocolMsg,
      };
    }
    if (check.violationType === 'SHORTENER_BLOCKED') {
      return {
        status: 'SHORTENER_BLOCKED',
        message: dict.urlShortenerBlockedMsg,
        messageAr: arDict.urlShortenerBlockedMsg,
        messageEn: enDict.urlShortenerBlockedMsg,
      };
    }
    const localizedMismatch = `${dict.urlDomainMismatchMsg} (${platform})`;
    return {
      status: 'DOMAIN_MISMATCH',
      message: lang === 'ar' ? check.errorAr || localizedMismatch : localizedMismatch,
      messageAr: check.errorAr || `${arDict.urlDomainMismatchMsg} (${platform})`,
      messageEn: `${enDict.urlDomainMismatchMsg} (${platform})`,
    };
  }

  return {
    status: 'VALID',
    message: dict.urlValidMsg,
    messageAr: arDict.urlValidMsg,
    messageEn: enDict.urlValidMsg,
  };
}
