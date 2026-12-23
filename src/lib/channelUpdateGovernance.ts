import { z } from 'zod';
import {
  ContinentCode,
  CrisisNatureType,
  FieldProofType,
  GeopoliticalRegionCode,
  Language,
  PlatformType,
  Publisher,
  PublisherEntityType,
  SafeChannelField,
  SensitiveChannelField,
} from '../types';
import { PLATFORMS_REGISTRY } from './geoData';
import { getCanonicalChannelUrl, sanitizeAndVerifyOutboundUrl } from './outboundSecurity';
import { SAFE_CHANNEL_FIELDS, SENSITIVE_CHANNEL_FIELDS, sanitizeChannelText } from './channelFieldConstants';
import { getPublisherDictionary } from './i18n/publisher';

export {
  CHANNEL_PROPOSALS_STORAGE_KEY,
  buildChannelUpdateProposal,
  applyChannelProposalDecision,
  readChannelUpdateProposals,
  writeChannelUpdateProposals,
} from './channelProposalStore';
export { SENSITIVE_CHANNEL_FIELDS, SAFE_CHANNEL_FIELDS };

export interface ChannelEditDraft {
  name: string;
  platform: PlatformType;
  externalUrl: string;
  contactEmail: string;
  contactPhone: string;
  entityType: PublisherEntityType;
  fieldProofType: FieldProofType;
  evidenceLink: string;
  description: string;
  location: string;
  countryName: string;
  continent: ContinentCode | '';
  geopoliticalRegion: GeopoliticalRegionCode | '';
  crisisNature: CrisisNatureType | '';
  evidenceNotes: string;
  monetizationNeedsNote: string;
  justification: string;
}

const VALID_PLATFORMS = new Set<string>(PLATFORMS_REGISTRY.map((p) => p.type));

function sanitizeText(value: string): string {
  return sanitizeChannelText(value, 2000);
}

export function buildDraftFromPublisher(publisher: Publisher): ChannelEditDraft {
  return {
    name: publisher.name || '',
    platform: publisher.platform || 'Telegram',
    externalUrl: publisher.externalUrl || '',
    contactEmail: publisher.contactEmail || '',
    contactPhone: publisher.contactPhone || '',
    entityType: publisher.entityType || 'INDIVIDUAL_CREATOR',
    fieldProofType: publisher.fieldProofType || 'GEO_VIDEO',
    evidenceLink: publisher.evidenceLinks?.[0] || '',
    description: publisher.description || '',
    location: publisher.location || '',
    countryName: publisher.countryName || '',
    continent: publisher.continent || '',
    geopoliticalRegion: publisher.geopoliticalRegion || '',
    crisisNature: publisher.crisisNature || '',
    evidenceNotes: publisher.evidenceNotes || '',
    monetizationNeedsNote: publisher.monetizationNeedsNote || '',
    justification: '',
  };
}

export interface ChannelDiffClassification {
  safePatch: Partial<Publisher>;
  hasSafeChanges: boolean;
  changedSensitiveFields: SensitiveChannelField[];
  currentSnapshot: Partial<Pick<Publisher, SensitiveChannelField>>;
  proposedSensitiveChanges: Partial<Pick<Publisher, SensitiveChannelField>>;
  hasSensitiveChanges: boolean;
}

export function classifyChannelEditDiff(
  current: Publisher,
  cleaned: ChannelEditDraft
): ChannelDiffClassification {
  const safePatch: Partial<Publisher> = {};
  let hasSafeChanges = false;

  const checkSafe = <K extends SafeChannelField>(field: K, nextVal: Publisher[K], curVal: Publisher[K]) => {
    if ((nextVal ?? '') !== (curVal ?? '')) {
      safePatch[field] = nextVal;
      hasSafeChanges = true;
    }
  };

  checkSafe('description', cleaned.description, current.description);
  checkSafe('location', cleaned.location, current.location);
  checkSafe('countryName', cleaned.countryName || undefined, current.countryName || '');
  checkSafe('continent', cleaned.continent || undefined, current.continent);
  checkSafe('geopoliticalRegion', cleaned.geopoliticalRegion || undefined, current.geopoliticalRegion);
  checkSafe('crisisNature', cleaned.crisisNature || undefined, current.crisisNature);
  checkSafe('evidenceNotes', cleaned.evidenceNotes || undefined, current.evidenceNotes || '');
  checkSafe('monetizationNeedsNote', cleaned.monetizationNeedsNote || undefined, current.monetizationNeedsNote || '');

  const changedSensitiveFields: SensitiveChannelField[] = [];
  const currentSnapshot: Partial<Pick<Publisher, SensitiveChannelField>> = {};
  const proposedSensitiveChanges: Partial<Pick<Publisher, SensitiveChannelField>> = {};

  const recordSensitive = <K extends SensitiveChannelField>(
    field: K,
    nextVal: Publisher[K],
    curVal: Publisher[K]
  ) => {
    const curNorm = Array.isArray(curVal) ? JSON.stringify(curVal) : String(curVal ?? '');
    const nextNorm = Array.isArray(nextVal) ? JSON.stringify(nextVal) : String(nextVal ?? '');
    if (curNorm !== nextNorm) {
      changedSensitiveFields.push(field);
      currentSnapshot[field] = curVal;
      proposedSensitiveChanges[field] = nextVal;
    }
  };

  recordSensitive('name', cleaned.name, current.name);
  recordSensitive('platform', cleaned.platform, current.platform);
  recordSensitive('externalUrl', cleaned.externalUrl, current.externalUrl);
  recordSensitive('contactEmail', cleaned.contactEmail, current.contactEmail);
  recordSensitive('contactPhone', cleaned.contactPhone, current.contactPhone);
  recordSensitive('entityType', cleaned.entityType, current.entityType || 'INDIVIDUAL_CREATOR');
  recordSensitive('fieldProofType', cleaned.fieldProofType, current.fieldProofType || 'GEO_VIDEO');

  const currentEvidence = (current.evidenceLinks || []).filter(Boolean);
  const extraEvidence = currentEvidence.slice(1);
  const nextEvidence = Array.from(
    new Set(cleaned.evidenceLink ? [cleaned.evidenceLink, ...extraEvidence] : extraEvidence)
  );
  recordSensitive('evidenceLinks', nextEvidence, currentEvidence);

  return {
    safePatch,
    hasSafeChanges,
    changedSensitiveFields,
    currentSnapshot,
    proposedSensitiveChanges,
    hasSensitiveChanges: changedSensitiveFields.length > 0,
  };
}

