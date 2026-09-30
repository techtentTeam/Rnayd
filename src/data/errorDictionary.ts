import { SovereignErrorCode, SovereignSectorKey } from '../types';

// ============================================================================
// SSOT Sector Catalog & Severity Options (Article 2 - SSOT Sanctity)
// ============================================================================

export interface SovereignSectorCatalogItem {
  readonly key: SovereignSectorKey;
  readonly labelAr: string;
  readonly labelEn: string;
}

export interface SovereignSeverityOption {
  readonly key: 'ALL' | 'CRITICAL' | 'WARNING' | 'INFO';
  readonly labelAr: string;
  readonly labelEn: string;
}

export const SOVEREIGN_SECTORS_CATALOG: readonly SovereignSectorCatalogItem[] = [
  { key: 'ALL', labelAr: 'كافة القطاعات السيادية', labelEn: 'All Sovereign Sectors' },
  { key: 'SOVEREIGN', labelAr: '🛡️ أخطاء السيادة وفصل الصلاحيات', labelEn: 'Sovereign & Clearance' },
  { key: 'FINANCE', labelAr: '💸 أخطاء المحفظة والنبض المالي', labelEn: 'Financial Dinar Pulse' },
  { key: 'GEOSPATIAL', labelAr: '🗺️ أخطاء الخرائط والمحكم الرقمي', labelEn: 'Geospatial Distance' },
  { key: 'ADVERTISER', labelAr: '📢 أخطاء الإعلانات والمعلنين', labelEn: 'Ad Radius & Covenant' },
  { key: 'KERNEL', labelAr: '🎛️ كوابح السيطرة وقمرة العمليات', labelEn: 'Kernel Kill Switch' },
  { key: 'SUPPORTER', labelAr: '👥 قطاع الداعمين والجمهور', labelEn: 'Supporter Sector' },
  { key: 'PUBLISHER', labelAr: '📹 قطاع الناشرين الميدانيين', labelEn: 'Publisher Sector' },
  { key: 'FAIR_ENGINE', labelAr: '⚖️ المنصة ومحرك العدالة', labelEn: 'FairEngine Core' },
  { key: 'JASMINE', labelAr: '🌸 قطاع الياسمين (المشاهير)', labelEn: 'Jasmine Sector' },
  { key: 'DALAL', labelAr: '🌟 قطاع دلال (التمكين)', labelEn: 'Dalal Sector' },
  { key: 'RAEDA', labelAr: '🏆 قطاع رائدة (الأرشيف)', labelEn: 'Raeda Sector' },
  { key: 'GOVERNANCE', labelAr: '🏛️ الحوكمة والرقابة العامة', labelEn: 'Governance & Audit' },
] as const;

export const SOVEREIGN_SEVERITY_OPTIONS: readonly SovereignSeverityOption[] = [
  { key: 'ALL', labelAr: 'الكل', labelEn: 'All' },
  { key: 'CRITICAL', labelAr: 'حرج سيادياً', labelEn: 'Critical' },
  { key: 'WARNING', labelAr: 'تحذير حوكمي', labelEn: 'Warning' },
  { key: 'INFO', labelAr: 'إرشادي', labelEn: 'Info' },
] as const;

