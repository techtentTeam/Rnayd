import type { Express } from 'express';
import type { UserRole } from '../shared/types.ts';
import {
  AuthenticatedRequest,
  requireGovernanceRoles,
} from './governanceAuth.ts';
import { createRateLimiter } from './rateLimiter.ts';
import {
  sovereignLedgerStore,
  SovereignLedgerStore,
} from './sovereignLedgerStore.ts';

const ALL_AUTHENTICATED_ROLES: readonly UserRole[] = [
  'SUPPORTER',
  'CONTENT_SUPPORTER',
  'PUBLISHER',
  'CELEBRITY',
  'ADMIN',
  'AUDITOR',
];

const YOUTUBE_RE = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|shorts\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
const VIMEO_RE = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/(?:[^\/]*)\/videos\/|album\/(?:\d+)\/video\/|video\/|)(\d+)/;
const TIKTOK_RE = /tiktok\.com\/(?:@[\w.-]+\/video\/|v\/|embed\/)(\d+)/;
const INSTAGRAM_RE = /instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/;
const FACEBOOK_RE = /(?:facebook\.com|fb\.watch)\/(?:watch\/\?v=\d+|.+?\/videos\/\d+|\d+)/;
const X_RE = /(?:twitter\.com|x\.com)\/(?:[\w]+)\/status\/(\d+)/;

const ALLOWED_VIDEO_HOSTS = new Set([
  'youtube.com', 'www.youtube.com', 'youtu.be', 'www.youtube-nocookie.com',
  'vimeo.com', 'www.vimeo.com', 'player.vimeo.com',
  'tiktok.com', 'www.tiktok.com',
  'instagram.com', 'www.instagram.com',
  'facebook.com', 'www.facebook.com', 'fb.watch',
  'twitter.com', 'www.twitter.com', 'x.com', 'www.x.com',
]);

const ALLOWED_THUMBNAIL_HOSTS = new Set([
  'i.ytimg.com', 'img.youtube.com', 'i.vimeocdn.com', 'vimeocdn.com',
]);

