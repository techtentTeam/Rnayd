// Pure TypeScript - Zero-Cost Device Guidance Engine [CMD-2026-NQL-0108 / PROT-2026-NQL-SOVEREIGN-MASTER-V2]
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
          titleAr: 'تثبيت مكتب العمل (Standalone PWA)',
          titleEn: 'Install Work Cockpit (Standalone PWA)',
          descAr: "اضغط زر المشاركة ثم اختر 'الإضافة إلى الشاشة الرئيسية' لتفعيل استلام طلبات الأحمال فوراً عند إغلاق الشاشة.",
          descEn: "Tap the Share button and select 'Add to Home Screen' to enable instant task receipts when screen locks.",
          actionRequired: true,
          tagAr: 'إلزامي للتشغيل',
          tagEn: 'Mandatory',
        },
        {
          id: 'ios-power',
          titleAr: 'تعطيل نمط توفير الطاقة',
          titleEn: 'Disable Low Power Mode',
          descAr: 'تأكد من إيقاف (Low Power Mode) لضمان عدم تجميد معالجة H3 المكانية وخدمات الخلفية أثناء السير.',
          descEn: 'Keep Low Power Mode disabled to ensure uninterrupted local spatial processing and background alerts.',
          actionRequired: false,
          tagAr: 'استقرار الأداء',
          tagEn: 'Recommended',
        },
        {
          id: 'ios-docked',
          titleAr: 'وضع القمرة الشاحنة (Docked HUD)',
          titleEn: 'Docked Cockpit HUD',
          descAr: 'ابقِ الهاتف متصلاً بالشاحن داخل المركبة لضمان استمرار إضاءة شاشة الملاحة دون انقطاع.',
          descEn: 'Keep device plugged into vehicle charger for persistent navigation display and full wake lock recovery.',
          actionRequired: false,
          tagAr: 'جاهزية ميدانية',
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
          titleAr: 'الربط بالطاقة الميدانية',
          titleEn: 'Vehicle Power Docking',
          descAr: 'توصيل الهاتف بالشاحن يضمن استقرار معالج V8 المحلي عند أعلى ترددات المعالجة الرياضية وقفل الشاشة.',
          descEn: 'Connecting to power ensures peak local execution frequencies and keeps Wake Lock continuously active.',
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
        descAr: 'يعمل النظام بمحرك تخزين أصلي (0KB WASM) لاسترجاع البيانات والعمل حتى عند انقطاع الاتصال.',
        descEn: 'System leverages native IndexedDB for instant zero-payload caching and offline resilience.',
        actionRequired: false,
        tagAr: 'كلفة صفرية',
        tagEn: 'Zero-Cost',
      },
    ],
  };
}
