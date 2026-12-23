import { PlatformType } from './types.ts';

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
  Vimeo: 'https://vimeo.com/your_channel',
  Substack: 'https://your_publication.substack.com',
  Bilibili: 'https://space.bilibili.com/your_id',
  WeChat: 'https://mp.weixin.qq.com/s/your_channel',
  Kuaishou: 'https://www.kuaishou.com/profile/your_id',
  LINEVOOM: 'https://linevoom.line.me/user/your_id',
  Aparat: 'https://www.aparat.com/your_channel',
  ShareChat: 'https://sharechat.com/profile/your_handle',
  Niconico: 'https://www.nicovideo.jp/user/your_id',
  Dailymotion: 'https://www.dailymotion.com/your_channel',
  Odysee: 'https://odysee.com/@your_channel',
  VKVideo: 'https://vkvideo.ru/@your_channel',
  Rutube: 'https://rutube.ru/channel/your_id',
  OKru: 'https://ok.ru/your_group',
  Dzen: 'https://dzen.ru/your_channel',
  Ayoba: 'https://ayoba.me/your_channel',
  Boomplay: 'https://www.boomplay.com/artists/your_id',
  Kwai: 'https://www.kwai.com/@your_creator',
  Globoplay: 'https://globoplay.globo.com/your_program',
};

export function getPlatformPlaceholder(platform: PlatformType): string {
  return PLATFORM_PLACEHOLDERS[platform] || 'https://';
}

