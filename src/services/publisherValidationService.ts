import { Language, Publisher } from '../types';
import {
  PublisherFormData,
  FormCleanData,
} from './publisherEntityBuilder';
import { sanitizeAndVerifyOutboundUrl } from './publisherUrlSecurity';
import { getPublisherDictionary } from '../lib/i18n/publisher';
import { getCanonicalChannelUrl } from '../lib/outboundSecurity';
import { canonicalizeEmail, normalizePhoneDigits } from '../lib/identityNormalization';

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
  category: 'FIELD_REPORTING',
  phone: '',
  email: '',
  continent: 'ASIA',
  geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
  crisisNature: 'WAR_CONFLICT',
  countryName: 'فلسطين',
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
  isAr: boolean,
  lang?: Language
): FormValidationResult {
  const pDict = getPublisherDictionary(lang, isAr);
  const nameClean = formData.name.trim();
  const urlClean = formData.externalUrl.trim();
  const emailClean = formData.email.trim();
  const phoneClean = formData.phone.trim();
  const descriptionClean = formData.description.trim();
  const rawLocation = formData.location.trim() || formData.countryName?.trim() || '';
  const locationClean = rawLocation.replace(/\s*-\s*$/, '').trim() || formData.countryName?.trim() || '';

  // 1. Mandatory Field Checks
  if (!nameClean || !urlClean) {
    return {
      isValid: false,
      error: pDict.valNameUrlRequired,
    };
  }

  if (!locationClean) {
    return {
      isValid: false,
      error: pDict.valLocationRequired,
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
        : lang === 'ar' || (!lang && isAr)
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
        error: lang === 'ar' || (!lang && isAr) ? evCheck.errorAr || pDict.valEvidenceHttps : pDict.valEvidenceHttps,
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
  if (
    errorCode === 'WEAK_PASSWORD' ||
    errorCode === 'COMMON_PASSWORD' ||
    errorCode === 'PASSWORD_TOO_LONG'
  ) {
    return t.csAuthErrPassword;
  }
  return t.csAuthErrServer;
}

export function mapPublisherV1RegisterError(
  errorCode: string | undefined,
  rawError: string | undefined,
  isAr: boolean,
  fallbackServerError: string,
  lang?: Language
): string {
  const pDict = getPublisherDictionary(lang, isAr);
  if (errorCode === 'CHANNEL_QUOTA_EXCEEDED') {
    return pDict.valV1QuotaReached;
  }
  if (errorCode === 'DUPLICATE_CHANNEL_URL') {
    return pDict.valV1DuplicateUrl;
  }
  return rawError || fallbackServerError;
}

export function loadPublisherFormDraft(storageKey: string): PublisherFormData {
  if (typeof window === 'undefined') return INITIAL_PUBLISHER_FORM_DATA;
  try {
    const raw = window.localStorage.getItem(storageKey);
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
    const { accountPassword: _omit, ...draftWithoutPwd } = data;
    window.localStorage.setItem(storageKey, JSON.stringify(draftWithoutPwd));
  } catch {
    // Ignore restricted local storage
  }
}
