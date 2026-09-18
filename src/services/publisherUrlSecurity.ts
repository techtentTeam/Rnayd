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
