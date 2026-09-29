import { describe, it, expect } from 'vitest';
import {
  validateUrlInline,
  getPlatformPlaceholder,
  suggestLocationFromCountry,
  calculateProfileCompleteness,
  buildRegisteredPublisher,
  validatePublisherForm,
  INITIAL_PUBLISHER_FORM_DATA,
  PublisherFormData,
  sanitizeAndVerifyOutboundUrl,
} from '../publisherValidationService';
import { Publisher } from '../../types';

describe('Publisher Validation & Security Services Suite', () => {
  describe('publisherUrlSecurity (Inline URL Validation & Domain Guard)', () => {
    it('returns EMPTY for empty or whitespace URL', () => {
      expect(validateUrlInline('', 'YouTube')).toEqual({ status: 'EMPTY' });
      expect(validateUrlInline('   ', 'Telegram')).toEqual({ status: 'EMPTY' });
    });

    it('rejects URLs lacking secure https:// protocol', () => {
      const res = validateUrlInline('http://youtube.com/@channel', 'YouTube');
      expect(res.status).toBe('INVALID_PROTOCOL');
      expect(res.messageAr).toContain('https://');
    });

    it('blocks deceptive shortener links', () => {
      const res = validateUrlInline('https://bit.ly/my-channel', 'Telegram');
      expect(res.status).toBe('SHORTENER_BLOCKED');
    });

    it('detects domain mismatches for selected platform', () => {
      const res = validateUrlInline('https://instagram.com/my_page', 'YouTube');
      expect(res.status).toBe('DOMAIN_MISMATCH');
      expect(res.messageAr).toContain('YouTube');
    });

    it('accepts verified official platform domains', () => {
      const res = validateUrlInline('https://youtube.com/@gaza_voice', 'YouTube');
      expect(res.status).toBe('VALID');
      expect(res.messageAr).toBe('رابط رسمي مشفر ومعتمد ومطابق للمنصة');
    });

    it('returns valid placeholder for platforms', () => {
      expect(getPlatformPlaceholder('YouTube')).toBe('https://youtube.com/@your_channel');
      expect(getPlatformPlaceholder('Telegram')).toBe('https://t.me/your_channel');
    });
  });

  describe('publisherEntityBuilder (Completeness & Entity Generation)', () => {
    it('formats suggested location based on country', () => {
      expect(suggestLocationFromCountry('فلسطين', '')).toBe('فلسطين - ');
      expect(suggestLocationFromCountry('فلسطين', 'فلسطين - خانيونس')).toBe('فلسطين - خانيونس');
    });

    it('calculates profile completeness correctly', () => {
      const score = calculateProfileCompleteness({
        name: 'قناة الأمل',
        url: 'https://t.me/hope',
        email: 'test@example.com',
        phone: '+970599123456',
        location: 'غزة',
        description: 'تغطية إعلامية حية لأوضاع الميدان في غزة',
        evidenceLink: 'https://proof.example.com/field-doc',
      });
      // 40 (base) + 15 (location) + 15 (email) + 10 (phone) + 10 (desc > 15) + 10 (evidenceLink) = 100
      expect(score).toBe(100);
    });

    it('builds a compliant registered publisher entity', () => {
      const form: PublisherFormData = {
        ...INITIAL_PUBLISHER_FORM_DATA,
        name: 'قناة نور الميدان',
        externalUrl: 'https://t.me/nour_field',
        location: 'فلسطين - غزة',
      };
      const pub = buildRegisteredPublisher(
        form,
        {
          name: form.name,
          url: form.externalUrl,
          email: 'publisher@test.org',
          phone: '+970599000000',
          location: form.location,
          description: 'تغطية إنسانية',
        },
        true,
        'بانتظار التحقق'
      );
      expect(pub.name).toBe('قناة نور الميدان');
      expect(pub.status).toBe('PENDING');
      expect(pub.lifecycleStage).toBe('VERIFICATION_PENDING');
      expect(pub.verificationLevel).toBe('BASIC');
      expect(pub.dataCompletenessScore).toBeGreaterThanOrEqual(50);
    });
  });

  describe('validatePublisherForm (Sovereign Business Rules)', () => {
    it('rejects empty name or URL', () => {
      const res = validatePublisherForm(INITIAL_PUBLISHER_FORM_DATA, [], true);
      expect(res.isValid).toBe(false);
      expect(res.error).toBe('يرجى استيفاء اسم القناة والرابط الإلكتروني بشكل صحيح');
    });

    it('rejects duplicate external URLs in database', () => {
      const form: PublisherFormData = {
        ...INITIAL_PUBLISHER_FORM_DATA,
        name: 'قناة مكررة',
        externalUrl: 'https://t.me/duplicate_channel',
        location: 'فلسطين - غزة',
        email: 'dup@test.org',
      };
      const existing = [{
        id: 'pub-1',
        externalUrl: 'https://t.me/duplicate_channel',
      }] as unknown as Publisher[];

      const res = validatePublisherForm(form, existing, true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('هذا الرابط مسجل مسبقاً');
    });

    it('enforces 3-channel quota per owner', () => {
      const form: PublisherFormData = {
        ...INITIAL_PUBLISHER_FORM_DATA,
        name: 'قناة رابعة',
        externalUrl: 'https://t.me/channel_4',
        location: 'فلسطين - غزة',
        email: 'owner@test.org',
        ownerIdentityId: 'owner-xyz',
      };
      const existing = [
        { id: '1', externalUrl: 'https://t.me/ch1', ownerIdentityId: 'owner-xyz' },
        { id: '2', externalUrl: 'https://t.me/ch2', ownerIdentityId: 'owner-xyz' },
        { id: '3', externalUrl: 'https://t.me/ch3', ownerIdentityId: 'owner-xyz' },
      ] as unknown as Publisher[];

      const res = validatePublisherForm(form, existing, true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('تم تجاوز الحد الأقصى');
    });
  });

  describe('SOVP-SEC-OUTBOUND-URL-INTEGRITY-002: Sovereign 6-Invariant Link Sanitizer', () => {
    it('approves legitimate platform URLs and canonicalizes them', () => {
      const res = sanitizeAndVerifyOutboundUrl('https://youtube.com/@gaza_relief', 'YouTube');
      expect(res.isValid).toBe(true);
      expect(res.safeUrl).toBe('https://youtube.com/@gaza_relief');
      expect(res.canonicalUrl).toBe('https://youtube.com/@gaza_relief');
    });

    it('rejects schemes other than https: (e.g. http:, javascript:, data:)', () => {
      expect(sanitizeAndVerifyOutboundUrl('http://youtube.com/@test', 'YouTube').violationType).toBe('INVALID_SCHEME');
      expect(sanitizeAndVerifyOutboundUrl('javascript:alert(1)', 'YouTube').violationType).toBe('INVALID_SCHEME');
      expect(sanitizeAndVerifyOutboundUrl('data:text/html,hack', 'YouTube').violationType).toBe('INVALID_SCHEME');
    });

    it('intercepts and blocks embedded credentials (userinfo phishing)', () => {
      const res = sanitizeAndVerifyOutboundUrl('https://admin:pass123@youtube.com/@channel', 'YouTube');
      expect(res.isValid).toBe(false);
      expect(res.violationType).toBe('CREDENTIALS_FORBIDDEN');
    });

    it('blocks non-standard ports (internal network SSRF protection)', () => {
      const res = sanitizeAndVerifyOutboundUrl('https://youtube.com:8080/@channel', 'YouTube');
      expect(res.isValid).toBe(false);
      expect(res.violationType).toBe('NON_STANDARD_PORT');
    });

    it('detects and blocks open redirect patterns (e.g., /redirect?q=, l.php)', () => {
      const res1 = sanitizeAndVerifyOutboundUrl('https://youtube.com/redirect?q=https://evil.com', 'YouTube');
      expect(res1.isValid).toBe(false);
      expect(res1.violationType).toBe('OPEN_REDIRECT_SUSPECTED');

      const res2 = sanitizeAndVerifyOutboundUrl('https://facebook.com/l.php?u=https://phishing.site', 'Facebook');
      expect(res2.isValid).toBe(false);
      expect(res2.violationType).toBe('OPEN_REDIRECT_SUSPECTED');
    });

    it('purges tracking and telemetry parameters (privacy shield)', () => {
      const dirtyUrl = 'https://youtube.com/@channel?utm_source=ad&fbclid=xyz123&si=tracker&normalParam=keepMe';
      const res = sanitizeAndVerifyOutboundUrl(dirtyUrl, 'YouTube');
      expect(res.isValid).toBe(true);
      expect(res.safeUrl).not.toContain('utm_source');
      expect(res.safeUrl).not.toContain('fbclid');
      expect(res.safeUrl).not.toContain('si=');
      expect(res.safeUrl).toContain('normalParam=keepMe');
    });

    it('enforces platform domain alignment', () => {
      const res = sanitizeAndVerifyOutboundUrl('https://evil-site.com/@channel', 'YouTube');
      expect(res.isValid).toBe(false);
      expect(res.violationType).toBe('DOMAIN_MISMATCH');
    });
  });
});
