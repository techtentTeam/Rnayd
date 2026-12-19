import type { Express, Response } from 'express';
import {
  AuthenticatedRequest,
  requireGovernanceRoles,
} from './governanceAuth.ts';
import type { UserRole } from '../shared/types.ts';
import {
  validateContentSupporterQuickEdit,
  validateSupporterMediaProfile,
} from '../shared/profileSchemas.ts';
import {
  redactDirectoryProfiles,
  redactProfileForPublicViewer,
} from './ghostModeRedactor.ts';
import {
  formatETag,
  isIfNoneMatchSatisfied,
  V1SovereignStore,
  v1Store,
} from './v1Store.ts';
import { registerV1ProposalRoutes } from './v1ProposalRoutes.ts';
import { VerificationQueueStore, verificationQueueStore } from './verificationQueueStore.ts';

const ALL_AUTHENTICATED_ROLES: readonly UserRole[] = [
  'SUPPORTER',
  'CONTENT_SUPPORTER',
  'PUBLISHER',
  'CELEBRITY',
  'ADMIN',
  'AUDITOR',
];

function sanitizeText(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}

function resolveSessionProfileId(session: NonNullable<AuthenticatedRequest['authSession']>, requestedId?: string): string {
  if (requestedId && session.role === 'ADMIN') {
    return sanitizeText(requestedId, 80) || `${session.role.toLowerCase()}-default`;
  }
  if (session.recipientId && session.recipientId.trim()) {
    return session.recipientId.trim().slice(0, 80);
  }
  return `${session.role.toLowerCase()}-default`;
}

function sendVersionConflict(
  res: Response,
  statusCode: 409 | 412,
  currentVersion: number,
  currentETag: string,
  message: string
) {
  res.setHeader('ETag', currentETag);
  return res.status(statusCode).json({
    error: 'VERSION_CONFLICT',
    message,
    currentVersion,
    currentETag,
    ssotReference: 'SOVP-V1-CONCURRENCY-001',
  });
}

