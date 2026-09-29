import { PlatformType } from '../types';
import {
  PLATFORM_PLACEHOLDERS,
  getPlatformPlaceholder,
  PLATFORM_DOMAIN_MAP,
  UNALLOWED_SHORTENERS,
  OPEN_REDIRECT_PATTERNS,
  TRACKING_PARAMS,
  OutboundVerificationResult,
  sanitizeAndVerifyOutboundUrl,
} from '../lib/outboundSecurity';

// Re-export SSOT for backward compatibility and Protocol 18/19 loose coupling
export {
  PLATFORM_PLACEHOLDERS,
  getPlatformPlaceholder,
  PLATFORM_DOMAIN_MAP,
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
  messageAr?: string;
  messageEn?: string;
}

/**
 * Pure function for non-blocking instantaneous URL validation
 */
export function validateUrlInline(url: string, platform: PlatformType): InlineUrlValidationResult {
  const trimmed = url.trim();
  if (!trimmed) return { status: 'EMPTY' };

  if (!trimmed.toLowerCase().startsWith('https://')) {
    return {
      status: 'INVALID_PROTOCOL',
      messageAr: 'يجب أن يبدأ الرابط بـ https:// المشفر والآمن',
      messageEn: 'URL must start with secure https://',
    };
  }

  const isShortened = UNALLOWED_SHORTENERS.some((s) => trimmed.toLowerCase().includes(s));
  if (isShortened) {
    return {
      status: 'SHORTENER_BLOCKED',
      messageAr: 'الروابط المختصرة التمويهية محظورة لحماية الداعمين',
      messageEn: 'Shortened redirect links are prohibited',
    };
  }

  const targetDomains = PLATFORM_DOMAIN_MAP[platform];
  if (targetDomains) {
    try {
      const parsed = new URL(trimmed);
      const host = parsed.hostname.toLowerCase();
      const matched = targetDomains.some((d) => host === d || host.endsWith('.' + d));
      if (!matched) {
        return {
          status: 'DOMAIN_MISMATCH',
          messageAr: `الرابط لا يطابق نطاق منصة (${platform}) الرسمي`,
          messageEn: `URL does not match official domain of (${platform})`,
        };
      }
    } catch {
      return {
        status: 'DOMAIN_MISMATCH',
        messageAr: 'صيغة الرابط غير صالحة برمجياً',
        messageEn: 'Invalid URL format',
      };
    }
  }

  return {
    status: 'VALID',
    messageAr: 'رابط رسمي مشفر ومعتمد ومطابق للمنصة',
    messageEn: 'Official verified secure domain',
  };
}