function isTrustedThumbnailUrl(rawUrl: unknown): string | undefined {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return undefined;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return undefined;
    const host = parsed.hostname.toLowerCase();
    if (
      ALLOWED_THUMBNAIL_HOSTS.has(host) ||
      host.endsWith('.vimeocdn.com') ||
      host.endsWith('.tiktokcdn.com') ||
      host.endsWith('.tiktokcdn-us.com') ||
      host.endsWith('.ytimg.com')
    ) {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function sanitizeText(value: unknown, maxLen = 300): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function resolveSessionProfileId(session: NonNullable<AuthenticatedRequest['authSession']>): string {
  if (session.recipientId && session.recipientId.trim()) {
    return session.recipientId.trim().slice(0, 80);
  }
  return `${session.role.toLowerCase()}-default`;
}

function toBoundedNonNegativeInt(val: unknown, max = 10_000_000): number {
  const num = Number(val);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.min(max, Math.round(num));
}

function resolveOEmbedTarget(rawUrl: string): {
  safe: boolean;
  provider?: 'YouTube' | 'Vimeo' | 'TikTok' | 'Instagram' | 'Facebook' | 'X';
  oembedEndpoint?: string;
  canonicalUrl?: string;
  authGated?: boolean;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return { safe: false };
  try {
    const normalized = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(normalized);
    if ((parsed.protocol !== 'https:' && parsed.protocol !== 'http:') || parsed.username || parsed.password || parsed.port) {
      return { safe: false };
    }
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_VIDEO_HOSTS.has(host)) return { safe: false };
    const canonical = parsed.toString();

    const yt = canonical.match(YOUTUBE_RE);
    if (yt?.[1]) {
      const watchUrl = `https://www.youtube.com/watch?v=${yt[1]}`;
      return {
        safe: true,
        provider: 'YouTube',
        canonicalUrl: watchUrl,
        oembedEndpoint: `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      };
    }
    const vm = canonical.match(VIMEO_RE);
    if (vm?.[1]) {
      const vimeoUrl = `https://vimeo.com/${vm[1]}`;
      return {
        safe: true,
        provider: 'Vimeo',
        canonicalUrl: vimeoUrl,
        oembedEndpoint: `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(vimeoUrl)}`,
      };
    }
    const tt = canonical.match(TIKTOK_RE);
    if (tt?.[1]) {
      return {
        safe: true,
        provider: 'TikTok',
        canonicalUrl: canonical,
        oembedEndpoint: `https://www.tiktok.com/oembed?url=${encodeURIComponent(canonical)}`,
      };
    }
    if (INSTAGRAM_RE.test(canonical)) return { safe: true, provider: 'Instagram', canonicalUrl: canonical, authGated: true };
    if (FACEBOOK_RE.test(canonical)) return { safe: true, provider: 'Facebook', canonicalUrl: canonical, authGated: true };
    if (X_RE.test(canonical)) return { safe: true, provider: 'X', canonicalUrl: canonical, authGated: true };
    return { safe: false };
  } catch {
    return { safe: false };
  }
}

export interface SovereignTrustRouteOptions {
  ledgerStore?: SovereignLedgerStore;
  fetchFn?: typeof fetch;
}

export function registerSovereignTrustRoutes(app: Express, options: SovereignTrustRouteOptions = {}): void {
  const store = options.ledgerStore || sovereignLedgerStore;
  const fetchFn = options.fetchFn || globalThis.fetch;

  app.get('/api/jasmine/oembed', createRateLimiter('visitRecord'), async (req, res) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
    const resolved = resolveOEmbedTarget(rawUrl);
    if (!resolved.safe || !resolved.provider) {
      return res.status(400).json({
        verified: false,
        error: 'INVALID_OR_UNSAFE_URL',
        reason: 'URL is invalid, uses a non-allowlisted host, or contains forbidden components.',
      });
    }

    if (resolved.authGated || !resolved.oembedEndpoint) {
      return res.json({
        verified: false,
        provider: resolved.provider,
        canonicalUrl: resolved.canonicalUrl,
        reason: 'PROVIDER_REQUIRES_AUTH_OR_UNSUPPORTED',
      });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    try {
      const upstream = await fetchFn(resolved.oembedEndpoint, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        redirect: 'error',
        signal: controller.signal,
      });

      if (!upstream.ok) {
        return res.json({
          verified: false,
          provider: resolved.provider,
          canonicalUrl: resolved.canonicalUrl,
          reason: 'OEMBED_UPSTREAM_REJECTED',
          upstreamStatus: upstream.status,
        });
      }

      const rawText = await upstream.text();
      if (rawText.length > 131072) {
        return res.json({ verified: false, provider: resolved.provider, reason: 'OEMBED_RESPONSE_TOO_LARGE' });
      }
      const data = JSON.parse(rawText) as Record<string, unknown>;
      return res.json({
        verified: true,
        provider: resolved.provider,
        canonicalUrl: resolved.canonicalUrl,
        title: sanitizeText(data.title, 200) || undefined,
        authorName: sanitizeText(data.author_name, 120) || undefined,
        thumbnailUrl: isTrustedThumbnailUrl(data.thumbnail_url),
      });
    } catch {
      return res.json({
        verified: false,
        provider: resolved.provider,
        canonicalUrl: resolved.canonicalUrl,
        reason: 'OEMBED_UNAVAILABLE',
      });
    } finally {
      clearTimeout(timeout);
    }
  });

  app.get(
    '/api/v1/vault',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-VAULT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const snapshot = store.getVaultSnapshot(profileId);
      return res.json({ status: 'ok', ...snapshot });
    }
  );

  app.post(
    '/api/v1/vault/certificates',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-VAULT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const title = sanitizeText(body.title, 200);
      const category = sanitizeText(body.category, 80);
      if (!title || !category) {
        return res.status(400).json({ error: 'INVALID_CERTIFICATE_PAYLOAD' });
      }
      const certificate = store.issueCertificate(profileId, {
        title,
        category,
        issuer: sanitizeText(body.issuer, 120) || undefined,
        type: sanitizeText(body.type, 60) || undefined,
        endorsedChannelId: sanitizeText(body.endorsedChannelId, 80) || undefined,
        isGhostMode: Boolean(body.isGhostMode),
      });
      return res.status(201).json({ status: 'ok', certificate });
    }
  );

  app.post(
    '/api/v1/vault/impact-report',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-VAULT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const result = store.recordImpactReport(profileId, {
        exporterIdentity: sanitizeText(body.exporterName, 120) || profileId,
        sponsoredCount: toBoundedNonNegativeInt(body.sponsoredCount, 10000),
        engagementHours: toBoundedNonNegativeInt(body.engagementHours),
        outboundVisits: toBoundedNonNegativeInt(body.outboundVisits, 100_000_000),
        autonomyGrowthPercent: Math.min(100, toBoundedNonNegativeInt(body.autonomyGrowthPercent, 100)),
        purityPercent: Math.min(100, toBoundedNonNegativeInt(body.purityPercent ?? 100, 100)),
        isGhostMode: Boolean(body.isGhostMode),
      });
      return res.json({ status: 'ok', ...result });
    }
  );

  app.post(
    '/api/v1/vault/archive',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-VAULT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const result = store.recordArchiveExport(profileId, Boolean(body.isGhostMode));
      return res.json({ status: 'ok', ...result });
    }
  );

  app.post(
    '/api/v1/vault/jasmine-sync',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-VAULT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const celebrityId = sanitizeText(body.celebrityId, 80);
      const celebrityName = sanitizeText(body.celebrityName, 160);
      if (!celebrityId || !celebrityName) {
        return res.status(400).json({ success: false, error: 'INVALID_JASMINE_SYNC_PAYLOAD' });
      }
      const synced = store.syncJasmineEndorsement(profileId, {
        celebrityId,
        celebrityName,
        endorsedCampaign: sanitizeText(body.endorsedCampaign, 200) || undefined,
        isGhostMode: Boolean(body.isGhostMode),
      });
      return res.json({
        status: 'ok',
        success: true,
        certificateId: synced.certificate.id,
        recordNo: synced.certificate.certificateNo,
        sealHash: synced.certificate.watermarkSeal,
        hmacSignature: synced.hmacSignature,
        certificate: synced.certificate,
        record: synced.record,
      });
    }
  );

  app.post(
    '/api/v1/covenant/seal',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-COVENANT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const sponsorType =
        body.sponsorType === 'PHANTOM_SOVEREIGN' ? 'PHANTOM_SOVEREIGN' : 'PUBLIC_CELEBRITY';
      const sponsorName = sanitizeText(body.sponsorName, 140);
      const articlesAccepted =
        body.articlesAccepted && typeof body.articlesAccepted === 'object'
          ? (body.articlesAccepted as Record<string, boolean>)
          : {};
      const acceptedValues = Object.values(articlesAccepted);
      if (!sponsorName || acceptedValues.length === 0 || acceptedValues.some((v) => v !== true)) {
        return res.status(400).json({ error: 'COVENANT_ACCEPTANCE_INCOMPLETE' });
      }
      const specialties = Array.isArray(body.specialties)
        ? body.specialties.map((s: unknown) => sanitizeText(s, 80)).filter(Boolean).slice(0, 12)
        : [];
      const covenant = store.sealCelebrityCovenant(profileId, {
        sponsorName,
        sponsorType,
        pseudonym: sanitizeText(body.pseudonym, 120) || undefined,
        organization: sanitizeText(body.organization, 140) || undefined,
        specialties,
        articlesAccepted,
      });
      return res.status(201).json({ status: 'ok', covenant });
    }
  );

  app.get(
    '/api/v1/covenant/me',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-COVENANT-001' }),
    (req: AuthenticatedRequest, res) => {
      const profileId = resolveSessionProfileId(req.authSession!);
      return res.json({ status: 'ok', covenant: store.getLatestCovenant(profileId) });
    }
  );

  app.get('/api/v1/vault/verify/:sealHash', (req, res) => {
    const sealHash = sanitizeText(req.params.sealHash, 80);
    if (!sealHash) return res.status(400).json({ valid: false, error: 'MISSING_SEAL_HASH' });
    return res.json(store.verifySeal(sealHash));
  });
}
