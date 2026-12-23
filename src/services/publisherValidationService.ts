import { ContinentCode, Language, Publisher } from '../types';
import {
  PublisherFormData,
  FormCleanData,
  PendingPublisherSubmission,
} from './publisherEntityBuilder';
import { sanitizeAndVerifyOutboundUrl } from './publisherUrlSecurity';
import { getPublisherDictionary, resolvePublisherLang } from '../lib/i18n/publisher';
import { getCanonicalChannelUrl } from '../lib/outboundSecurity';
import { canonicalizeEmail, normalizePhoneDigits } from '../lib/identityNormalization';
import { getRegionsForContinent } from '../lib/geoData';

// Re-export modular URL security tools and entity builders for 100% backward compatibility
export * from './publisherUrlSecurity';
export * from './publisherEntityBuilder';

/**
 * Default empty state for the publisher registration form
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 */
export const INITIAL_PUBLISHER_FORM_DATA: PublisherFormData = {
  name: '',
  location: '',
  description: '',
  platform: 'Telegram',
  externalUrl: '',
  category: '',
  phone: '',
  email: '',
  continent: '',
  geopoliticalRegion: '',
  crisisNature: '',
  countryName: '',
  fieldProofType: 'GEO_VIDEO',
  evidenceLink: '',
  evidenceNotes: '',
  digitalHarmonyAccepted: false,
};

export interface FormValidationResult {
  isValid: boolean;
  error: string | null;
  cleanData?: FormCleanData;
}

/**
 * Validates the publisher form against sovereign verification rules:
 * 1. Mandatory Fields (Name, URL, Location, Contact)
 * 2. HTTPS Security Protocol
 * 3. Anti-Shortener Security Shield
 * 4. Platform Domain Alignment (Anti-Spoofing)
 * 5. Duplicate URL & Channel Quota (Max 3 channels)
 * 
 * Protocols: Protocol 18 (Decoupling), Protocol 88 (Resource Shield & SRP)
 */
export function validatePublisherForm(
  formData: PublisherFormData,
  publishers: Publisher[],
  isAr = true,
  lang?: Language
): FormValidationResult {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang);
  const nameClean = formData.name.trim();
  const urlClean = formData.externalUrl.trim();
  const emailClean = formData.email.trim();
  const phoneClean = formData.phone.trim();
  const descriptionClean = formData.description.trim();
  const rawLocation = formData.location.trim();
  const locationClean = rawLocation.replace(/\s*-\s*$/, '').trim();

  // 1. Mandatory Field Checks
  if (!nameClean || !urlClean) {
    return {
      isValid: false,
      error: pDict.valNameUrlRequired,
    };
  }

  const hasContinent = Boolean(formData.continent);
  const continentRegions = hasContinent
    ? getRegionsForContinent(formData.continent as ContinentCode)
    : [];
  const needsRegionAndCountry = continentRegions.length > 0;
  if (
    !hasContinent ||
    !formData.crisisNature ||
    (needsRegionAndCountry && (!formData.geopoliticalRegion || !formData.countryName?.trim()))
  ) {
    return {
      isValid: false,
      error: pDict.valGeoClassificationRequired,
    };
  }

  if (!locationClean) {
    return {
      isValid: false,
      error: pDict.valLocationRequired,
    };
  }

  const hasExplicitCategory =
    Boolean(formData.category) ||
    (formData.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE'
      ? Boolean(formData.humanitarianPrimaryCategoryId)
      : Boolean(formData.primaryCategoryId));
  if (!hasExplicitCategory) {
    return {
      isValid: false,
      error: pDict.valCategoryRequired,
    };
  }

  if (!emailClean && !phoneClean) {
    return {
      isValid: false,
      error: pDict.valContactRequired,
    };
  }

  // 2-4. Outbound URL Security Verification (HTTPS, anti-shortener, domain match, anti-homograph, anti-redirect)
  const urlCheck = sanitizeAndVerifyOutboundUrl(urlClean, formData.platform);
  if (!urlCheck.isValid || !urlCheck.safeUrl) {
    const errorMsg =
      urlCheck.violationType === 'INVALID_SCHEME'
        ? pDict.valUrlHttps
        : urlCheck.violationType === 'SHORTENER_BLOCKED'
        ? pDict.valUrlShortener
        : effectiveLang === 'ar'
        ? urlCheck.errorAr || `${pDict.valUrlDomainFailed} (${formData.platform}).`
        : `${pDict.valUrlDomainFailed} (${formData.platform}).`;
    return {
      isValid: false,
      error: errorMsg,
    };
  }
  const canonicalSafeUrl = urlCheck.safeUrl;

  // 5. Duplicate URL Check (canonicalized)
  const incomingCanonicalUrl =
    urlCheck.canonicalUrl || getCanonicalChannelUrl(canonicalSafeUrl, formData.platform);
  const existingUrlDuplicate = publishers.some(
    (p) => getCanonicalChannelUrl(p.externalUrl, p.platform) === incomingCanonicalUrl
  );
  if (existingUrlDuplicate) {
    return {
      isValid: false,
      error: pDict.valDuplicateUrl,
    };
  }

  // 6. Anti-Farming Channel Quota Check (Max 3 channels per owner identity / canonical email / phone)
  const ownerId = formData.ownerIdentityId?.trim();
  const normEmail = canonicalizeEmail(emailClean);
  const normPhone = normalizePhoneDigits(phoneClean);
  const publisherChannelsCount = publishers.filter(
    (p) =>
      (ownerId && p.ownerIdentityId === ownerId) ||
      (normEmail && canonicalizeEmail(p.contactEmail) === normEmail) ||
      (normPhone && normalizePhoneDigits(p.contactPhone) === normPhone)
  ).length;

  if (publisherChannelsCount >= 3) {
    return {
      isValid: false,
      error: pDict.valQuotaExceeded,
    };
  }

  // 7. Optional Field Evidence Link Validation (Protocol 12)
  const rawEvidenceLink = formData.evidenceLink?.trim() || '';
  let evidenceLinkClean = '';
  if (rawEvidenceLink) {
    const evCheck = sanitizeAndVerifyOutboundUrl(rawEvidenceLink);
    if (!evCheck.isValid || !evCheck.safeUrl) {
      return {
        isValid: false,
        error: effectiveLang === 'ar' ? evCheck.errorAr || pDict.valEvidenceHttps : pDict.valEvidenceHttps,
      };
    }
    evidenceLinkClean = evCheck.safeUrl;
  }

  // 8. Digital Harmony Agreement Signature Gate (Required before account activation)
  if (formData.digitalHarmonyAccepted !== true) {
    return {
      isValid: false,
      error: pDict.valHarmonyRequired,
    };
  }

  return {
    isValid: true,
    error: null,
    cleanData: {
      name: nameClean,
      url: canonicalSafeUrl,
      email: emailClean,
      phone: phoneClean,
      location: locationClean,
      description: descriptionClean,
      evidenceLink: evidenceLinkClean || undefined,
      fieldProofType: formData.fieldProofType,
      evidenceNotes: formData.evidenceNotes?.trim() || undefined,
    },
  };
}