/**
 * Platform-to-URL Address Alignment Verification (Anti-Address-Spoofing Shield)
 * Note: Website and federated PeerTube intentionally remain open-HTTPS without a fixed single host map.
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
  Vimeo: ['vimeo.com'],
  Substack: ['substack.com'],
  Bilibili: ['bilibili.com', 'b23.tv'],
  WeChat: ['weixin.qq.com', 'wechat.com', 'mp.weixin.qq.com'],
  Kuaishou: ['kuaishou.com', 'kwai.com'],
  LINEVOOM: ['linevoom.line.me', 'line.me'],
  Aparat: ['aparat.com'],
  ShareChat: ['sharechat.com'],
  Niconico: ['nicovideo.jp', 'nico.ms'],
  Dailymotion: ['dailymotion.com', 'dai.ly'],
  Odysee: ['odysee.com'],
  VKVideo: ['vkvideo.ru', 'vk.com'],
  Rutube: ['rutube.ru'],
  OKru: ['ok.ru'],
  Dzen: ['dzen.ru'],
  Ayoba: ['ayoba.me'],
  Boomplay: ['boomplay.com'],
  Kwai: ['kwai.com', 'kw.ai'],
  Globoplay: ['globoplay.globo.com', 'globo.com'],
};

export function hasOfficialPlatformDomainMap(platform: PlatformType): boolean {
  const domains = PLATFORM_DOMAIN_MAP[platform];
  return Array.isArray(domains) && domains.length > 0;
}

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
  'rb.gy',
  'lnkd.in',
  't.ly',
  'ow.ly',
  'rebrand.ly',
  'tiny.cc',
  'v.gd',
  'short.io',
  'bit.do',
  's.id',
  'bl.ink',
  'clk.sh',
];

export const OPEN_REDIRECT_PATTERNS: readonly string[] = [
  '/redirect',
  '/linkfilter',
  '/out',
  '/away',
  '/exit',
  '/attribution_link',
  'l.php',
  'away.php',
  'go.php',
  'url=',
  'u=',
  'link=',
  'destination=',
  'target=',
  'redirect_uri=',
  'redirect_url=',
  'return_to=',
  'goto=',
];

const OPEN_REDIRECT_SEGMENTS = new Set([
  'redirect',
  'linkfilter',
  'out',
  'away',
  'exit',
  'attribution_link',
  'l.php',
  'away.php',
  'go.php',
]);

const STRICT_REDIRECT_PARAM_KEYS = new Set([
  'url',
  'link',
  'destination',
  'dest',
  'target',
  'redirect',
  'redirect_uri',
  'redirect_url',
  'return_to',
  'goto',
]);

const URL_VALUED_REDIRECT_KEYS = new Set(['u', 'q', 'to', 'next', 'continue', 'return', 'r']);

function safeDecodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function hasOpenRedirectPattern(parsed: URL): boolean {
  const pathSegments = parsed.pathname.toLowerCase().split('/').filter(Boolean);
  if (pathSegments.some((seg) => OPEN_REDIRECT_SEGMENTS.has(seg))) {
    return true;
  }

  for (const [rawKey, rawVal] of parsed.searchParams.entries()) {
    const key = rawKey.trim().toLowerCase();
    if (STRICT_REDIRECT_PARAM_KEYS.has(key)) {
      return true;
    }
    if (URL_VALUED_REDIRECT_KEYS.has(key)) {
      const val = safeDecodeParam(rawVal).trim().toLowerCase();
      if (/^(?:https?:\/\/|\/\/|(?:javascript|data):)/i.test(val) || /https?(?::\/\/|%3a%2f%2f)/i.test(val)) {
        return true;
      }
    }
  }

  if (parsed.hash) {
    const hashDecoded = safeDecodeParam(parsed.hash).toLowerCase();
    if (/(?:^|[#&?])(?:url|u|q|to|redirect|redirect_uri|redirect_url|next|target|destination)=|https?:\/\//i.test(hashDecoded)) {
      return true;
    }
  }

  return false;
}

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
    | 'OPEN_REDIRECT_SUSPECTED'
    | 'HOMOGRAPH_SUSPECTED';
  errorAr?: string;
}

/**
 * SSOT Sovereign 6-Invariant Outbound Link Sanitizer & Verifier
 * [SOVP-SEC-OUTBOUND-URL-INTEGRITY-002]
 * 1. Scheme Strict Enforcement: HTTPS only (no http, javascript, data)
 * 2. Credentials Purge: Disallow username/password in URL
 * 3. Port Enforcement: Standard 443 only (no internal ports like 8080)
 * 4. Domain & Platform Alignment: Official domain match, anti-shortener & anti-homograph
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

  if (/[\s\\]/.test(trimmed)) {
    return {
      isValid: false,
      violationType: 'MALFORMED',
      errorAr: 'يحتوي الرابط على محارف أو مسافات غير صالحة برمجياً.',
    };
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

  // 4. Domain, Anti-Homograph & Platform Alignment
  const host = parsed.hostname.toLowerCase();
  if (host.split('.').some((label) => label.startsWith('xn--'))) {
    return {
      isValid: false,
      violationType: 'HOMOGRAPH_SUSPECTED',
      errorAr: 'تم رفض الرابط لاشتباه انتحال نطاق دولي مموّه (IDN Homograph).',
    };
  }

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
  if (hasOpenRedirectPattern(parsed)) {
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

  const canonicalUrl = buildCanonicalChannelUrl(parsed);
  const safeUrl = parsed.toString();

  return {
    isValid: true,
    safeUrl,
    canonicalUrl,
    platform: expectedPlatform,
  };
}

export function normalizeCanonicalChannelHost(hostname: string): string {
  let host = (hostname || '').trim().toLowerCase();
  host = host.replace(/^(?:www|m|mobile)\./, '');
  if (host === 'twitter.com') return 'x.com';
  if (host === 'telegram.me') return 't.me';
  if (host === 'fb.com') return 'facebook.com';
  return host;
}

export function buildCanonicalChannelUrl(parsed: URL): string {
  const normHost = normalizeCanonicalChannelHost(parsed.hostname);
  const collapsedPath = parsed.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '');
  const isWatchPath = collapsedPath.toLowerCase() === '/watch';
  const preserveCase = normHost === 'youtu.be' || isWatchPath;
  const finalPath = preserveCase ? collapsedPath : collapsedPath.toLowerCase();

  if (isWatchPath) {
    const videoId = parsed.searchParams.get('v')?.trim();
    if (videoId) {
      return `https://${normHost}/watch?v=${videoId}`;
    }
  }

  return `https://${normHost}${finalPath}`;
}

export function getCanonicalChannelUrl(rawUrl: string, expectedPlatform?: PlatformType): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';

  const verified = sanitizeAndVerifyOutboundUrl(trimmed, expectedPlatform);
  if (verified.isValid && verified.canonicalUrl) {
    return verified.canonicalUrl;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      const host = normalizeCanonicalChannelHost(parsed.hostname);
      const path = parsed.pathname.replace(/\/{2,}/g, '/').replace(/\/+$/, '').toLowerCase();
      return `${parsed.protocol}//${host}${path}`;
    }
  } catch {
    // Fallback below for malformed strings
  }

  return trimmed.replace(/\/+$/, '').toLowerCase();
}