export function registerV1Routes(
  app: Express,
  store: V1SovereignStore = v1Store,
  queueStore: VerificationQueueStore = verificationQueueStore
): void {
  app.get(
    '/api/v1/profile/me',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-PROFILE-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const requestedId = typeof req.query.profileId === 'string' ? req.query.profileId : undefined;
      const profileId = resolveSessionProfileId(session, requestedId);
      const profile = store.getOrInitProfile(profileId, session.role);
      const etag = formatETag(profile.version);

      res.setHeader('ETag', etag);
      res.setHeader('Cache-Control', 'private, no-cache');

      if (isIfNoneMatchSatisfied(req.header('if-none-match'), profile.version)) {
        return res.status(304).end();
      }

      return res.json({
        status: 'ok',
        profile,
        version: profile.version,
        etag,
        ghostPublicPreview: redactProfileForPublicViewer(profile, {
          lang: req.query.lang === 'en' ? 'en' : 'ar',
        }),
      });
    }
  );

  app.put(
    '/api/v1/profile/me',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-PROFILE-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const profileId = resolveSessionProfileId(
        session,
        typeof body.profileId === 'string' ? body.profileId : undefined
      );
      const isAr = body.lang !== 'en';
      const validationMode =
        body.mode === 'quick_edit' || (session.role === 'CONTENT_SUPPORTER' && !body.platform)
          ? 'quick_edit'
          : 'full_media';

      let validatedPatch: Record<string, unknown> = {};
      if (validationMode === 'quick_edit') {
        const result = validateContentSupporterQuickEdit(body, isAr);
        if (!result.success || !result.data) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: result.firstError || 'Invalid profile fields.',
            fieldErrors: result.fieldErrors,
          });
        }
        validatedPatch = {
          name: result.data.name,
          email: result.data.email,
          titleRole: result.data.titleRole,
          mainRegion: result.data.mainRegion,
          ...(session.role === 'CONTENT_SUPPORTER' ? { isGuest: false } : {}),
          ...(Array.isArray(body.supportedChannelIds)
            ? { supportedChannelIds: body.supportedChannelIds.map((id: unknown) => sanitizeText(id, 64)).filter(Boolean) }
            : {}),
          ...(Array.isArray(body.frozenChannelIds)
            ? { frozenChannelIds: body.frozenChannelIds.map((id: unknown) => sanitizeText(id, 64)).filter(Boolean) }
            : {}),
        };
      } else {
        const result = validateSupporterMediaProfile(body, isAr);
        if (!result.success || !result.data) {
          return res.status(400).json({
            error: 'VALIDATION_ERROR',
            message: result.firstError || 'Invalid profile fields.',
            fieldErrors: result.fieldErrors,
          });
        }
        validatedPatch = {
          ...result.data,
          avatar: sanitizeText(body.avatar, 500) || undefined,
          country: sanitizeText(body.country, 80) || undefined,
          supporterCategory: sanitizeText(body.supporterCategory, 80) || undefined,
          sponsoredPublisherIds: Array.isArray(body.sponsoredPublisherIds)
            ? body.sponsoredPublisherIds.map((id: unknown) => sanitizeText(id, 64)).filter(Boolean)
            : undefined,
        };
      }

      if (typeof body.isGhostMode === 'boolean') {
        validatedPatch.isGhostMode = body.isGhostMode;
      }
      if (typeof body.aliasName === 'string') {
        validatedPatch.aliasName = sanitizeText(body.aliasName, 60);
      }

      const updateRes = store.updateProfileWithLock(profileId, session.role, validatedPatch, {
        ifMatchHeader: req.header('if-match'),
        expectedVersion: body.expectedVersion,
      });

      if (!updateRes.ok) {
        return sendVersionConflict(
          res,
          updateRes.conflict.statusCode || 412,
          updateRes.conflict.currentVersion,
          updateRes.conflict.currentETag,
          'Profile version mismatch. Refresh latest ETag before saving.'
        );
      }

      const etag = formatETag(updateRes.profile.version);
      res.setHeader('ETag', etag);
      return res.json({
        status: 'updated',
        profile: updateRes.profile,
        version: updateRes.profile.version,
        etag,
        ghostPublicPreview: redactProfileForPublicViewer(updateRes.profile, {
          lang: isAr ? 'ar' : 'en',
        }),
      });
    }
  );

  app.patch(
    '/api/v1/profile/ghost-mode',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-GHOST-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      if (typeof body.isGhostMode !== 'boolean') {
        return res.status(400).json({
          error: 'INVALID_GHOST_MODE_PAYLOAD',
          message: 'isGhostMode must be a boolean.',
        });
      }

      const profileId = resolveSessionProfileId(
        session,
        typeof body.profileId === 'string' ? body.profileId : undefined
      );
      const result = store.setGhostModeWithLock(
        profileId,
        session.role,
        body.isGhostMode,
        typeof body.aliasName === 'string' ? body.aliasName : undefined,
        {
          ifMatchHeader: req.header('if-match'),
          expectedVersion: body.expectedVersion,
        }
      );

      if (!result.ok) {
        return sendVersionConflict(
          res,
          result.conflict.statusCode || 412,
          result.conflict.currentVersion,
          result.conflict.currentETag,
          'Ghost Mode update rejected due to concurrent version conflict.'
        );
      }

      const etag = formatETag(result.profile.version);
      res.setHeader('ETag', etag);
      return res.json({
        status: 'ok',
        isGhostMode: result.profile.isGhostMode,
        version: result.profile.version,
        etag,
        profile: result.profile,
        ghostPublicPreview: redactProfileForPublicViewer(result.profile),
      });
    }
  );

  app.get('/api/v1/profile/public/:id', (req, res) => {
    const profile = store.getProfile(req.params.id);
    if (!profile) {
      return res.status(404).json({
        error: 'PROFILE_NOT_FOUND',
        message: 'Public profile not found.',
      });
    }

    const etag = formatETag(profile.version);
    res.setHeader('ETag', etag);
    res.setHeader('Cache-Control', 'public, no-cache');
    if (isIfNoneMatchSatisfied(req.header('if-none-match'), profile.version)) {
      return res.status(304).end();
    }

    const lang = req.query.lang === 'en' ? 'en' : 'ar';
    return res.json({
      status: 'ok',
      profile: redactProfileForPublicViewer(profile, { lang }),
      version: profile.version,
      etag,
    });
  });

  app.get('/api/v1/profile/directory', (req, res) => {
    const lang = req.query.lang === 'en' ? 'en' : 'ar';
    const publicCandidates = store.listAllProfiles().filter((p) => p.role !== 'CONTENT_SUPPORTER');
    const profiles = redactDirectoryProfiles(publicCandidates, { lang });
    return res.json({
      status: 'ok',
      total: profiles.length,
      profiles,
    });
  });

  app.get(
    '/api/v1/profile/stopwatch',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-STOPWATCH-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const profileId = resolveSessionProfileId(
        session,
        typeof req.query.profileId === 'string' ? req.query.profileId : undefined
      );
      const profile = store.getProfile(profileId);
      const stats = profile?.stopwatchStats || {
        completedSessions: 0,
        totalDonatedMinutes: 0,
      };
      res.setHeader('Cache-Control', 'no-store');
      return res.json({
        status: 'ok',
        stats,
      });
    }
  );

  app.post(
    '/api/v1/profile/stopwatch',
    requireGovernanceRoles(ALL_AUTHENTICATED_ROLES, { ssotReference: 'SOVP-V1-STOPWATCH-001' }),
    (req: AuthenticatedRequest, res) => {
      const session = req.authSession!;
      const body = req.body && typeof req.body === 'object' ? req.body : {};
      const sessionMinutes = Number(body.sessionMinutes);
      if (!Number.isFinite(sessionMinutes) || sessionMinutes < 1 || sessionMinutes > 240) {
        return res.status(400).json({
          error: 'INVALID_STOPWATCH_SESSION',
          message: 'sessionMinutes must be between 1 and 240.',
        });
      }
      const profileId = resolveSessionProfileId(
        session,
        typeof body.profileId === 'string' ? body.profileId : undefined
      );
      const stats = store.recordStopwatchSession(profileId, session.role, {
        sessionMinutes,
        targetPublisherId:
          typeof body.targetPublisherId === 'string' ? sanitizeText(body.targetPublisherId, 80) : undefined,
        targetPublisherName:
          typeof body.targetPublisherName === 'string' ? sanitizeText(body.targetPublisherName, 120) : undefined,
        targetPublisherPlatform:
          typeof body.targetPublisherPlatform === 'string'
            ? sanitizeText(body.targetPublisherPlatform, 40)
            : undefined,
      });
      return res.json({
        status: 'ok',
        stats,
      });
    }
  );

  registerV1ProposalRoutes(app, store, queueStore);
}