export function resolvePublisherLoginEmail(rawQuery: string): string {
  const emailLower = rawQuery.trim().toLowerCase();
  if (!emailLower || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLower)) {
    return '';
  }
  return emailLower;
}

export function mapPublisherAuthError(
  errorCode: string | undefined,
  mode: 'LOGIN' | 'REGISTER',
  t: {
    authErrAccountLocked: string;
    authErrRateLimited: string;
    csAuthErrInvalidCreds: string;
    csAuthErrDuplicateEmail: string;
    csAuthErrPassword: string;
    authErrCommonPassword?: string;
    authErrPasswordTooLong?: string;
    csAuthErrServer: string;
  }
): string {
  if (errorCode === 'ACCOUNT_LOCKED') return t.authErrAccountLocked;
  if (errorCode === 'HTTP_429' || errorCode === 'Too Many Requests' || errorCode === 'RATE_LIMITED') {
    return t.authErrRateLimited;
  }
  if (mode === 'LOGIN') {
    return errorCode === 'INVALID_CREDENTIALS' ? t.csAuthErrInvalidCreds : t.csAuthErrServer;
  }
  if (errorCode === 'ACCOUNT_ALREADY_EXISTS') return t.csAuthErrDuplicateEmail;
  if (errorCode === 'COMMON_PASSWORD') return t.authErrCommonPassword || t.csAuthErrPassword;
  if (errorCode === 'PASSWORD_TOO_LONG') return t.authErrPasswordTooLong || t.csAuthErrPassword;
  if (errorCode === 'WEAK_PASSWORD') return t.csAuthErrPassword;
  return t.csAuthErrServer;
}

export function isRawMachineErrorToken(value?: string): boolean {
  const trimmed = value?.trim() || '';
  if (!trimmed) return true;
  return /^HTTP_\d{3}$/.test(trimmed) || /^[A-Z][A-Z0-9_]{2,}$/.test(trimmed);
}

