import nodemailer from 'nodemailer';
import type { UserRole } from '../shared/types.ts';

export type MailTemplateKind = 'EMAIL_VERIFICATION' | 'PASSWORD_RESET' | 'GOVERNANCE_MFA_CHALLENGE';

export interface OutboundAuthEmailPayload {
  kind: MailTemplateKind;
  to: string;
  recipientName: string;
  role: UserRole;
  code: string;
  actionUrl: string;
  expiresMinutes: number;
  linkExpiresHours?: number;
  lang?: string;
}

export interface MailDispatchResult {
  dispatched: boolean;
  deliveryChannel: 'SMTP' | 'RESEND_API' | 'PREVIEW_SANDBOX';
  devPreview?: {
    code: string;
    actionUrl: string;
    expiresMinutes: number;
    linkExpiresHours?: number;
  };
}

export type CustomMailSender = (payload: OutboundAuthEmailPayload) => Promise<void> | void;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isMailProviderConfigured(): boolean {
  const hasSmtp = Boolean((process.env.SMTP_HOST || '').trim() && (process.env.SMTP_USER || '').trim());
  const hasResend = Boolean((process.env.RESEND_API_KEY || '').trim());
  return hasSmtp || hasResend;
}

export function resolveRolePortalTab(role: UserRole): string {
  if (role === 'CONTENT_SUPPORTER') return 'contentSupporterRegister';
  if (role === 'PUBLISHER') return 'publisher';
  if (role === 'SUPPORTER' || role === 'CELEBRITY') return 'supporter';
  return 'home';
}

export function resolveAppBaseUrl(reqOrigin?: string): string {
  const configured = (process.env.APP_URL || '').trim();
  if (configured && /^https?:\/\//i.test(configured) && configured !== 'MY_APP_URL') {
    return configured.replace(/\/+$/, '');
  }
  if (reqOrigin && /^https?:\/\//i.test(reqOrigin)) {
    return reqOrigin.replace(/\/+$/, '');
  }
  return 'http://localhost:3000';
}

function getRoleDisplayAr(role: UserRole): string {
  if (role === 'ADMIN') return 'الإدارة العليا للحوكمة';
  if (role === 'AUDITOR') return 'هيئة التدقيق والمراجعة';
  if (role === 'CONTENT_SUPPORTER') return 'داعم المحتوى الإنساني';
  if (role === 'PUBLISHER') return 'الناشر وصانع المحتوى الميداني';
  if (role === 'SUPPORTER' || role === 'CELEBRITY') return 'الداعم والكفيل الإنساني';
  return 'حساب منصة نور الأماني';
}

function getRoleDisplayEn(role: UserRole): string {
  if (role === 'ADMIN') return 'Sovereign Governance Admin';
  if (role === 'AUDITOR') return 'Governance & Integrity Auditor';
  if (role === 'CONTENT_SUPPORTER') return 'Humanitarian Content Supporter';
  if (role === 'PUBLISHER') return 'Field Publisher & Content Creator';
  if (role === 'SUPPORTER' || role === 'CELEBRITY') return 'Humanitarian Supporter & Sponsor';
  return 'Noor Al-Amani Account';
}

