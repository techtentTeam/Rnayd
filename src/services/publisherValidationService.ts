import { Publisher } from '../types';
import {
  PublisherFormData,
  FormCleanData,
} from './publisherEntityBuilder';
import {
  UNALLOWED_SHORTENERS,
  PLATFORM_DOMAIN_MAP,
} from './publisherUrlSecurity';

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
  isAr: boolean
): FormValidationResult {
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
      error: isAr
        ? 'يرجى استيفاء اسم القناة والرابط الإلكتروني بشكل صحيح'
        : 'Please fill channel name and URL correctly',
    };
  }

  if (!locationClean) {
    return {
      isValid: false,
      error: isAr
        ? 'يرجى إدخال التحديد الجغرافي للميدان (الموقع) لربطه بمنظومة التوثيق'
        : 'Geographic location is required for field verification',
    };
  }

  if (!emailClean && !phoneClean) {
    return {
      isValid: false,
      error: isAr
        ? 'إجباري: يرجى إدخال وسيلة تواصل معتمدة واحدة على الأقل (البريد الإلكتروني أو رقم الهاتف)'
        : 'Required: At least one contact method (Email or Phone) is mandatory',
    };
  }

  // 2. HTTPS Security Protocol Verification
  if (!urlClean.toLowerCase().startsWith('https://')) {
    return {
      isValid: false,
      error: isAr
        ? 'خطأ بروتوكول الأمان: يُشترط استخدام رابط مشفر وآمن يبدأ بـ HTTPS'
        : 'Security protocol error: Must use secure HTTPS URL',
    };
  }

  // 3. Deceptive / Shortened Link Protocol Check
  const isShortened = UNALLOWED_SHORTENERS.some((s) => urlClean.toLowerCase().includes(s));
  if (isShortened) {
    return {
      isValid: false,
      error: isAr
        ? 'خطأ في جودة الرابط: يُحظر استخدام روابط إعادة التوجيه المختصرة (مثل bit.ly)، يرجى إدخال رابط القناة المباشر'
        : 'Direct channel URL required. Shortened/redirect URLs are prohibited.',
    };
  }

  // 4. Platform-to-URL Address Alignment Verification
  const targetPlatformDomains = PLATFORM_DOMAIN_MAP[formData.platform];
  if (targetPlatformDomains) {
    try {
      const parsedUrl = new URL(urlClean);
      const host = parsedUrl.hostname.toLowerCase();
      const matchesPlatform = targetPlatformDomains.some(
        (d) => host === d || host.endsWith('.' + d)
      );
      if (!matchesPlatform) {
        return {
          isValid: false,
          error: isAr
            ? `خطأ انتحال العناوين وتطابق النطاق: الرابط المُدخل لا ينتمي للنطاق الرسمي لمنصة (${formData.platform}). يرجى إدخال رابط معتمد وصحيح.`
            : `Address mismatch error: The entered URL does not belong to the official domain of (${formData.platform}). Please enter a verified official address.`,
        };
      }
    } catch {
      return {
        isValid: false,
        error: isAr
          ? 'خطأ في بنية العنوان: الرابط المُدخل غير صالح برمجياً'
          : 'URL format error: The provided address is syntactically invalid',
      };
    }
  }

  // 5. Duplicate URL Check
  const existingUrlDuplicate = publishers.some(
    (p) => p.externalUrl.toLowerCase() === urlClean.toLowerCase()
  );
  if (existingUrlDuplicate) {
    return {
      isValid: false,
      error: isAr
        ? 'تنبيه الحوكمة: هذا الرابط مسجل مسبقاً في قاعدة بيانات القنوات الميدانية'
        : 'Governance Alert: This channel URL is already registered in the database.',
    };
  }

  // 6. Anti-Farming Channel Quota Check (Max 3 channels per owner identity / email / phone)
  const ownerId = formData.ownerIdentityId?.trim();
  const publisherChannelsCount = publishers.filter(
    (p) =>
      (ownerId && p.ownerIdentityId === ownerId) ||
      (emailClean && p.contactEmail?.toLowerCase() === emailClean.toLowerCase()) ||
      (phoneClean && p.contactPhone === phoneClean)
  ).length;

  if (publisherChannelsCount >= 3) {
    return {
      isValid: false,
      error: isAr
        ? 'تنبيه سقف القنوات: تم تجاوز الحد الأقصى المسموح به للقنوات لكل ناشر (3 قنوات كحد أقصى)'
        : 'Channel Quota Limit: Maximum 3 registered channels allowed per publisher.',
    };
  }

  // 7. Optional Field Evidence Link Validation (Protocol 12)
  const evidenceLinkClean = formData.evidenceLink?.trim() || '';
  if (evidenceLinkClean) {
    if (!evidenceLinkClean.toLowerCase().startsWith('https://')) {
      return {
        isValid: false,
        error: isAr
          ? 'خطأ في رابط الإثبات الميداني: يُشترط استخدام رابط آمن يبدأ بـ HTTPS'
          : 'Evidence link must start with secure HTTPS',
      };
    }
    const isEvidenceShortened = UNALLOWED_SHORTENERS.some((s) =>
      evidenceLinkClean.toLowerCase().includes(s)
    );
    if (isEvidenceShortened) {
      return {
        isValid: false,
        error: isAr
          ? 'خطأ في رابط الإثبات الميداني: يُحظر استخدام الروابط المختصرة في إثباتات الميدان'
          : 'Shortened links are prohibited in field evidence',
      };
    }
  }

  return {
    isValid: true,
    error: null,
    cleanData: {
      name: nameClean,
      url: urlClean,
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
