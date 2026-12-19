import { z } from 'zod';
import { sanitizeAndVerifyOutboundUrl } from './outboundSecurity.ts';
import { PlatformType } from './types.ts';

/**
 * Single Source of Truth (SSOT) Zod Validation Schemas for User Profiles
 * Phase 1: Global Standards - Unified Client/Server Schema Contract
 */

export const ALLOWED_SUPPORTER_PLATFORMS = [
  'YouTube',
  'TikTok',
  'X',
  'Telegram',
  'Instagram',
  'Facebook',
  'WhatsApp',
  'Twitch',
  'Kick',
  'Rumble',
] as const;

export const SUPPORTER_PERSISTED_FIELD_KEYS = [
  'name',
  'email',
  'titleRole',
  'avatar',
  'publicChannelName',
  'platform',
  'contentCategory',
  'introVideoUrl',
  'videoUrl',
  'mainRegion',
  'targetTerritory',
  'statement',
  'country',
  'supporterCategory',
  'sponsoredPublisherIds',
  'role',
  'isGuest',
  'updatedAt',
] as const;

function sanitizePlainText(val: string): string {
  return val.replace(/[<>]/g, '').trim();
}

export function createSupporterMediaProfileSchema(isAr: boolean) {
  return z.object({
    name: z
      .string()
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(2, isAr ? 'الاسم الكامل يجب أن يكون حرفين على الأقل.' : 'Full name must be at least 2 characters.')
          .max(100, isAr ? 'الاسم الكامل يجب ألا يتجاوز 100 حرف.' : 'Full name must not exceed 100 characters.')
      ),
    email: z
      .string()
      .trim()
      .email(isAr ? 'يرجى إدخال بريد إلكتروني رسمي صحيح.' : 'Please enter a valid email address.')
      .max(120, isAr ? 'البريد الإلكتروني طويل جداً.' : 'Email address is too long.'),
    titleRole: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .max(120, isAr ? 'الصفة / المسمى الاعتباري يجب ألا يتجاوز 120 حرفاً.' : 'Title/Role max 120 chars.')
      ),
    publicChannelName: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .max(100, isAr ? 'اسم القناة يجب ألا يتجاوز 100 حرف.' : 'Channel name must not exceed 100 characters.')
      ),
    platform: z
      .string()
      .trim()
      .refine(
        (val) => (ALLOWED_SUPPORTER_PLATFORMS as readonly string[]).includes(val),
        isAr ? 'يرجى اختيار منصة تشغيلية معتمدة.' : 'Please select a valid platform.'
      ),
    contentCategory: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .max(100, isAr ? 'تصنيف المحتوى يجب ألا يتجاوز 100 حرف.' : 'Content category max 100 chars.')
      ),
    introVideoUrl: z
      .string()
      .optional()
      .default('')
      .transform((v) => v.trim())
      .superRefine((val, ctx) => {
        if (!val) return;
        const result = sanitizeAndVerifyOutboundUrl(val);
        if (!result.isValid) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: isAr
              ? result.errorAr || 'رابط المقطع التعريفي يجب أن يبدأ بـ https:// ويكون آمناً.'
              : 'Intro video URL must be a valid, secure https:// link.',
          });
        }
      })
      .transform((val) => {
        if (!val) return '';
        const verified = sanitizeAndVerifyOutboundUrl(val);
        return verified.isValid && verified.safeUrl ? verified.safeUrl : val;
      }),
    mainRegion: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(z.string().max(80, isAr ? 'الإقليم الرئيسي طويل جداً.' : 'Main region max 80 chars.')),
    targetTerritory: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(z.string().max(80, isAr ? 'النطاق الجغرافي طويل جداً.' : 'Target territory max 80 chars.')),
    statement: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .max(600, isAr ? 'بيان الكفالة يجب ألا يتجاوز 600 حرف.' : 'Statement must not exceed 600 characters.')
      ),
    country: z.string().optional().transform((v) => (v ? sanitizePlainText(v) : v)),
    supporterCategory: z.string().optional().transform((v) => (v ? sanitizePlainText(v) : v)),
  });
}

export function createContentSupporterQuickEditSchema(isAr: boolean) {
  return z.object({
    name: z
      .string()
      .transform(sanitizePlainText)
      .pipe(
        z
          .string()
          .min(2, isAr ? 'الاسم الكامل يجب أن يكون حرفين على الأقل.' : 'Full name must be at least 2 characters.')
          .max(80, isAr ? 'الاسم يجب ألا يتجاوز 80 حرفاً.' : 'Name must not exceed 80 characters.')
      ),
    email: z
      .string()
      .trim()
      .email(isAr ? 'يرجى إدخال بريد إلكتروني صحيح.' : 'Please enter a valid email address.')
      .max(120, isAr ? 'البريد الإلكتروني طويل جداً.' : 'Email is too long.'),
    titleRole: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(z.string().max(80, isAr ? 'الصفة يجب ألا تتجاوز 80 حرفاً.' : 'Title max 80 chars.')),
    mainRegion: z
      .string()
      .optional()
      .default('')
      .transform(sanitizePlainText)
      .pipe(z.string().max(80, isAr ? 'الإقليم يجب ألا يتجاوز 80 حرفاً.' : 'Region max 80 chars.')),
  });
}

export type SupporterMediaProfileValidated = z.infer<ReturnType<typeof createSupporterMediaProfileSchema>>;
export type ContentSupporterQuickEditInput = z.input<ReturnType<typeof createContentSupporterQuickEditSchema>>;
export type ContentSupporterQuickEditValidated = z.infer<ReturnType<typeof createContentSupporterQuickEditSchema>>;

export interface ProfileValidationResult<T> {
  success: boolean;
  data?: T;
  fieldErrors: Record<string, string>;
  firstError?: string;
}

function mapZodIssues(error: z.ZodError): { fieldErrors: Record<string, string>; firstError?: string } {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] || '_form');
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  const firstError = error.issues[0]?.message;
  return { fieldErrors, firstError };
}

export function validateSupporterMediaProfile(
  input: Record<string, unknown>,
  isAr: boolean
): ProfileValidationResult<SupporterMediaProfileValidated & { videoUrl: string; platform: PlatformType | string }> {
  const schema = createSupporterMediaProfileSchema(isAr);
  const parsed = schema.safeParse({
    ...input,
    introVideoUrl: input.introVideoUrl || input.videoUrl || '',
  });
  if (!parsed.success) {
    const { fieldErrors, firstError } = mapZodIssues(parsed.error);
    return { success: false, fieldErrors, firstError };
  }
  return {
    success: true,
    data: {
      ...parsed.data,
      videoUrl: parsed.data.introVideoUrl,
    },
    fieldErrors: {},
  };
}

export function validateContentSupporterQuickEdit(
  input: Record<string, unknown>,
  isAr: boolean
): ProfileValidationResult<ContentSupporterQuickEditValidated> {
  const schema = createContentSupporterQuickEditSchema(isAr);
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const { fieldErrors, firstError } = mapZodIssues(parsed.error);
    return { success: false, fieldErrors, firstError };
  }
  return {
    success: true,
    data: parsed.data,
    fieldErrors: {},
  };
}
