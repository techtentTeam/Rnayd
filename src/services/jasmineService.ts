import { JasmineCelebrity, JasmineOEmbedResult } from '../types';
import { apiAdapter } from './apiAdapter';
import {
  INITIAL_GUIDANCE_NOTES,
  AVAILABLE_PUBLISHER_CHANNELS,
  type OneWayGuidanceNote,
  type PublisherChannelOption,
} from '../data/seed/jasmineSeedData';

export {
  INITIAL_GUIDANCE_NOTES,
  AVAILABLE_PUBLISHER_CHANNELS,
  type OneWayGuidanceNote,
  type PublisherChannelOption,
};

export interface AdoptedChannelSupport {
  channelId: string;
  channelName: string;
  supportTypes: {
    isGodfather: boolean;
    isOrientation: boolean;
    isMentorship: boolean;
    isCoCreation: boolean;
  };
}

export interface AdoptionDurationPolicy {
  type: 'SUBSCRIBER_TARGET' | 'TIME_BOUND' | 'MILESTONE_BASED' | 'PERMANENT';
  subscriberTargetCount?: number;
  durationMonths?: number;
  milestoneDescription?: string;
}

export interface ReciprocalSynergySettings {
  enableCrossPromotion: boolean;
  enableHumanitarianVideoLink: boolean;
}

export interface JasmineStep2Data {
  channelDurationPolicies: Record<string, AdoptionDurationPolicy>;
  communicationPref: {
    allowOneWayNotes: boolean;
    allowExternalContactRequest: boolean;
  };
  reciprocalSynergy: ReciprocalSynergySettings;
  humanitarianPledgeAgreed: boolean;
}

export interface JasmineOnboardingData {
  celebrityName: string;
  titleRole: string;
  platform: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo';
  videoUrl: string;
  humanitarianPledgeAgreed: boolean;
  humanitarianStatement: string;
  endorsedCampaign: string;
  isAnonymous?: boolean;
  aliasName?: string;
  step1: {
    adoptedChannels: AdoptedChannelSupport[];
  };
  step2: JasmineStep2Data;
  step3: {
    supportVideoUrl: string;
  };
}

export interface JasmineVideoLink {
  id: string;
  celebrityId: string;
  rawUrl: string;
  embedUrl: string;
  fallbackUrl: string;
  platform: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo';
  title?: string;
  thumbnailUrl?: string;
  isValidated: boolean;
  submissionDate: string;
  isActive: boolean;
}

export interface JasmineVideoArchiveItem {
  id: string;
  celebrityId: string;
  rawUrl: string;
  platform: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo';
  submissionDate: string;
  archivedAt: string;
}

export const WHITELIST_REGEX = {
  YOUTUBE: /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/,
  TIKTOK: /tiktok\.com\/(?:@[\w.-]+\/video\/|v\/|embed\/)(\d+)/,
  INSTAGRAM: /instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/,
  FACEBOOK: /(?:facebook\.com|fb\.watch)\/(?:watch\/\?v=\d+|.+?\/videos\/\d+|\d+)/,
  X: /(?:twitter\.com|x\.com)\/(?:[\w]+)\/status\/(\d+)/,
  VIMEO: /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/,
};

export const sanitizeAndValidateUrl = (rawUrl: string): { isSafe: boolean; sanitizedUrl: string } => {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isSafe: false, sanitizedUrl: '' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { isSafe: false, sanitizedUrl: '' };
  }

  try {
    let urlToParse = trimmed;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      urlToParse = `https://${trimmed}`;
    }
    const parsedUrl = new URL(urlToParse);

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return { isSafe: false, sanitizedUrl: '' };
    }

    const allowedDomains = [
      'youtube.com',
      'www.youtube.com',
      'youtu.be',
      'www.youtube-nocookie.com',
      'tiktok.com',
      'www.tiktok.com',
      'instagram.com',
      'www.instagram.com',
      'facebook.com',
      'www.facebook.com',
      'fb.watch',
      'twitter.com',
      'www.twitter.com',
      'x.com',
      'www.x.com',
      'vimeo.com',
      'www.vimeo.com',
      'player.vimeo.com',
    ];

    const host = parsedUrl.hostname.toLowerCase();
    const isDomainAllowed = allowedDomains.some((d) => host === d || host.endsWith('.' + d));

    return {
      isSafe: isDomainAllowed,
      sanitizedUrl: isDomainAllowed ? parsedUrl.toString() : '',
    };
  } catch {
    return { isSafe: false, sanitizedUrl: '' };
  }
};

