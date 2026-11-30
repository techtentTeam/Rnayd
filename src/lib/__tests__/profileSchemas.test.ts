import { describe, it, expect } from 'vitest';
import {
  validateContentSupporterQuickEdit,
  validateSupporterMediaProfile,
} from '../profileSchemas';

describe('profileSchemas (Phase 1 Zod Unified Validation SSOT)', () => {
  it('validates and sanitizes all 11 supporter media profile fields cleanly', () => {
    const res = validateSupporterMediaProfile(
      {
        name: '  د. سلمان <الكواري>  ',
        email: ' salman@humanitarian.org ',
        titleRole: 'سفير إنساني',
        publicChannelName: 'منبر الكفالة الموحد',
        platform: 'YouTube',
        contentCategory: 'محتوى إنساني وإغاثي',
        introVideoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&utm_source=share&si=abc123',
        mainRegion: 'الشرق الأوسط',
        targetTerritory: 'قطاع غزة والقدس الشريف',
        statement: 'نؤمن بالتأثير المستدام لصناع المحتوى.',
      },
      true
    );

    expect(res.success).toBe(true);
    expect(res.data?.name).toBe('د. سلمان الكواري');
    expect(res.data?.email).toBe('salman@humanitarian.org');
    expect(res.data?.publicChannelName).toBe('منبر الكفالة الموحد');
    expect(res.data?.introVideoUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(res.data?.videoUrl).toBe('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
    expect(res.data?.mainRegion).toBe('الشرق الأوسط');
    expect(res.data?.targetTerritory).toBe('قطاع غزة والقدس الشريف');
  });

  it('rejects insecure URLs, shorteners, and invalid emails in supporter media profile', () => {
    const res = validateSupporterMediaProfile(
      {
        name: 'أ',
        email: 'not-an-email',
        platform: 'YouTube',
        introVideoUrl: 'https://bit.ly/evil-redirect',
      },
      true
    );

    expect(res.success).toBe(false);
    expect(res.fieldErrors.name).toBeTruthy();
    expect(res.fieldErrors.email).toBeTruthy();
    expect(res.fieldErrors.introVideoUrl).toBeTruthy();
  });

  it('validates CONTENT_SUPPORTER quick-edit payload and catches invalid email/name', () => {
    const invalid = validateContentSupporterQuickEdit(
      { name: 'A', email: 'bad', titleRole: '', mainRegion: '' },
      false
    );
    expect(invalid.success).toBe(false);
    expect(invalid.fieldErrors.name).toContain('at least 2');
    expect(invalid.fieldErrors.email).toContain('valid email');

    const valid = validateContentSupporterQuickEdit(
      {
        name: 'أحمد عبد الله',
        email: 'ahmad@noor-alamani.org',
        titleRole: 'داعم مستقل',
        mainRegion: 'شمال إفريقيا',
      },
      true
    );
    expect(valid.success).toBe(true);
    expect(valid.data?.name).toBe('أحمد عبد الله');
    expect(valid.data?.mainRegion).toBe('شمال إفريقيا');
  });
});