function buildEmailContent(payload: OutboundAuthEmailPayload): {
  subject: string;
  text: string;
  html: string;
} {
  const lang = (payload.lang || 'ar').toLowerCase();
  const isRtl = lang === 'ar' || lang === 'fa' || lang === 'ur';
  const dir = isRtl ? 'rtl' : 'ltr';
  const safeName = escapeHtml(payload.recipientName || (isRtl ? 'المستخدم الكريم' : 'Valued Member'));
  const safeCode = escapeHtml(payload.code);
  const safeUrl = escapeHtml(payload.actionUrl);
  const roleLabelAr = escapeHtml(getRoleDisplayAr(payload.role));
  const roleLabelEn = escapeHtml(getRoleDisplayEn(payload.role));
  const linkHours = payload.linkExpiresHours ?? 24;

  if (payload.kind === 'EMAIL_VERIFICATION') {
    const subject =
      lang === 'ar'
        ? 'تفعيل حسابك في منصة نور الأماني | Verify Your Noor Al-Amani Account'
        : 'Verify Your Noor Al-Amani Account';
    const text = [
      `مرحباً ${payload.recipientName || ''}،`,
      `شكراً لتسجيلك في منصة نور الأماني (${getRoleDisplayAr(payload.role)}).`,
      `لتفعيل حسابك عبر البريد الإلكتروني، أدخل رمز التفعيل التالي: ${payload.code}`,
      `أو افتح رابط التفعيل المباشر: ${payload.actionUrl}`,
      `صلاحية رمز التحقق: ${payload.expiresMinutes} دقيقة | صلاحية رابط التفعيل المباشر: ${linkHours} ساعة.`,
      '',
      `Hello ${payload.recipientName || ''},`,
      `Your email verification code (${getRoleDisplayEn(payload.role)}) is: ${payload.code} (valid for ${payload.expiresMinutes} minutes).`,
      `Direct verification link (valid for ${linkHours} hours): ${payload.actionUrl}`,
    ].join('\n');

    const html = isRtl
      ? `
      <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
        <h2 style="color:#10b981;margin:0 0 12px;">منصة نور الأماني — تفعيل الحساب عبر البريد</h2>
        <p style="margin:0 0 12px;">مرحباً <strong>${safeName}</strong>،</p>
        <p style="margin:0 0 16px;">تم إنشاء طلب حساب جديد لقطاع <strong>${roleLabelAr}</strong>. يرجى تأكيد بريدك الإلكتروني لتفعيل الحساب:</p>
        <div style="background:#020617;border:1px solid #10b981;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
          <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">رمز التحقق (OTP)</div>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#34d399;font-family:monospace;">${safeCode}</div>
        </div>
        <div style="text-align:center;margin:20px 0;">
          <a href="${safeUrl}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:10px;">تفعيل الحساب الآن</a>
        </div>
        <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">ينتهي رمز التحقق خلال ${payload.expiresMinutes} دقيقة، ويبقى رابط التفعيل المباشر صالحاً لمدة ${linkHours} ساعة. إذا لم تقم بهذا التسجيل، يمكنك تجاهل هذه الرسالة بأمان.</p>
      </div>
    `
      : `
      <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
        <h2 style="color:#10b981;margin:0 0 12px;">Noor Al-Amani Platform — Verify Your Email</h2>
        <p style="margin:0 0 12px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;">A new account request was created for <strong>${roleLabelEn}</strong>. Confirm your email address to activate access:</p>
        <div style="background:#020617;border:1px solid #10b981;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
          <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">Verification Code (OTP)</div>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#34d399;font-family:monospace;">${safeCode}</div>
        </div>
        <div style="text-align:center;margin:20px 0;">
          <a href="${safeUrl}" style="display:inline-block;background:#059669;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:10px;">Verify & Activate Account</a>
        </div>
        <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">The 6-digit code expires in ${payload.expiresMinutes} minutes, and the activation link remains valid for ${linkHours} hours. If you did not request this, you can safely ignore this email.</p>
      </div>
    `;
    return { subject, text, html };
  }

  if (payload.kind === 'GOVERNANCE_MFA_CHALLENGE') {
    const subject =
      lang === 'ar'
        ? 'رمز التحقق الثنائي (MFA) لبوابة الحوكمة — منصة نور الأماني'
        : 'Governance MFA Verification Code — Noor Al-Amani Platform';
    const text = [
      `تنبيه أمني — بوابة الحوكمة (${getRoleDisplayAr(payload.role)}):`,
      `رمز التحقق الثنائي (MFA) لإتمام دخولك هو: ${payload.code}`,
      `صلاحية الرمز: ${payload.expiresMinutes} دقائق فقط ويُستخدم لمرة واحدة.`,
      'إن لم تحاول تسجيل الدخول إلى بوابة الحوكمة، يرجى مراجعة سجل الأمان وتغيير رمز PIN فوراً.',
      '',
      `Governance MFA Verification Code (${getRoleDisplayEn(payload.role)}): ${payload.code} (valid for ${payload.expiresMinutes} minutes).`,
    ].join('\n');

    const html = isRtl
      ? `
      <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
        <h2 style="color:#f59e0b;margin:0 0 12px;">منصة نور الأماني — التحقق الثنائي لبوابة الحوكمة</h2>
        <p style="margin:0 0 12px;">مرحباً <strong>${safeName}</strong>،</p>
        <p style="margin:0 0 16px;">تم طلب رمز تحقق ثنائي (MFA) للدخول إلى قطاع <strong>${roleLabelAr}</strong>:</p>
        <div style="background:#020617;border:1px solid #f59e0b;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
          <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">رمز التحقق الثنائي (للمرة الواحدة)</div>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#fbbf24;font-family:monospace;">${safeCode}</div>
        </div>
        <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">ينتهي هذا الرمز خلال ${payload.expiresMinutes} دقائق ولا يجوز مشاركته مع أي طرف.</p>
      </div>
    `
      : `
      <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
        <h2 style="color:#f59e0b;margin:0 0 12px;">Noor Al-Amani — Governance MFA Verification</h2>
        <p style="margin:0 0 12px;">Hello <strong>${safeName}</strong>,</p>
        <p style="margin:0 0 16px;">A two-factor authentication code was requested for <strong>${roleLabelEn}</strong>:</p>
        <div style="background:#020617;border:1px solid #f59e0b;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
          <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">One-Time Governance MFA Code</div>
          <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#fbbf24;font-family:monospace;">${safeCode}</div>
        </div>
        <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">This code expires in ${payload.expiresMinutes} minutes and is single-use only.</p>
      </div>
    `;
    return { subject, text, html };
  }

  const subject =
    lang === 'ar'
      ? 'إعادة تعيين كلمة المرور — منصة نور الأماني | Password Reset Request'
      : 'Password Reset Request — Noor Al-Amani Platform';
  const text = [
    `مرحباً ${payload.recipientName || ''}،`,
    `تلقينا طلباً لإعادة تعيين كلمة المرور لحسابك (${getRoleDisplayAr(payload.role)}) في منصة نور الأماني.`,
    `رمز إعادة التعيين: ${payload.code}`,
    `رابط إعادة التعيين الآمن: ${payload.actionUrl}`,
    `صلاحية الرمز والرابط: ${payload.expiresMinutes} دقيقة. إذا لم تطلب هذا التغيير فتجاهل هذه الرسالة فوراً.`,
    '',
    `Password reset code (${getRoleDisplayEn(payload.role)}): ${payload.code}`,
    `Reset link (valid for ${payload.expiresMinutes} minutes): ${payload.actionUrl}`,
  ].join('\n');

  const html = isRtl
    ? `
    <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
      <h2 style="color:#38bdf8;margin:0 0 12px;">منصة نور الأماني — استعادة كلمة المرور</h2>
      <p style="margin:0 0 12px;">مرحباً <strong>${safeName}</strong>،</p>
      <p style="margin:0 0 16px;">تم تقديم طلب لإعادة تعيين كلمة المرور لقطاع <strong>${roleLabelAr}</strong>. استخدم الرمز أدناه أو اضغط الرابط:</p>
      <div style="background:#020617;border:1px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
        <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">رمز إعادة التعيين (صالح لمرة واحدة)</div>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#38bdf8;font-family:monospace;">${safeCode}</div>
      </div>
      <div style="text-align:center;margin:20px 0;">
        <a href="${safeUrl}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:10px;">تعيين كلمة مرور جديدة</a>
      </div>
      <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">هذا الرمز والرابط صالحان لمدة ${payload.expiresMinutes} دقيقة فقط ويُلغى تلقائياً بعد الاستخدام. إن لم تطلب ذلك فلا تقم بمشاركة الرمز مع أي شخص.</p>
    </div>
  `
    : `
    <div dir="${dir}" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#0f172a;color:#e2e8f0;padding:24px;border-radius:16px;max-width:560px;margin:0 auto;">
      <h2 style="color:#38bdf8;margin:0 0 12px;">Noor Al-Amani Platform — Password Reset</h2>
      <p style="margin:0 0 12px;">Hello <strong>${safeName}</strong>,</p>
      <p style="margin:0 0 16px;">We received a password reset request for your <strong>${roleLabelEn}</strong> account. Use the code below or open the link:</p>
      <div style="background:#020617;border:1px solid #38bdf8;border-radius:12px;padding:16px;text-align:center;margin:16px 0;">
        <div style="font-size:12px;color:#94a3b8;margin-bottom:6px;">One-Time Recovery Code</div>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;color:#38bdf8;font-family:monospace;">${safeCode}</div>
      </div>
      <div style="text-align:center;margin:20px 0;">
        <a href="${safeUrl}" style="display:inline-block;background:#0284c7;color:#ffffff;text-decoration:none;font-weight:700;padding:12px 24px;border-radius:10px;">Set New Password</a>
      </div>
      <p style="font-size:12px;color:#94a3b8;margin:12px 0 0;">This code and reset link expire in ${payload.expiresMinutes} minutes and are single-use only. If you did not request this, ignore this message.</p>
    </div>
  `;
  return { subject, text, html };
}

