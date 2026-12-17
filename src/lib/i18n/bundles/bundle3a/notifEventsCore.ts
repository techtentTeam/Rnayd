import type { NotificationActionLabelKey, NotificationTemplateKey } from '../../../../types';

export interface NotificationEventCopySchema {
  unsupportedBrowserError: string;
  welcomePushTitle: string;
  welcomePushBody: string;
  verificationPushTitle: string;
  verificationPushBody: string;
  defaultChannelName: string;
  defaultReason: string;
  defaultFieldChannel: string;
  defaultGovernanceNote: string;
  actionLabels: Record<NotificationActionLabelKey, string>;
  events: Record<NotificationTemplateKey, { title: string; body: string }>;
}

export const NOTIF_EVENTS_CORE: Record<
  'ar' | 'en' | 'fa' | 'ur',
  NotificationEventCopySchema
> = {
  ar: {
    unsupportedBrowserError: 'نظام التشغيل / المتصفح الحالي لا يدعم الإشعارات المباشرة.',
    welcomePushTitle: 'منصة نور الأماني',
    welcomePushBody: 'تم تفعيل إشعارات المتصفح المباشرة بنجاح.',
    verificationPushTitle: 'منصة نور الأماني | طابور التحقق',
    verificationPushBody: 'طلب توثيق جديد في الانتظار: «{name}»',
    defaultChannelName: 'قناة أمل ميدانية',
    defaultReason: 'مراجعة معايير',
    defaultFieldChannel: 'الميدانية',
    defaultGovernanceNote: 'تم تسجيل القرار الحوكمي في طابور التحقق.',
    actionLabels: {
      mySupportLog: 'سجل إسنادي',
      publisherPortal: 'بوابة الناشر',
      auditLog: 'سجل الحوكمة',
      verificationQueue: 'طابور التحقق',
      integrityAnalytics: 'مؤشرات النزاهة',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'احتساب إسناد مباشر للقناة',
        body: 'تم احتساب فتحك للرابط المرجعي لقناة «{name}» بنجاح في مؤشر التمكين الذاتي.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'تحديث معايير خوارزمية FairScore',
        body: 'تمت إعادة معايرة أوزان خوارزمية العدالة لضمان التوزيع العادل لفرص الظهور لكافة الناشرين.',
      },
      REPORT_SUBMITTED: {
        title: 'استلام بلاغ تدقيق حوكمي',
        body: 'تم تسجيل بلاغ تدقيق برقم أمني مؤرخ ({reason}). النظام قيد الفحص المحايد.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'طلب توثيق جديد في الانتظار',
        body: 'وصل طلب توثيق ومراجعة جديد للقناة «{name}» بانتظار الفحص والبت الحوكمي.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'اعتماد توثيق القناة الميدانية',
        body: 'القناة «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'نتيجة مراجعة طلب التوثيق',
        body: 'القناة «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'طلب استكمال بيانات التوثيق',
        body: 'القناة «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'تحديث حالة التوثيق',
        body: 'القناة «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'إغلاق ومعالجة بلاغ حوكمي',
        body: 'تم البت في البلاغ رقم ({reportId}) وتحديث سجل النزاهة والحوكمة.',
      },
    },
  },
  en: {
    unsupportedBrowserError: 'Your current browser or OS does not support direct Web Notifications.',
    welcomePushTitle: 'Noor Al-Amani Platform',
    welcomePushBody: 'Browser notifications have been enabled successfully.',
    verificationPushTitle: 'Noor Al-Amani | Verification Queue',
    verificationPushBody: 'New verification request pending: "{name}"',
    defaultChannelName: 'Field Hope Channel',
    defaultReason: 'Standards review',
    defaultFieldChannel: 'Field Channel',
    defaultGovernanceNote: 'The governance decision has been recorded in the verification queue.',
    actionLabels: {
      mySupportLog: 'My Support Log',
      publisherPortal: 'Publisher Portal',
      auditLog: 'Audit Log',
      verificationQueue: 'Verification Queue',
      integrityAnalytics: 'Integrity Analytics',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'Direct Channel Visit Recorded',
        body: 'Your reference visit to "{name}" was recorded in your self-empowerment log.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore Criteria Updated',
        body: 'Fairness algorithm weights were recalibrated to ensure equitable visibility for all creators.',
      },
      REPORT_SUBMITTED: {
        title: 'Governance Audit Report Received',
        body: 'A timestamped audit report ({reason}) has been logged for impartial review.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'New Verification Request Pending',
        body: 'A new verification submission for "{name}" is awaiting governance review.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'Field Channel Verification Approved',
        body: 'Channel "{name}": {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'Verification Review Outcome',
        body: 'Channel "{name}": {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'Additional Verification Details Requested',
        body: 'Channel "{name}": {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'Verification Status Updated',
        body: 'Channel "{name}": {note}',
      },
      REPORT_RESOLVED: {
        title: 'Governance Report Resolved',
        body: 'Report ({reportId}) has been resolved and the integrity ledger was updated.',
      },
    },
  },
  fa: {
    unsupportedBrowserError: 'مرورگر یا سیستم‌عامل فعلی از اعلان‌های مستقیم پشتیبانی نمی‌کند.',
    welcomePushTitle: 'پلتفرم نور الامانی',
    welcomePushBody: 'اعلان‌های مستقیم مرورگر با موفقیت فعال شد.',
    verificationPushTitle: 'نور الامانی | صف احراز هویت',
    verificationPushBody: 'درخواست جدید احراز هویت در انتظار بررسی: «{name}»',
    defaultChannelName: 'کانال امید میدانی',
    defaultReason: 'بازبینی استانداردها',
    defaultFieldChannel: 'کانال میدانی',
    defaultGovernanceNote: 'تصمیم حاکمیتی در صف احراز هویت ثبت شد.',
    actionLabels: {
      mySupportLog: 'سابقه حمایت من',
      publisherPortal: 'پورتال ناشر',
      auditLog: 'گزارش حاکمیت',
      verificationQueue: 'صف احراز هویت',
      integrityAnalytics: 'شاخص‌های سلامت',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'ثبت حمایت مستقیم از کانال',
        body: 'بازدید ارجاعی شما از کانال «{name}» با موفقیت در شاخص توانمندسازی ثبت شد.',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'به‌روزرسانی معیارهای FairScore',
        body: 'وزن‌های الگوریتم عدالت برای توزیع منصفانه فرصت‌های نمایش بازتنظیم شد.',
      },
      REPORT_SUBMITTED: {
        title: 'دریافت گزارش ممیزی حاکمیتی',
        body: 'گزارش ممیزی با مهر زمانی ({reason}) برای بررسی بی‌طرفانه ثبت شد.',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'درخواست احراز هویت جدید در انتظار',
        body: 'درخواست جدید بررسی و تایید برای کانال «{name}» در صف حاکمیت قرار گرفت.',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'تایید احراز هویت کانال میدانی',
        body: 'کانال «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'نتیجه بررسی درخواست احراز هویت',
        body: 'کانال «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'درخواست تکمیل مدارک احراز هویت',
        body: 'کانال «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'به‌روزرسانی وضعیت احراز هویت',
        body: 'کانال «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'بسته شدن و رسیدگی به گزارش حاکمیتی',
        body: 'گزارش شماره ({reportId}) بررسی و دفتر سلامت سامانه به‌روزرسانی شد.',
      },
    },
  },
  ur: {
    unsupportedBrowserError: 'آپ کا موجودہ براؤزر یا آپریٹنگ سسٹم براہِ راست اطلاعات کی سہولت نہیں رکھتا۔',
    welcomePushTitle: 'نور الامانی پلیٹ فارم',
    welcomePushBody: 'براؤزر کی براہِ راست اطلاعات کامیابی سے فعال ہو گئیں۔',
    verificationPushTitle: 'نور الامانی | تصدیقی قطار',
    verificationPushBody: 'تصدیق کی نئی درخواست منتظر ہے: «{name}»',
    defaultChannelName: 'میدانی امید چینل',
    defaultReason: 'معیارات کا جائزہ',
    defaultFieldChannel: 'میدانی چینل',
    defaultGovernanceNote: 'گورننس فیصلہ تصدیقی قطار میں درج کر دیا گیا ہے۔',
    actionLabels: {
      mySupportLog: 'میرا معاونت لاگ',
      publisherPortal: 'ناشر پورٹل',
      auditLog: 'گورننس لاگ',
      verificationQueue: 'تصدیقی قطار',
      integrityAnalytics: 'دیانت داری اشاریے',
    },
    events: {
      PUBLISHER_VISITED: {
        title: 'چینل کی براہِ راست معاونت درج',
        body: 'چینل «{name}» کے حوالہ جاتی لنک کا وزٹ خود انحصاری انڈیکس میں درج ہو گیا۔',
      },
      FAIR_WEIGHTS_UPDATED: {
        title: 'FairScore کے معیارات اپ ڈیٹ',
        body: 'تمام ناشرین کو مساوی نمائش کے مواقع دینے کے لیے عدل الگورتھم کے اوزان متوازن کیے گئے۔',
      },
      REPORT_SUBMITTED: {
        title: 'گورننس آڈٹ رپورٹ موصول',
        body: 'مصدقہ وقت کے ساتھ آڈٹ رپورٹ ({reason}) غیر جانبدارانہ جانچ کے لیے درج ہو گئی۔',
      },
      VERIFICATION_REQUEST_ADDED: {
        title: 'تصدیق کی نئی درخواست منتظر',
        body: 'چینل «{name}» کی نئی تصدیقی درخواست گورننس فیصلے کی منتظر ہے۔',
      },
      VERIFICATION_DECISION_APPROVED: {
        title: 'میدانی چینل کی تصدیق منظور',
        body: 'چینل «{name}»: {note}',
      },
      VERIFICATION_DECISION_REJECTED: {
        title: 'تصدیقی درخواست کے جائزے کا نتیجہ',
        body: 'چینل «{name}»: {note}',
      },
      VERIFICATION_DECISION_NEEDS_INFO: {
        title: 'تصدیقی معلومات کی تکمیل کی درخواست',
        body: 'چینل «{name}»: {note}',
      },
      VERIFICATION_DECISION_DEFAULT: {
        title: 'تصدیق کی صورتحال اپ ڈیٹ',
        body: 'چینل «{name}»: {note}',
      },
      REPORT_RESOLVED: {
        title: 'گورننس رپورٹ نمٹا دی گئی',
        body: 'رپورٹ نمبر ({reportId}) پر فیصلہ کر کے دیانت داری ریکارڈ اپ ڈیٹ کر دیا گیا۔',
      },
    },
  },
};