export interface ChannelDraftValidationResult {
  success: boolean;
  cleanedDraft?: ChannelEditDraft;
  diff?: ChannelDiffClassification;
  fieldErrors: Record<string, string>;
  firstError?: string;
}

export function validateChannelEditDraft(
  draft: ChannelEditDraft,
  current: Publisher,
  allPublishers: Publisher[],
  isAr: boolean,
  lang?: Language
): ChannelDraftValidationResult {
  const dict = getPublisherDictionary(lang, isAr);
  const schema = z
    .object({
      name: z
        .string()
        .transform(sanitizeText)
        .pipe(z.string().min(2, dict.editErrNameMin).max(120, dict.editErrNameMax)),
      platform: z.string().refine((val) => VALID_PLATFORMS.has(val), dict.editErrPlatform),
      externalUrl: z.string().trim().min(1, dict.editErrUrlRequired),
      contactEmail: z.string().trim(),
      contactPhone: z.string().transform(sanitizeText),
      location: z
        .string()
        .transform(sanitizeText)
        .pipe(z.string().min(2, dict.editErrLocationRequired).max(120, dict.editErrLocationMax)),
      description: z
        .string()
        .transform(sanitizeText)
        .pipe(z.string().min(10, dict.editErrDescMin).max(1000, dict.editErrDescMax)),
      evidenceLink: z.string().trim(),
      evidenceNotes: z.string().transform(sanitizeText).pipe(z.string().max(500)),
      monetizationNeedsNote: z.string().transform(sanitizeText).pipe(z.string().max(300)),
      countryName: z.string().transform(sanitizeText),
      justification: z.string().transform(sanitizeText),
    })
    .superRefine((val, ctx) => {
      if (!val.contactEmail && !val.contactPhone) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contactEmail'],
          message: dict.editErrContactRequired,
        });
      }
      if (val.contactEmail && !z.string().email().safeParse(val.contactEmail).success) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['contactEmail'],
          message: dict.editErrEmailInvalid,
        });
      }
      const urlCheck = sanitizeAndVerifyOutboundUrl(val.externalUrl, val.platform as PlatformType);
      if (!urlCheck.isValid || !urlCheck.safeUrl) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['externalUrl'],
          message: lang === 'ar' || (!lang && isAr) ? urlCheck.errorAr || dict.editErrUrlCheck : dict.editErrUrlCheck,
        });
      } else {
        const incomingCanonical =
          urlCheck.canonicalUrl || getCanonicalChannelUrl(urlCheck.safeUrl!, val.platform as PlatformType);
        const duplicate = allPublishers.some(
          (p) =>
            p.id !== current.id &&
            getCanonicalChannelUrl(p.externalUrl, p.platform) === incomingCanonical
        );
        if (duplicate) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['externalUrl'],
            message: dict.editErrDuplicateUrl,
          });
        }
      }
      if (val.evidenceLink) {
        const evCheck = sanitizeAndVerifyOutboundUrl(val.evidenceLink);
        if (!evCheck.isValid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['evidenceLink'],
            message: lang === 'ar' || (!lang && isAr) ? evCheck.errorAr || dict.editErrEvidenceUrl : dict.editErrEvidenceUrl,
          });
        }
      }
    });

  const parsed = schema.safeParse(draft);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] || '_form');
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return { success: false, fieldErrors, firstError: parsed.error.issues[0]?.message };
  }

  const safeExternalUrl =
    sanitizeAndVerifyOutboundUrl(parsed.data.externalUrl, parsed.data.platform as PlatformType).safeUrl ||
    parsed.data.externalUrl;
  const safeEvidenceUrl = parsed.data.evidenceLink
    ? sanitizeAndVerifyOutboundUrl(parsed.data.evidenceLink).safeUrl || parsed.data.evidenceLink
    : '';

  const cleanedDraft: ChannelEditDraft = {
    ...draft,
    name: parsed.data.name,
    platform: parsed.data.platform as PlatformType,
    externalUrl: safeExternalUrl,
    contactEmail: parsed.data.contactEmail,
    contactPhone: parsed.data.contactPhone,
    location: parsed.data.location,
    description: parsed.data.description,
    evidenceLink: safeEvidenceUrl,
    evidenceNotes: parsed.data.evidenceNotes,
    monetizationNeedsNote: parsed.data.monetizationNeedsNote,
    countryName: parsed.data.countryName,
    justification: parsed.data.justification,
  };

  const diff = classifyChannelEditDiff(current, cleanedDraft);
  if (diff.hasSensitiveChanges && cleanedDraft.justification.length < 5) {
    const msg = dict.editErrJustification;
    return {
      success: false,
      fieldErrors: { justification: msg },
      firstError: msg,
    };
  }

  return { success: true, cleanedDraft, diff, fieldErrors: {} };
}