export async function dispatchTransactionalAuthEmail(
  payload: OutboundAuthEmailPayload,
  customSender?: CustomMailSender
): Promise<MailDispatchResult> {
  const { subject, text, html } = buildEmailContent(payload);
  const mailFrom = (process.env.MAIL_FROM || 'Noor Al-Amani <noreply@noor-alamani.org>').trim();

  if (customSender) {
    await customSender(payload);
    return {
      dispatched: true,
      deliveryChannel: 'SMTP',
    };
  }

  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpHost && smtpUser) {
    const port = Number(process.env.SMTP_PORT || 587);
    const secure = String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(port) && port > 0 ? port : 587,
      secure,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });
    await transporter.sendMail({
      from: mailFrom,
      to: payload.to,
      subject,
      text,
      html,
    });
    return {
      dispatched: true,
      deliveryChannel: 'SMTP',
    };
  }

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendApiKey) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: mailFrom,
        to: [payload.to],
        subject,
        text,
        html,
      }),
    });
    if (!response.ok) {
      throw new Error(`RESEND_HTTP_${response.status}`);
    }
    return {
      dispatched: true,
      deliveryChannel: 'RESEND_API',
    };
  }

  // Non-production preview fallback when no external SMTP/Resend secrets are set yet
  const isProd = process.env.NODE_ENV === 'production';
  console.info(
    `[MAIL SANDBOX] kind=${payload.kind} to=${payload.to} role=${payload.role} expires=${payload.expiresMinutes}m`
  );
  return {
    dispatched: true,
    deliveryChannel: 'PREVIEW_SANDBOX',
    ...(!isProd
      ? {
          devPreview: {
            code: payload.code,
            actionUrl: payload.actionUrl,
            expiresMinutes: payload.expiresMinutes,
            ...(payload.linkExpiresHours ? { linkExpiresHours: payload.linkExpiresHours } : {}),
          },
        }
      : {}),
  };
}
