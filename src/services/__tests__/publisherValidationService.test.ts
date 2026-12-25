import { describe, it, expect } from 'vitest';
import {
  validateUrlInline,
  getPlatformPlaceholder,
  suggestLocationFromCountry,
  calculateProfileCompleteness,
  calculateDraftReadiness,
  buildRegisteredPublisher,
  validatePublisherForm,
  mapPublisherAuthError,
  INITIAL_PUBLISHER_FORM_DATA,
  PublisherFormData,
  sanitizeAndVerifyOutboundUrl,
} from '../publisherValidationService';
import { Publisher } from '../../types';

const VALID_GEO = {
  continent: 'AFRICA' as const,
  geopoliticalRegion: 'NORTH_AFRICA_NILE' as const,
  countryName: 'السودان',
  crisisNature: 'FAMINE_FOOD_CRISIS' as const,
  category: 'HUMANITARIAN_AID' as const,
};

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
        ...VALID_GEO,
        name: 'قناة نور الميدان',
        externalUrl: 'https://t.me/nour_field',
        location: 'الخرطوم - الميدان',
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
      const form: PublisherFormData = { ...INITIAL_PUBLISHER_FORM_DATA, ...VALID_GEO, name: 'قناة مكررة', description: 'وصف ميداني موثق للقناة الإنسانية لاختبار منع التكرار.', externalUrl: 'https://t.me/duplicate_channel', location: 'الخرطوم', email: 'dup@test.org' };
      const existing = [{ id: 'pub-1', externalUrl: 'https://t.me/duplicate_channel' }] as unknown as Publisher[];
      const res = validatePublisherForm(form, existing, true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('هذا الرابط مسجل مسبقاً');
    });

    it('enforces 3-channel quota per owner', () => {
      const form: PublisherFormData = { ...INITIAL_PUBLISHER_FORM_DATA, ...VALID_GEO, name: 'قناة رابعة', description: 'وصف ميداني موثق للقناة الإنسانية لاختبار سقف القنوات.', externalUrl: 'https://t.me/channel_4', location: 'الخرطوم', email: 'owner@test.org', ownerIdentityId: 'owner-xyz' };
      const existing = [
        { id: '1', externalUrl: 'https://t.me/ch1', ownerIdentityId: 'owner-xyz' },
        { id: '2', externalUrl: 'https://t.me/ch2', ownerIdentityId: 'owner-xyz' },
        { id: '3', externalUrl: 'https://t.me/ch3', ownerIdentityId: 'owner-xyz' },
      ] as unknown as Publisher[];
      const res = validatePublisherForm(form, existing, true);
      expect(res.isValid).toBe(false);
      expect(res.error).toContain('تم تجاوز الحد الأقصى');
    });

    it('blocks account activation when Digital Harmony Agreement is unsigned', () => {
      const unsignedForm: PublisherFormData = { ...INITIAL_PUBLISHER_FORM_DATA, ...VALID_GEO, name: 'قناة الشفافية', description: 'وصف ميداني موثق للقناة الإنسانية لاختبار ميثاق التناغم.', externalUrl: 'https://t.me/transparency_ch', location: 'الخرطوم', email: 'pub@transparency.org', digitalHarmonyAccepted: false };
      const resAr = validatePublisherForm(unsignedForm, [], true);
      expect(resAr.isValid).toBe(false);
      expect(resAr.error).toContain('ميثاق التناغم الرقمي');
      const resEn = validatePublisherForm(unsignedForm, [], false);
      expect(resEn.isValid).toBe(false);
      expect(resEn.error).toContain('Digital Harmony Agreement');
    });

    it('approves registration and records digital signature metadata once signed', () => {
      const signedForm: PublisherFormData = { ...INITIAL_PUBLISHER_FORM_DATA, ...VALID_GEO, name: 'قناة التناغم الميداني', description: 'وصف ميداني موثق للقناة الإنسانية لاختبار الاعتماد الرسمي.', externalUrl: 'https://t.me/harmony_field', location: 'الخرطوم', email: 'harmony@field.org', digitalHarmonyAccepted: true };

      const res = validatePublisherForm(signedForm, [], true);
      expect(res.isValid).toBe(true);
      expect(res.cleanData).toBeDefined();

      const pub = buildRegisteredPublisher(signedForm, res.cleanData!, true, 'بانتظار التحقق');
      expect(pub.digitalHarmonyAccepted).toBe(true);
      expect(pub.harmonyAgreementSignedAt).toBeTruthy();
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

    it('rejects IDN punycode homograph domains and backslash smuggling', () => {
      const punycodeRes = sanitizeAndVerifyOutboundUrl('https://xn--youtbe-9ya.com/@channel', 'YouTube');
      expect(punycodeRes.isValid).toBe(false);
      expect(punycodeRes.violationType).toBe('HOMOGRAPH_SUSPECTED');

      const backslashRes = sanitizeAndVerifyOutboundUrl('https://youtube.com\\@evil.com', 'YouTube');
      expect(backslashRes.isValid).toBe(false);
      expect(backslashRes.violationType).toBe('MALFORMED');
    });

    it('allows validateUrlInline URLs whose query/path contain shortener substrings without matching host', () => {
      const res = validateUrlInline('https://youtube.com/watch?v=test_tco_channel', 'YouTube');
      expect(res.status).toBe('VALID');
    });

    it('blocks embedded credentials and non-standard ports in validatePublisherForm and strips tracking params', () => {
      const baseForm = {
        ...VALID_GEO,
        name: 'قناة التحقق الميداني',
        location: 'الخرطوم - بحري',
        description: 'تغطية إنسانية وميدانية موثقة لخدمة العائلات المتضررة في الميدان.',
        platform: 'YouTube' as const,
        externalUrl: 'https://user:secret@youtube.com/@field_channel',
        phone: '',
        email: 'field@example.org',
        evidenceLink: '',
        digitalHarmonyAccepted: true,
      };
      const credCheck = validatePublisherForm(baseForm, [], true);
      expect(credCheck.isValid).toBe(false);

      const portCheck = validatePublisherForm(
        { ...baseForm, externalUrl: 'https://youtube.com:8443/@field_channel' },
        [],
        true
      );
      expect(portCheck.isValid).toBe(false);

      const badEvidence = validatePublisherForm(
        {
          ...baseForm,
          externalUrl: 'https://youtube.com/@field_channel?utm_source=fb&si=abc123',
          evidenceLink: 'https://youtube.com:9000/proof',
        },
        [],
        true
      );
      expect(badEvidence.isValid).toBe(false);

      const cleanCheck = validatePublisherForm(
        {
          ...baseForm,
          externalUrl: 'https://youtube.com/@field_channel?utm_source=fb&si=abc123',
        },
        [],
        true
      );
      expect(cleanCheck.isValid).toBe(true);
      expect(cleanCheck.cleanData?.url).toBe('https://youtube.com/@field_channel');
    });

    it('never fabricates placeholder contactPhone/contactEmail in buildRegisteredPublisher and builds V1 registration payload', async () => {
      const { buildRegisteredPublisher, toRegisterPublisherV1Payload } = await import(
        '../publisherEntityBuilder'
      );
      const form = {
        name: 'مبادرة العون المستقل',
        location: 'خانيونس - الجنوب',
        description: 'توثيق ميداني إنساني مستقل لجهود الإغاثة في خانيونس.',
        platform: 'YouTube' as const,
        externalUrl: 'https://youtube.com/@khan_younis_aid',
        category: 'HUMANITARIAN_AID' as const,
        phone: '',
        email: '',
        digitalHarmonyAccepted: true,
      };
      const clean = {
        name: form.name,
        url: form.externalUrl,
        email: '',
        phone: '',
        location: form.location,
        description: form.description,
      };
      const pub = buildRegisteredPublisher(form, clean, true, 'قيد التحقق');
      expect(pub.contactPhone).toBe('');
      expect(pub.contactEmail).toBe('');

      const v1Payload = toRegisterPublisherV1Payload(form, clean);
      expect(v1Payload.externalUrl).toBe('https://youtube.com/@khan_younis_aid');
      expect(v1Payload.contactEmail).toBeUndefined();
      expect(v1Payload.contactPhone).toBeUndefined();
      expect(v1Payload.digitalHarmonyAccepted).toBe(true);
    });

    it('rejects canonical URL variants (trailing slash, www, m., mixed case, ?si=) and alias/phone quota evasion', () => {
      const existing = [
        { id: 'p-1', platform: 'YouTube', externalUrl: 'https://youtube.com/@chan', contactEmail: 'user@gmail.com', contactPhone: '+970 599 111 222' },
        { id: 'p-2', platform: 'Telegram', externalUrl: 'https://t.me/chan_two', contactEmail: 'u.ser+2@gmail.com', contactPhone: '00970599111222' },
        { id: 'p-3', platform: 'X', externalUrl: 'https://x.com/chan_three', contactEmail: 'user@googlemail.com', contactPhone: '+٩٧٠٥٩٩١١١٢٢٢' },
      ] as unknown as Publisher[];

      const base = {
        ...INITIAL_PUBLISHER_FORM_DATA,
        ...VALID_GEO,
        name: 'قناة اختبار',
        location: 'الخرطوم',
        description: 'وصف قناة ميدانية موثقة لاختبار منع التكرار وتجاوز السقف.',
        platform: 'YouTube' as const,
        digitalHarmonyAccepted: true,
      };

      for (const variant of [
        'https://youtube.com/@chan/',
        'https://www.youtube.com/@chan?si=abc',
        'https://m.youtube.com/@chan',
        'https://youtube.com/@Chan?feature=share',
      ]) {
        const res = validatePublisherForm({ ...base, externalUrl: variant, email: 'fresh@other.org' }, existing, true);
        expect(res.isValid).toBe(false);
        expect(res.error).toContain('مسجل مسبقاً');
      }

      const aliasQuota = validatePublisherForm(
        { ...base, externalUrl: 'https://youtube.com/@brand_new', email: 'u.s.e.r+tag@gmail.com', phone: '' },
        existing,
        true
      );
      expect(aliasQuota.isValid).toBe(false);
      expect(aliasQuota.error).toContain('تم تجاوز الحد الأقصى');

      const phoneQuota = validatePublisherForm(
        { ...base, externalUrl: 'https://youtube.com/@brand_new_2', email: 'other@clean.org', phone: '00970-599-111-222' },
        existing,
        true
      );
      expect(phoneQuota.isValid).toBe(false);
      expect(phoneQuota.error).toContain('تم تجاوز الحد الأقصى');
    });

    it('blocks modern shorteners (rb.gy, lnkd.in, t.ly, ow.ly) and extended open-redirect query/path/hash patterns', () => {
      for (const shortUrl of [
        'https://rb.gy/phish1',
        'https://lnkd.in/phish2',
        'https://t.ly/phish3',
        'https://ow.ly/phish4',
      ]) {
        const res = sanitizeAndVerifyOutboundUrl(shortUrl);
        expect(res.isValid).toBe(false);
        expect(res.violationType).toBe('SHORTENER_BLOCKED');
      }

      for (const redirUrl of [
        'https://youtube.com/attribution_link?u=/watch?v=abc',
        'https://youtube.com/@chan?redirect_uri=https://evil.com',
        'https://t.me/channel?to=https://evil.com',
        'https://facebook.com/share?q=https://evil.com',
        'https://youtube.com/@chan#redirect=https://evil.com',
      ]) {
        const res = sanitizeAndVerifyOutboundUrl(redirUrl);
        expect(res.isValid).toBe(false);
        expect(res.violationType).toBe('OPEN_REDIRECT_SUSPECTED');
      }
      expect(sanitizeAndVerifyOutboundUrl('https://youtube.com/@chan?menu=1', 'YouTube').isValid).toBe(true);
    });

    it('Law 99: never false-positives on @handles or paths containing shortener substrings', () => {
      for (const safeUrl of [
        'https://youtube.com/@artist.company',
        'https://youtube.com/@mahmoud.is.gd',
        'https://t.me/channel_goo.gl',
      ]) {
        expect(sanitizeAndVerifyOutboundUrl(safeUrl).isValid).toBe(true);
      }
    });

    it('scores calculateDraftReadiness conservatively until description and evidence are added and distinguishes auth error codes', () => {
      const coreOnly: PublisherFormData = { ...INITIAL_PUBLISHER_FORM_DATA, name: 'قناة الميدان', countryName: 'فلسطين', location: 'غزة - الرمال', externalUrl: 'https://t.me/field_gaza', primaryCategoryId: 'cat-media-info' };
      expect(calculateDraftReadiness(coreOnly)).toBe(60);
      expect(calculateDraftReadiness({ ...coreOnly, email: 'a@b.org', phone: '+970599111222' })).toBe(80);
      expect(calculateDraftReadiness({ ...coreOnly, email: 'a@b.org', phone: '+970599111222', description: 'وصف ميداني موثق للقناة', evidenceLink: 'https://t.me/proof_1' })).toBe(100);
      const msgs = { authErrAccountLocked: 'L', authErrRateLimited: 'R', csAuthErrInvalidCreds: 'I', csAuthErrDuplicateEmail: 'D', csAuthErrPassword: 'W', authErrCommonPassword: 'C', authErrPasswordTooLong: 'T', csAuthErrServer: 'S' };
      expect(mapPublisherAuthError('COMMON_PASSWORD', 'REGISTER', msgs)).toBe('C');
      expect(mapPublisherAuthError('PASSWORD_TOO_LONG', 'REGISTER', msgs)).toBe('T');
    });
  });
});
