import { PlatformType } from '../types';

/**
 * Platform URL Placeholder Templates
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export const PLATFORM_PLACEHOLDERS: Record<string, string> = {
  Telegram: 'https://t.me/your_channel',
  YouTube: 'https://youtube.com/@your_channel',
  TikTok: 'https://tiktok.com/@your_creator',
  Facebook: 'https://facebook.com/your_page',
  Instagram: 'https://instagram.com/your_handle',
  X: 'https://x.com/your_handle',
  WhatsApp: 'https://whatsapp.com/channel/your_channel_code',
  Twitch: 'https://twitch.tv/your_channel',
  Kick: 'https://kick.com/your_channel',
  Rumble: 'https://rumble.com/c/your_channel',
};

export function getPlatformPlaceholder(platform: PlatformType): string {
  return PLATFORM_PLACEHOLDERS[platform] || 'https://';
}

/**
 * Platform-to-URL Address Alignment Verification (Anti-Address-Spoofing Shield)
 */
export const PLATFORM_DOMAIN_MAP: Record<string, string[]> = {
  YouTube: ['youtube.com', 'youtu.be'],
  TikTok: ['tiktok.com'],
  Facebook: ['facebook.com', 'fb.watch', 'fb.com'],
  Instagram: ['instagram.com'],
  X: ['x.com', 'twitter.com'],
  Twitch: ['twitch.tv'],
  Kick: ['kick.com'],
  Rumble: ['rumble.com'],
  Telegram: ['t.me', 'telegram.me'],
  WhatsApp: ['whatsapp.com', 'chat.whatsapp.com'],
};

/**
 * Deceptive / Shortened Link Protocol Blacklist
 */
export const UNALLOWED_SHORTENERS: readonly string[] = [
  'bit.ly',
  'tinyurl.com',
  'is.gd',
  'cutt.ly',
  'buff.ly',
  't.co',
  'goo.gl',
  'shorturl.at',
];

export const OPEN_REDIRECT_PATTERNS: readonly string[] = [
  '/redirect',
  '/linkfilter',
  '/out',
  'l.php',
  'url=',
  'u=',
  'link=',
  'destination=',
  'target=',
];

export const TRACKING_PARAMS: readonly string[] = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'fbclid',
  'gclid',
  'ref',
  'ref_src',
  'si',
];

export interface OutboundVerificationResult {
  isValid: boolean;
  safeUrl?: string;
  canonicalUrl?: string;
  platform?: PlatformType;
  violationType?:
    | 'EMPTY'
    | 'MALFORMED'
    | 'INVALID_SCHEME'
    | 'CREDENTIALS_FORBIDDEN'
    | 'NON_STANDARD_PORT'
    | 'DOMAIN_MISMATCH'
    | 'SHORTENER_BLOCKED'
    | 'OPEN_REDIRECT_SUSPECTED';
  errorAr?: string;
}

/**
 * SSOT Sovereign 6-Invariant Outbound Link Sanitizer & Verifier
 * [SOVP-SEC-OUTBOUND-URL-INTEGRITY-002]
 * 1. Scheme Strict Enforcement: HTTPS only (no http, javascript, data)
 * 2. Credentials Purge: Disallow username/password in URL
 * 3. Port Enforcement: Standard 443 only (no internal ports like 8080)
 * 4. Domain & Platform Alignment: Official domain match and anti-shortener
 * 5. Open Redirect Pattern Shield: Disallow redirect paths (/redirect, l.php)
 * 6. Tracking Parameter Sanitization: Strip utm_*, fbclid, gclid, ref_src, si
 */
export function sanitizeAndVerifyOutboundUrl(
  rawUrl: string,
  expectedPlatform?: PlatformType
): OutboundVerificationResult {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { isValid: false, violationType: 'EMPTY', errorAr: 'الرابط فارغ.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { isValid: false, violationType: 'MALFORMED', errorAr: 'صيغة الرابط غير صالحة برمجياً.' };
  }

  // 1. Scheme Strict Enforcement (HTTPS Only)
  if (parsed.protocol !== 'https:') {
    return {
      isValid: false,
      violationType: 'INVALID_SCHEME',
      errorAr: 'يُحظر فتح أي بروتوكول غير مشفر. يُشترط حصراً https://',
    };
  }

  // 2. Embedded Credentials Purge (Anti-Phishing / Userinfo)
  if (parsed.username || parsed.password) {
    return {
      isValid: false,
      violationType: 'CREDENTIALS_FORBIDDEN',
      errorAr: 'يُمنع منعاً باتاً تضمين بيانات اعتماد أو أسماء مستخدمين داخل الرابط.',
    };
  }

  // 3. Port Strictness (Default 443 only)
  if (parsed.port && parsed.port !== '443') {
    return {
      isValid: false,
      violationType: 'NON_STANDARD_PORT',
      errorAr: 'المنافذ غير القياسية محظورة أمنياً لحماية شبكة الداعمين.',
    };
  }

  // 4. Domain & Platform Alignment
  const host = parsed.hostname.toLowerCase();
  const isShortened = UNALLOWED_SHORTENERS.some((s) => host === s || host.endsWith('.' + s));
  if (isShortened) {
    return {
      isValid: false,
      violationType: 'SHORTENER_BLOCKED',
      errorAr: 'الروابط المختصرة محظورة منعاً للتوجيه التمويهي.',
    };
  }

  if (expectedPlatform) {
    const allowedDomains = PLATFORM_DOMAIN_MAP[expectedPlatform];
    if (allowedDomains) {
      const isMatched = allowedDomains.some((d) => host === d || host.endsWith('.' + d));
      if (!isMatched) {
        return {
          isValid: false,
          violationType: 'DOMAIN_MISMATCH',
          errorAr: `النطاق (${host}) لا يطابق المنصة المعتمدة (${expectedPlatform}).`,
        };
      }
    }
  }

  // 5. Open Redirect Pattern Detection
  const pathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const hasOpenRedirect = OPEN_REDIRECT_PATTERNS.some((pattern) => pathAndQuery.includes(pattern));
  if (hasOpenRedirect) {
    return {
      isValid: false,
      violationType: 'OPEN_REDIRECT_SUSPECTED',
      errorAr: 'تم رصد نمط إعادة توجيه خارجي مشبوه في الرابط.',
    };
  }

  // 6. Normalization & Tracking Purge
  TRACKING_PARAMS.forEach((param) => {
    parsed.searchParams.delete(param);
  });

  const canonicalUrl = `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
  const safeUrl = parsed.toString();

  return {
    isValid: true,
    safeUrl,
    canonicalUrl,
    platform: expectedPlatform,
  };
}