export function sanitizeLocalizedServerError(
  rawError: string | undefined,
  localizedFallback: string
): string {
  const trimmed = rawError?.trim();
  if (!trimmed || isRawMachineErrorToken(trimmed)) {
    return localizedFallback;
  }
  return trimmed;
}

export function mapPublisherV1RegisterError(
  errorCode: string | undefined,
  rawError: string | undefined,
  isAr = true,
  fallbackServerError: string,
  lang?: Language
): string {
  const pDict = getPublisherDictionary(resolvePublisherLang(lang, isAr));
  if (errorCode === 'CHANNEL_QUOTA_EXCEEDED') {
    return pDict.valV1QuotaReached;
  }
  if (errorCode === 'DUPLICATE_CHANNEL_URL') {
    return pDict.valV1DuplicateUrl;
  }
  if (errorCode === 'NO_SESSION_TOKEN' || errorCode === 'NETWORK_FALLBACK') {
    return fallbackServerError;
  }
  return sanitizeLocalizedServerError(rawError, fallbackServerError);
}

export function isDefaultPublisherDraft(data: Omit<PublisherFormData, 'accountPassword'>): boolean {
  return (
    !data.name &&
    !data.location &&
    !data.description &&
    !data.externalUrl &&
    !data.phone &&
    !data.email &&
    !data.evidenceLink &&
    !data.evidenceNotes &&
    !data.ownerIdentityId &&
    !data.primaryCategoryId &&
    !data.humanitarianPrimaryCategoryId &&
    !data.digitalHarmonyAccepted &&
    data.platform === INITIAL_PUBLISHER_FORM_DATA.platform &&
    data.category === INITIAL_PUBLISHER_FORM_DATA.category &&
    data.continent === INITIAL_PUBLISHER_FORM_DATA.continent &&
    data.geopoliticalRegion === INITIAL_PUBLISHER_FORM_DATA.geopoliticalRegion &&
    data.crisisNature === INITIAL_PUBLISHER_FORM_DATA.crisisNature &&
    data.countryName === INITIAL_PUBLISHER_FORM_DATA.countryName &&
    data.fieldProofType === INITIAL_PUBLISHER_FORM_DATA.fieldProofType
  );
}

export function clearPublisherFormDraft(storageKey: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage?.removeItem(storageKey);
  } catch {
    // Ignore restricted session storage
  }
  try {
    window.localStorage?.removeItem(storageKey);
  } catch {
    // Ignore restricted local storage
  }
}

export function loadPublisherFormDraft(storageKey: string): PublisherFormData {
  if (typeof window === 'undefined') return INITIAL_PUBLISHER_FORM_DATA;
  try {
    window.localStorage?.removeItem(storageKey);
  } catch {
    // Purge legacy localStorage draft so PII does not survive across sessions on shared devices
  }
  try {
    const raw = window.sessionStorage?.getItem(storageKey);
    if (!raw) return INITIAL_PUBLISHER_FORM_DATA;
    const saved = JSON.parse(raw) as Partial<PublisherFormData>;
    const { accountPassword: _omit, ...safeSaved } = saved;
    return { ...INITIAL_PUBLISHER_FORM_DATA, ...safeSaved };
  } catch {
    return INITIAL_PUBLISHER_FORM_DATA;
  }
}

export function savePublisherFormDraft(storageKey: string, data: PublisherFormData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.removeItem(storageKey);
  } catch {
    // Ensure sensitive draft PII never persists in localStorage
  }
  try {
    const { accountPassword: _omit, ...draftWithoutPwd } = data;
    if (isDefaultPublisherDraft(draftWithoutPwd)) {
      window.sessionStorage?.removeItem(storageKey);
      return;
    }
    window.sessionStorage?.setItem(storageKey, JSON.stringify(draftWithoutPwd));
  } catch {
    // Ignore restricted session storage
  }
}

export const PUB_PENDING_SUBMISSION_KEY = 'noor_publisher_pending_submission_v1';

export function savePendingPublisherSubmission(
  submission: PendingPublisherSubmission,
  storageKey = PUB_PENDING_SUBMISSION_KEY
): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage?.setItem(storageKey, JSON.stringify(submission));
  } catch {
    // Ignore restricted session storage
  }
}

export function loadPendingPublisherSubmission(
  storageKey = PUB_PENDING_SUBMISSION_KEY
): PendingPublisherSubmission | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage?.getItem(storageKey);
    return raw ? (JSON.parse(raw) as PendingPublisherSubmission) : null;
  } catch {
    return null;
  }
}

export function clearPendingPublisherSubmission(storageKey = PUB_PENDING_SUBMISSION_KEY): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage?.removeItem(storageKey);
  } catch {
    // Ignore restricted session storage
  }
}
