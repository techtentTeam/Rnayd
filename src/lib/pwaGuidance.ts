// Pure TypeScript - Noor Al-Amani PWA Guidance Engine (Protocol 18 / 88)
export type SupportedOS = 'iOS' | 'Android' | 'Desktop';

export interface SovereignInstruction {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  actionRequired: boolean;
  tagAr: string;
  tagEn: string;
}

export interface SovereignGuidanceProtocol {
  os: SupportedOS;
  pwaEnforced: boolean;
  instructions: SovereignInstruction[];
}

export function detectDeviceOS(): SupportedOS {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return 'Desktop';
  }
  const userAgent = navigator.userAgent || navigator.vendor || '';
  const isIOS =
    /iPad|iPhone|iPod/.test(userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  if (isIOS) return 'iOS';
  if (/Android/i.test(userAgent)) return 'Android';
  return 'Desktop';
}

export function checkIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function getSovereignGuidance(os: SupportedOS): SovereignGuidanceProtocol {
  if (os === 'iOS') {
    return {
      os: 'iOS',
      pwaEnforced: true,
      instructions: [
        {
          id: 'ios-standalone',
          titleAr: 'التثبيت المستقل على الشاشة (Standalone PWA)',
          titleEn: 'Install Standalone App (PWA)',
          descAr: "اضغط زر المشاركة ثم اختر 'الإضافة إلى الشاشة الرئيسية' لتفعيل التنبيهات المباشرة وتشغيل المنصة بملء الشاشة.",
          descEn: "Tap the Share button and select 'Add to Home Screen' for direct notifications and standalone full-screen mode.",
          actionRequired: true,
          tagAr: 'إلزامي للتشغيل',
          tagEn: 'Mandatory',
        },
        {
          id: 'ios-power',
          titleAr: 'تعطيل نمط توفير الطاقة',
          titleEn: 'Disable Low Power Mode',
          descAr: 'تأكد من إيقاف (Low Power Mode) لضمان استقرار المزامنة المحلية وخدمات الخلفية بسلاسة.',
          descEn: 'Keep Low Power Mode disabled to ensure smooth local synchronization and background notifications.',
          actionRequired: false,
          tagAr: 'استقرار الأداء',
          tagEn: 'Recommended',
        },
        {
          id: 'ios-docked',
          titleAr: 'وضع القراءة المتصلة (Docked HUD)',
          titleEn: 'Connected Power Mode (Docked HUD)',
          descAr: 'أبقِ الهاتف متصلاً بالطاقة عند المتابعة الطويلة لضمان استمرار إضاءة الشاشة دون انقطاع.',
          descEn: 'Keep device connected to power during extended monitoring for persistent display visibility.',
          actionRequired: false,
          tagAr: 'جاهزية مستمرة',
          tagEn: 'Operational',
        },
      ],
    };
  }

  if (os === 'Android') {
    return {
      os: 'Android',
      pwaEnforced: true,
      instructions: [
        {
          id: 'android-install',
          titleAr: 'التثبيت بالشاشة الرئيسية',
          titleEn: 'Add to Home Screen',
          descAr: 'قم بإضافة التطبيق للشاشة الرئيسية للعمل بوضع الشاشة الكاملة المستقلة وبأقصى سرعة معالجة.',
          descEn: 'Add app to Home Screen for true standalone edge-to-edge full-screen display and peak V8 performance.',
          actionRequired: true,
          tagAr: 'إلزامي للتشغيل',
          tagEn: 'Mandatory',
        },
        {
          id: 'android-battery',
          titleAr: 'استثناء تحسين البطارية',
          titleEn: 'Disable Battery Optimization',
          descAr: "قم بإلغاء 'تحسين البطارية' (Disable Battery Optimization) للتطبيق من إعدادات النظام لمنع قتله في الخلفية.",
          descEn: 'Disable battery optimization in system settings to prevent OS from killing background notifications.',
          actionRequired: true,
          tagAr: 'حماية الخلفية',
          tagEn: 'High Priority',
        },
        {
          id: 'android-power',
          titleAr: 'استقرار طاقة الجهاز',
          titleEn: 'Stable Device Power',
          descAr: 'الحفاظ على استقرار طاقة الجهاز أثناء جلسات المتابعة الطويلة يضمن ثبات الأداء دون انقطاع.',
          descEn: 'Maintaining stable device power during extended sessions ensures reliable browser performance.',
          actionRequired: false,
          tagAr: 'كفاءة تشغيلية',
          tagEn: 'Operational',
        },
      ],
    };
  }

  return {
    os: 'Desktop',
    pwaEnforced: false,
    instructions: [
      {
        id: 'desktop-install',
        titleAr: 'تثبيت التطبيق على سطح المكتب',
        titleEn: 'Install Desktop PWA App',
        descAr: 'اضغط على أيقونة التثبيت ⊕ في شريط العنوان أعلى المتصفح للحصول على نافذة عمل مستقلة وسريعة.',
        descEn: 'Click the install icon ⊕ in the browser address bar for a dedicated standalone workspace window.',
        actionRequired: true,
        tagAr: 'موصى به',
        tagEn: 'Recommended',
      },
      {
        id: 'desktop-cache',
        titleAr: 'العمل دون انقطاع وتخزين محلي',
        titleEn: 'Offline & Local Persistence',
        descAr: 'يعمل النظام بتخزين محلي مدمج في المتصفح لاسترجاع البيانات واستقرار الدليل عند ضعف الاتصال.',
        descEn: 'Built-in browser storage keeps directory access resilient even during unstable connectivity.',
        actionRequired: false,
        tagAr: 'كلفة صفرية',
        tagEn: 'Zero-Cost',
      },
    ],
  };
}