export const parseAndValidateJasmineVideo = (
  rawUrl: string
): {
  isValid: boolean;
  platform?: 'YouTube' | 'TikTok' | 'Instagram' | 'Facebook' | 'X' | 'Vimeo';
  embedUrl?: string;
  fallbackUrl?: string;
  videoId?: string;
  error?: string;
} => {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { isValid: false };
  }

  const { isSafe, sanitizedUrl } = sanitizeAndValidateUrl(rawUrl);
  if (!isSafe || !sanitizedUrl) {
    return {
      isValid: false,
      error: 'الرابط غير آمن أو ينتمي لمنصة غير معتمدة بالقائمة البيضاء (YouTube, TikTok, Instagram, Facebook, X, Vimeo).',
    };
  }

  const ytMatch = sanitizedUrl.match(WHITELIST_REGEX.YOUTUBE);
  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      isValid: true,
      platform: 'YouTube',
      videoId,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&enablejsapi=1`,
      fallbackUrl: `https://www.youtube.com/watch?v=${videoId}`,
    };
  }

  const ttMatch = sanitizedUrl.match(WHITELIST_REGEX.TIKTOK);
  if (ttMatch && ttMatch[1]) {
    const videoId = ttMatch[1];
    return {
      isValid: true,
      platform: 'TikTok',
      videoId,
      embedUrl: `https://www.tiktok.com/embed/v2/${videoId}`,
      fallbackUrl: sanitizedUrl,
    };
  }

  const igMatch = sanitizedUrl.match(WHITELIST_REGEX.INSTAGRAM);
  if (igMatch && igMatch[1]) {
    const shortcode = igMatch[1];
    return {
      isValid: true,
      platform: 'Instagram',
      videoId: shortcode,
      embedUrl: `https://www.instagram.com/p/${shortcode}/embed`,
      fallbackUrl: sanitizedUrl,
    };
  }

  if (WHITELIST_REGEX.FACEBOOK.test(sanitizedUrl)) {
    return {
      isValid: true,
      platform: 'Facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(sanitizedUrl)}&show_text=false`,
      fallbackUrl: sanitizedUrl,
    };
  }

  const xMatch = sanitizedUrl.match(WHITELIST_REGEX.X);
  if (xMatch && xMatch[1]) {
    const tweetId = xMatch[1];
    return {
      isValid: true,
      platform: 'X',
      videoId: tweetId,
      embedUrl: `https://platform.twitter.com/embed/Tweet.html?id=${tweetId}`,
      fallbackUrl: sanitizedUrl,
    };
  }

  const vimeoMatch = sanitizedUrl.match(WHITELIST_REGEX.VIMEO);
  if (vimeoMatch && vimeoMatch[1]) {
    const videoId = vimeoMatch[1];
    return {
      isValid: true,
      platform: 'Vimeo',
      videoId,
      embedUrl: `https://player.vimeo.com/video/${videoId}?dnt=1`,
      fallbackUrl: sanitizedUrl,
    };
  }

  return {
    isValid: false,
    error: 'الرابط غير مدعوم. يرجى إدخال رابط معتمد من إحدى المنصات الست (يوتيوب، تيك توك، إنستغرام، فيسبوك، X، فيميو).',
  };
};

/**
 * Fetches verified metadata via SSRF-safe server oEmbed proxy (/api/jasmine/oembed).
 * Fails honestly with { verified: false } if unavailable or auth-gated — never fabricates stock thumbnails or titles.
 */
export async function fetchJasmineOEmbedMetadata(rawUrl: string): Promise<JasmineOEmbedResult> {
  const parsed = parseAndValidateJasmineVideo(rawUrl);
  if (!parsed.isValid || !parsed.platform) {
    return {
      verified: false,
      reason: 'INVALID_URL',
      error: parsed.error,
    };
  }

  const targetUrl = parsed.fallbackUrl || rawUrl.trim();
  try {
    const res = await fetch(`/api/jasmine/oembed?url=${encodeURIComponent(targetUrl)}`);
    if (!res.ok) {
      return {
        verified: false,
        provider: parsed.platform,
        reason: `HTTP_${res.status}`,
      };
    }
    const data = (await res.json()) as JasmineOEmbedResult;
    return {
      verified: Boolean(data.verified),
      provider: data.provider || parsed.platform,
      canonicalUrl: data.canonicalUrl,
      title: data.title,
      authorName: data.authorName,
      thumbnailUrl: data.thumbnailUrl,
      reason: data.reason,
    };
  } catch {
    return {
      verified: false,
      provider: parsed.platform,
      reason: 'OEMBED_UNAVAILABLE',
    };
  }
}

export const archiveAndUpdateJasmineLink = (
  celebrity: JasmineCelebrity,
  newRawUrl: string
): { updatedCelebrity: JasmineCelebrity; archivedEntry?: JasmineVideoArchiveItem } => {
  const parsed = parseAndValidateJasmineVideo(newRawUrl);
  if (!parsed.isValid || !parsed.embedUrl) {
    throw new Error(parsed.error || 'الرابط غير صالح');
  }

  const archiveItem: JasmineVideoArchiveItem = {
    id: `arch-${Date.now()}`,
    celebrityId: celebrity.id,
    rawUrl: celebrity.videoUrl,
    platform: parsed.platform || 'YouTube',
    submissionDate: celebrity.date || new Date().toISOString().split('T')[0],
    archivedAt: new Date().toISOString(),
  };

  const updatedCelebrity: JasmineCelebrity = {
    ...celebrity,
    videoUrl: newRawUrl,
    videoThumbnail:
      parsed.platform === 'YouTube' && parsed.videoId
        ? `https://img.youtube.com/vi/${parsed.videoId}/hqdefault.jpg`
        : '',
    date: new Date().toISOString().split('T')[0],
  };

  return { updatedCelebrity, archivedEntry: archiveItem };
};

const APPROVED_EXTERNAL_PLATFORMS = [
  'youtube.com',
  'youtu.be',
  'vimeo.com',
  'rumble.com',
  't.me',
  'telegram.org',
  'instagram.com',
  'tiktok.com',
  'twitter.com',
  'x.com',
  'facebook.com',
];

export function sanitizeExternalUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    let urlToParse = trimmed;
    if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      urlToParse = `https://${trimmed}`;
    }
    const parsedUrl = new URL(urlToParse);
    if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
      return null;
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    const isApproved = APPROVED_EXTERNAL_PLATFORMS.some(
      (domain) => hostname === domain || hostname.endsWith('.' + domain)
    );
    return isApproved ? parsedUrl.toString() : null;
  } catch {
    return null;
  }
}

export async function syncJasmineEndorsementToVault(
  celebrityId: string,
  celebrityName: string,
  endorsedCampaign?: string,
  isGhostMode?: boolean
) {
  return await apiAdapter.syncJasmineToVault({
    celebrityId,
    celebrityName,
    endorsedCampaign,
    isGhostMode,
  });
}