export const initialSovereignErrorDictionary: SovereignErrorCode[] = [
  // 0. قطاع السيادة وفصل الصلاحيات (SOVEREIGN)
  {
    code: 'ERR-SOV-001',
    sectorKey: 'SOVEREIGN',
    sectorNameAr: 'أخطاء السيادة وفصل الصلاحيات',
    titleAr: 'انتهاك حدود الوساطة المعلوماتية والحياد السيادي',
    titleEn: 'Sovereign Information Mediator Boundary Violation',
    severity: 'CRITICAL',
    descriptionAr: 'محاولة خرق العقيدة الهندسية والتشغيلية للمنصة عبر استضافة المحتوى، البث المباشر، أو ممارسة توجيه قسري يخل بحياد نور الأماني كدليل مرجعي محايد (HCDS).',
    resolutionAr: 'إلزامية العودة الفورية لبروتوكول الدليل المرجعي الإنساني وحظر أي محاولات استضافة أو تسييل داخلي.',
    preventiveActionAr: 'تفعيل العزل السيادي الفوري على مستوى الحافة (Edge Shield)، وإبطال النداءات غير المتوافقة، وإرجاع الجلسة قسراً لنمط الوساطة المعلوماتية المحايدة.',
    ssotReference: 'NA-ADR-SSOT-SOV-001',
  },
  {
    code: 'ERR-SOV-002',
    sectorKey: 'SOVEREIGN',
    sectorNameAr: 'أخطاء السيادة وفصل الصلاحيات',
    titleAr: 'تجاوز حدود تصريح الصلاحيات التشغيلية (Clearance Escalation)',
    titleEn: 'Role Clearance & Privilege Escalation Breach',
    severity: 'CRITICAL',
    descriptionAr: 'محاولة وصول غير مصرح بها إلى مفاتيح العمليات السيادية أو تعديل أوزان العدالة بدون توقيع الختم المعتمد الصادر من سلطة التحقق.',
    resolutionAr: 'إسقاط الجلسة فورياً وتدوين محاولة التسلل في السجل الثابت المشفر غير القابل للمحو مع تحييد المعرف.',
    preventiveActionAr: 'عزل فوري للرمز المميز (Token Revocation) على مستوى العقدة الحركية، وقفل قنوات التعديل، ورفع إنذار أحمر لقمرة القيادة السيادية.',
    ssotReference: 'NA-ADR-SSOT-SOV-002',
  },

  // 1. قطاع المحفظة والنبض المالي (FINANCE)
  {
    code: 'ERR-FIN-101',
    sectorKey: 'FINANCE',
    sectorNameAr: 'أخطاء المحفظة والنبض المالي',
    titleAr: 'محاولة جمع تبرعات نقدية أو معاملات مالية مباشرة محظورة',
    titleEn: 'Direct Cash Donation & Financial Transaction Violation',
    severity: 'CRITICAL',
    descriptionAr: 'رصد محاولة استحداث بوابات دفع نقدي أو تحويل أموال داخل المنصة، وهو ما يخالف الدستور السيادي الصارم الذي يحظر جمع الأموال أو إدارة قوافل مادية.',
    resolutionAr: 'إلغاء المعاملة فوراً والتأكيد الصارم على أن الدعم يتم حصرياً عبر التسييل الذاتي المستدام من المنصات الأصلية مباشرة (YouTube, TikTok...).',
    preventiveActionAr: 'إغلاق بوابات الدفع على مستوى الحافة فوراً، وتجميد قناة النقل المشبوهة، وضمان الحصانة التامة للأرصدة مع إشعار نظام الحوكمة والرقابة في أجزاء من الثانية.',
    ssotReference: 'NA-ADR-SSOT-FIN-101',
  },
  {
    code: 'ERR-FIN-102',
    sectorKey: 'FINANCE',
    sectorNameAr: 'أخطاء المحفظة والنبض المالي',
    titleAr: 'انحراف نبض المحفظة والسيولة الائتمانية (Dinar Pulse Invariant Drift)',
    titleEn: 'Wallet Pulse & Credit Invariant Drift',
    severity: 'CRITICAL',
    descriptionAr: 'اكتشاف تفاوت غير متوازن بين ميزان القيود الدائنة والمدينة في سجل الحركات المالية أو محاولة مضاعفة الأرصدة التقديرية خارج القيد المعتمد.',
    resolutionAr: 'تجميد العمليات المشبوهة واستعادة آخر حالة إغلاق موثقة بسلسلة التدقيق المعيارية لسلامة النبض المالي.',
    preventiveActionAr: 'تفعيل المكابح الهيدروليكية للأرصدة (Balance Freeze Shield) على مستوى الحافة، وإلغاء المعاملة غير المطابقة تلقائياً دون لمس رصيد المحفظة الآمن.',
    ssotReference: 'NA-ADR-SSOT-FIN-102',
  },

  // 2. قطاع الخرائط والمحكم الرقمي (GEOSPATIAL)
  {
    code: 'ERR-GEO-201',
    sectorKey: 'GEOSPATIAL',
    sectorNameAr: 'أخطاء الخرائط والمحكم الرقمي',
    titleAr: 'انحراف الإحداثيات والمسافة المكانية (Geospatial Distance Anomaly)',
    titleEn: 'Geospatial Distance Anomaly & Teleportation Alert',
    severity: 'WARNING',
    descriptionAr: 'قفزة غير منطقية في سرعة التنقل الجغرافي أو تباين غير طبيعي في إحداثيات GPS بين نقطتي التوثيق الميداني والخدمة الفعلية.',
    resolutionAr: 'تحويل الحساب إلى بروتوكول التدقيق الجغرافي الثلاثي وتأكيد النطاق المكاني الحقيقي عبر المحكم الرقمي السيادي.',
    preventiveActionAr: 'اعتراض بيانات الموقع الزائفة فورياً، تفعيل حاجز السرعة الواقعية (Haversine Reality Clamp) على مستوى الحافة، واعتماد الإحداثيات الموثوقة ذات الدقة الهندسية العالية.',
    ssotReference: 'NA-ADR-SSOT-GEO-201',
  },
  {
    code: 'ERR-GEO-202',
    sectorKey: 'GEOSPATIAL',
    sectorNameAr: 'أخطاء الخرائط والمحكم الرقمي',
    titleAr: 'اختراق نطاق السياج الجغرافي الميداني (Field Geofence Breach)',
    titleEn: 'Field Geofence Boundary Violation',
    severity: 'WARNING',
    descriptionAr: 'محاولة تسجيل خدمات أو تقديم تقارير توثيق خارج النطاق الجغرافي المعتمد للبؤرة الإنسانية أو مسار المهمة الموثق في خرائط الرادار.',
    resolutionAr: 'إيقاف قبول السجلات الجغرافية غير المطابقة وتوجيه المشغل نحو محيط العمليات المصرح به بموجب الترخيص الميداني.',
    preventiveActionAr: 'تطبيق الإحصار الجغرافي الفوري (Zero-Footprint Geoblock) على مستوى الحافة لمنع تسجيل أي أثر غير مصرح به خارج الدائرة المعتمدة مع تثبيت إشعار تنبيه للمشغل.',
    ssotReference: 'NA-ADR-SSOT-GEO-202',
  },

  // 3. قطاع الإعلانات والمعلنين (ADVERTISER)
  {
    code: 'ERR-ADV-301',
    sectorKey: 'ADVERTISER',
    sectorNameAr: 'أخطاء الإعلانات والمعلنين',
    titleAr: 'تجاوز نصف قطر النطاق الإعلاني المصرح (Ad Radius Overflow)',
    titleEn: 'Ad Radius & Geo-Targeting Overflow',
    severity: 'WARNING',
    descriptionAr: 'محاولة بث أو ترويج حملات إعلانية تتخطى نصف القطر الجغرافي المحدد في العقد أو تنافي النطاق الترويجي المتفق عليه مع صناع المحتوى.',
    resolutionAr: 'إعادة ضبط المحيط الإعلاني للحدود المتعاقد عليها وتنبيه المعلن بالنطاق الجغرافي الفعلي المصرح به.',
    preventiveActionAr: 'كبح التوزيع الإعلاني المخالف فورياً عند أطراف النطاق (Edge Radius Clamp) لضمان عدم وصول الحملة لبؤر خارج الالتزام التعاقدي.',
    ssotReference: 'NA-ADR-SSOT-ADV-301',
  },
  {
    code: 'ERR-ADV-302',
    sectorKey: 'ADVERTISER',
    sectorNameAr: 'أخطاء الإعلانات والمعلنين',
    titleAr: 'انتهاك ميثاق ونقاء المحتوى الإنساني (Ethical Ad Covenant Breach)',
    titleEn: 'Ethical Advertising Covenant Breach',
    severity: 'CRITICAL',
    descriptionAr: 'رصد مواد ترويجية تحتوي على عناصر استغلالية أو منتجات تخالف ميثاق الشرف الإنساني ومبادئ المنظومة السيادية.',
    resolutionAr: 'الحظر الفوري للحملة الإعلانية وسحب المواد الترويجية وإحالة الحساب للجنة الأخلاقيات والرقابة العامة.',
    preventiveActionAr: 'إسقاط وتطهير المحتوى الإعلاني فورياً على مستوى الحافة (Content Purge Shield)، ومنع ظهوره لأي مستخدم مع إصدار بلاغ سيادي فوري لقمرة الحوكمة.',
    ssotReference: 'NA-ADR-SSOT-ADV-302',
  },

  // 4. قطاع كوابح السيطرة وقمرة العمليات (KERNEL)
  {
    code: 'ERR-KRN-401',
    sectorKey: 'KERNEL',
    sectorNameAr: 'كوابح السيطرة وقمرة العمليات',
    titleAr: 'تفعيل كابح الطوارئ السيادي الشامل (Kernel Master Kill Switch)',
    titleEn: 'Kernel Emergency Kill Switch Activated',
    severity: 'CRITICAL',
    descriptionAr: 'تشغيل كابح السيطرة المركزي لتعليق العمليات الحساسة عند استشعار تهديد أمني عالي المخاطر أو اختلال في توازن المنظومة الكلي.',
    resolutionAr: 'وضع المنظومة في نمط القراءة والحماية المحصنة (Read-Only Immunity Mode) لحين اكتمال التدقيق الشامل وإصدار تصريح الاستئناف.',
    preventiveActionAr: 'فصل قنوات التعديل الحركية لحظياً على الحافة (Zero-Write Isolation)، وقفل مفاتيح التغيير، وتأمين كافة الحسابات والأرصدة دون توقف خدمات الاستعلام.',
    ssotReference: 'NA-ADR-SSOT-KRN-401',
  },
  {
    code: 'ERR-KRN-402',
    sectorKey: 'KERNEL',
    sectorNameAr: 'كوابح السيطرة وقمرة العمليات',
    titleAr: 'انطلاق قاطع الدائرة الحركي وقفل التراكم (Circuit Breaker Timeout)',
    titleEn: 'Operations Cockpit Circuit Breaker Trigger',
    severity: 'WARNING',
    descriptionAr: 'تأخر استجابة إحدى الخدمات الفرعية مما قد يؤدي إلى تراكم الطلبات وتهديد استقرار قمرة العمليات التشغيلية وسرعة المعالجة.',
    resolutionAr: 'فتح صمام الأمان الفرعي وتحويل المسار إلى وضع النسخ الاحتياطي المحلي المباشر الموفر للموارد.',
    preventiveActionAr: 'عزل الخدمة المتعثرة فورياً (Instant Circuit Tripping) وتوفير الاستجابة البديلة محلياً (Zero-Latency Fallback) لمنع أي انقطاع بالخدمة أو إهدار للطاقة.',
    ssotReference: 'NA-ADR-SSOT-KRN-402',
  },

  // 2. قطاع الداعمين (SUPPORTER)
  {
    code: 'ERR-SUP-001',
    sectorKey: 'SUPPORTER',
    sectorNameAr: 'قطاع الداعمين والجمهور',
    titleAr: 'انحراف رابط التوجيه الخارجي',
    titleEn: 'Outbound URL Deviation',
    severity: 'WARNING',
    descriptionAr: 'حاول المستخدم فتح رابط خارج النطاق الموثق للناشر أو يحتوي على وسائط غير موثوقة.',
    resolutionAr: 'يتم تحويل الطلب إلى بروتوكول العبور الموثق وإعادة قياس الشفافية عبر بوابة محول الخدمات.',
    preventiveActionAr: 'اعتراض الرابط على مستوى الحافة، والتحقق التلقائي من قائمة النطاقات البيضاء (Allowlist)، وتوجيه الداعم للنطاق الرسمي المعتمد فقط.',
    ssotReference: 'NA-ADR-SSOT-ERR-001',
  },
  {
    code: 'ERR-SUP-002',
    sectorKey: 'SUPPORTER',
    sectorNameAr: 'قطاع الداعمين والجمهور',
    titleAr: 'تجاوز حد النقرات المسموح به (Rate Limit Exceeded)',
    titleEn: 'Visits Rate Limit Exceeded',
    severity: 'WARNING',
    descriptionAr: 'تم رصد متوالية نقرات مكثفة من نفس الجلسة خلال فترة زمنية قصيرة جداً.',
    resolutionAr: 'تفعيل الحماية المناهضة للاحتيال وتسجيل الزيارة مع تحييد التأثير المزدوج على خوارزمية العدالة.',
    preventiveActionAr: 'كبح التكرار الاحتيالي فورياً عبر نافذة الدقائق المنزلقة في الذاكرة المحلية (Debounce Shield) وتحييد أي تلاعب بوزن FairScore.',
    ssotReference: 'NA-ADR-SSOT-ERR-002',
  },
  {
    code: 'ERR-SUP-003',
    sectorKey: 'SUPPORTER',
    sectorNameAr: 'قطاع الداعمين والجمهور',
    titleAr: 'فقدان سياق منصة الناشر',
    titleEn: 'Publisher Platform Context Loss',
    severity: 'INFO',
    descriptionAr: 'عدم توفر معلمات المنصة الأصلية للناشرين الميدانيين أثناء التوجيه.',
    resolutionAr: 'استعادة البيانات من ذاكرة التخزين المحلية الموثقة بالربط الشرياني.',
    preventiveActionAr: 'إعادة بناء السياق لحظياً من مخزن الطوارئ المشفر محلياً دون الحاجة لطلب جديد من الخادم.',
    ssotReference: 'NA-ADR-SSOT-ERR-003',
  },

  // 3. قطاع الناشرين (PUBLISHER)
  {
    code: 'ERR-PUB-101',
    sectorKey: 'PUBLISHER',
    sectorNameAr: 'قطاع الناشرين الميدانيين',
    titleAr: 'عدم اكتمال بيانات التوثيق الأهلية',
    titleEn: 'Incomplete Verification Eligibility Data',
    severity: 'WARNING',
    descriptionAr: 'درجة اكتمال البيانات الجغرافية والتحقق الأمني أقل من حد الأمان المحدد (80%).',
    resolutionAr: 'إعادة توجيه الناشر إلى طابور التحقق لاستكمال البيانات والتأكيد مع فريق الرقابة.',
    preventiveActionAr: 'تعليق شارة التوثيق الذهبية مؤقتاً في كاش الواجهة ومنع نشر القناة في الصدارة حتى استيفاء الوثائق.',
    ssotReference: 'NA-ADR-SSOT-ERR-101',
  },
  {
    code: 'ERR-PUB-102',
    sectorKey: 'PUBLISHER',
    sectorNameAr: 'قطاع الناشرين الميدانيين',
    titleAr: 'تعليق حساب الناشر للحوكمة',
    titleEn: 'Publisher Governance Suspension',
    severity: 'CRITICAL',
    descriptionAr: 'وجود بلاغات حوكمية قيد التحقيق تتجاوز العتبة المسموح بها أو مخالفة ميثاق الأثر الإنساني.',
    resolutionAr: 'تجميد المعاملات المؤقت لحين مراجعة لجنة التحقيق والتدقيق وتحديث حالة الناشر.',
    preventiveActionAr: 'حجب القناة فورياً من دليل الظهور النشط مع حفظ وتجميد كافة بيانات الحساب بسجل التدقيق الحصين.',
    ssotReference: 'NA-ADR-SSOT-ERR-102',
  },

  // 4. قطاع المنصة ومحرك العدالة (FAIR_ENGINE)
  {
    code: 'ERR-FE-201',
    sectorKey: 'FAIR_ENGINE',
    sectorNameAr: 'المنصة ومحرك العدالة FairEngine',
    titleAr: 'تباين أوزان محرك العدالة',
    titleEn: 'FairEngine Weights Variance',
    severity: 'WARNING',
    descriptionAr: 'مجموع أوزان المعايير الحسابية لا يتطابق مع النسبة المئوية المعيارية (100%).',
    resolutionAr: 'إعادة ضبط أوزان العدالة تلقائياً وتطبيق القواعد الموزونة قبل حساب درجات FairScore.',
    preventiveActionAr: 'إعادة معايرة المعاملات الحسابية محلياً بقيم الأمان المعيارية المعتمدة (Fallback Weights) لضمان استمرار العدالة التنافسية.',
    ssotReference: 'NA-ADR-SSOT-ERR-201',
  },
  {
    code: 'ERR-FE-202',
    sectorKey: 'FAIR_ENGINE',
    sectorNameAr: 'المنصة ومحرك العدالة FairEngine',
    titleAr: 'ظاهرة الصدى المزدوج في الحسابات',
    titleEn: 'Double Echo Calculation Cascade',
    severity: 'CRITICAL',
    descriptionAr: 'محاولة إعادة رندر متعددة لتغيرات متزامنة في درجات العدالة تسبب استهلاكاً غير مبرر للطاقة.',
    resolutionAr: 'عزل العمليات بحقن useMemo والتنفيذ الذري للحدث لمنع Cascading Re-renders.',
    preventiveActionAr: 'كتم الإشعارات الزائدة وتجميع التحديثات في دفعة ذرية واحدة (Batch Processing) مع حفظ 100% من موارد المعالج.',
    ssotReference: 'NA-ADR-SSOT-ERR-202',
  },

  // 5. قطاع الياسمين (JASMINE)
  {
    code: 'ERR-JAS-301',
    sectorKey: 'JASMINE',
    sectorNameAr: 'قطاع الياسمين (دعم الشخصيات العامة)',
    titleAr: 'محاولة استخدام تجاري محظورة',
    titleEn: 'Commercial Abuse Prohibition Error',
    severity: 'CRITICAL',
    descriptionAr: 'محاولة إضافة إعلانات أو روابط ربحية تجارية داخل قطاع الياسمين المخصص للإنسانية.',
    resolutionAr: 'حظر العملية فورياً وتفعيل ميثاق استقلال قطاع الياسمين وفق قرار NA-ADR المعتمد.',
    preventiveActionAr: 'تجريد المحتوى فورياً على مستوى الحافة من الروابط الإعلانية والتجارية مع إرسال بلاغ فوري لغرفة الحوكمة.',
    ssotReference: 'NA-ADR-SSOT-ERR-301',
  },
  {
    code: 'ERR-JAS-302',
    sectorKey: 'JASMINE',
    sectorNameAr: 'قطاع الياسمين (دعم الشخصيات العامة)',
    titleAr: 'عدم اكتمال شارة التوثيق الإنساني',
    titleEn: 'Humanitarian Endorsement Badge Pending',
    severity: 'INFO',
    descriptionAr: 'المحتوى المنشور لا يتضمن بيان الإسناد الإنساني الموثق رسمياً.',
    resolutionAr: 'إرسال التنبيه للمشرف لإلحاق الفيديو بالبيان الإنساني المعتمد.',
    preventiveActionAr: 'تطبيق وسم إرشادي افتراضي غير مكتمل يمنع استغلال الرمز دون توثيق ميداني.',
    ssotReference: 'NA-ADR-SSOT-ERR-302',
  },

  // 6. قطاع دلال (DALAL)
  {
    code: 'ERR-DAL-401',
    sectorKey: 'DALAL',
    sectorNameAr: 'قطاع دلال لتمكين القنوات الناشئة',
    titleAr: 'قصور في تحقيق هدف النمو الانتقالي',
    titleEn: 'Transition Growth Target Deficit',
    severity: 'WARNING',
    descriptionAr: 'نسبة الإنجاز الفعلية للقناة الناشئة لم تتجاوز حد التمكين المحدد.',
    resolutionAr: 'تكثيف أولوية ظهور القناة عبر أوزان محرك العدالة لدعم وصولها للجمهور.',
    preventiveActionAr: 'ضخ دفعة أولوية مؤقتة (+15% FairBoost) في خوارزمية الترتيب المحلي لتعويض تراجع الظهور العضوي.',
    ssotReference: 'NA-ADR-SSOT-ERR-401',
  },

  // 7. قطاع رائدة (RAEDA)
  {
    code: 'ERR-RAE-501',
    sectorKey: 'RAEDA',
    sectorNameAr: 'قطاع رائدة للأرشيف والنجاح الإنساني',
    titleAr: 'أرشيف غير مزود بالختم السيادي',
    titleEn: 'Missing Sovereign Archive Seal',
    severity: 'INFO',
    descriptionAr: 'قصور في سجل التخرّج المستدام للناشرين الذين حققوا الاكتفاء الذاتي.',
    resolutionAr: 'تأكيد عملية التخرج وإصدار الأرشيف المكتمل بالختم السيادي.',
    preventiveActionAr: 'قفل تعديل بيانات سجل التخرج محلياً لحين اعتماد المفتاح السيادي من جهة الرقابة.',
    ssotReference: 'NA-ADR-SSOT-ERR-501',
  },

  // 8. قطاع الحوكمة والرقابة (GOVERNANCE)
  {
    code: 'ERR-GOV-601',
    sectorKey: 'GOVERNANCE',
    sectorNameAr: 'قطاع التحليل والرقابة والحوكمة',
    titleAr: 'بلاغ حوكمي مكرر بدون أدلة جديدة',
    titleEn: 'Duplicate Unsubstantiated Report',
    severity: 'WARNING',
    descriptionAr: 'محاولة تقديم بلاغ عن نفس الناشر بدون مرفقات أو تفاصيل إضافية.',
    resolutionAr: 'دمج البلاغ مع السجل الحالي المفتوح وتفعيل التنبيه للمدقق الإداري.',
    preventiveActionAr: 'دمج البلاغات المكررة على الحافة لمنع إغراق قواعد البيانات وتنبيه المستخدم بوجود بلاغ سابق قيد المعالجة.',
    ssotReference: 'NA-ADR-SSOT-ERR-601',
  },
  {
    code: 'ERR-GOV-602',
    sectorKey: 'GOVERNANCE',
    sectorNameAr: 'قطاع التحليل والرقابة والحوكمة',
    titleAr: 'انقطاع تزامن السجل السيادي للرقابة',
    titleEn: 'Audit Log Sync Disruption',
    severity: 'CRITICAL',
    descriptionAr: 'فشل مزامنة عمليات التدقيق بين السحاب والتخزين المحلي.',
    resolutionAr: 'تفعيل بروتوكول الربط الشرياني للحفظ التلقائي المحلي واستعادة التزامن فور عودة الاتصال.',
    preventiveActionAr: 'تفعيل طابور التخزين غير المتزامن (IndexedDB/Local Vault) مع التشفير السيادي والرفع الذاتي فور عودة الشبكة.',
    ssotReference: 'NA-ADR-SSOT-ERR-602',
  },
  {
    code: 'ERR-GOV-603',
    sectorKey: 'GOVERNANCE',
    sectorNameAr: 'قطاع التحليل والرقابة والحوكمة',
    titleAr: 'تعثر متكرر في طابور عدم الاتصال (SOVP-4 Dead-Letter Trigger)',
    titleEn: 'Offline Queue Dead-Letter Fallback',
    severity: 'WARNING',
    descriptionAr: 'تجاوز طلب معلق في طابور عدم الاتصال الحد الأقصى لمحاولات الإرسال (3 محاولات) أو رفضه من الخادم بخطأ عميل دائم.',
    resolutionAr: 'إسقاط الطلب بأمان من الطابور النشط لمنع حلقة التكرار اللانهائي، وأرشفته محلياً مع تسجيل كود الخطأ.',
    preventiveActionAr: 'تطبيق معمارية SOVP-4 لطابور عدم الاتصال المحدود (Bounded Queue) مع انتهاء الصلاحية الآلي (TTL 24h).',
    ssotReference: 'NA-ADR-SSOT-ERR-603',
  },
  {
    code: 'ERR-GOV-604',
    sectorKey: 'GOVERNANCE',
    sectorNameAr: 'قطاع التحليل والرقابة والحوكمة',
    titleAr: 'تطبيع دفاعي لمصفوفة نمط التركيز (Focus Mode Array Desync Protection)',
    titleEn: 'Focus Mode Array Normalization Shield',
    severity: 'INFO',
    descriptionAr: 'رصد تدفق غير مصفوفي أو قائمة فارغة قادمة إلى مكون نمط التركيز (FocusedModeView)، مما قد يسبب خطأ TypeError أثناء استدعاء map.',
    resolutionAr: 'تفعيل القفل الدفاعي وتطبيع المدخلات فورياً إلى مصفوفة سالمة (Array.isArray Fallback) لمنع أي انهيار في شجرة العرض.',
    preventiveActionAr: 'إلزام كافة مكونات العرض العرضية بقيد الدفاع الذاتي المسبق (Prop Defensiveness) قبل تنفيذ أي تكرار أو فرز.',
    ssotReference: 'NA-ADR-SSOT-ERR-604',
  },
];
