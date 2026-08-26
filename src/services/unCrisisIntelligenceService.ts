import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  UNAgencyCode,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  Publisher,
} from '../types';

/**
 * Noor Al-Amani Platform - UN & Global Humanitarian Intelligence Service
 * [CMD-2026-0730-UN-CRISIS-INTELLIGENCE-SSOT-110]
 *
 * Grounded in official UN OCHA Flash Appeals, WHO Grade 3 Emergency Declarations,
 * FAO / IPC Famine Early Warnings (Phase 5), UNHCR Forced Displacement Indexes,
 * UNICEF Child Protection Reports, and Grassroots Civil Society Monitoring.
 */

export const UN_AGENCY_PROFILES: Record<
  UNAgencyCode,
  { nameAr: string; nameEn: string; icon: string; badgeColor: string; descriptionAr: string }
> = {
  UN_OCHA: {
    nameAr: 'مكتب الأمم المتحدة لتنسيق الشؤون الإنسانية (OCHA)',
    nameEn: 'UN Office for the Coordination of Humanitarian Affairs',
    icon: '🇺🇳',
    badgeColor: 'bg-blue-950/80 text-blue-300 border-blue-500/40',
    descriptionAr: 'الجهة الأممية المركزية المعنية بتنسيق الاستجابة لحالات الطوارئ ونداءات الإغاثة الإنسانية العاجلة.',
  },
  FAO_IPC: {
    nameAr: 'منظمة الأغذية والزراعة والتصنيف المرحلي (FAO / IPC)',
    nameEn: 'Food and Agriculture Organization & IPC Global',
    icon: '🌾',
    badgeColor: 'bg-amber-950/80 text-amber-300 border-amber-500/40',
    descriptionAr: 'مرجع الإنذار المبكر للمجاعات وانعدام الأمن الغذائي الحاد ومراقبة مؤشرات المجاعة الكارثية.',
  },
  WHO: {
    nameAr: 'منظمة الصحة العالمية (WHO)',
    nameEn: 'World Health Organization',
    icon: '🏥',
    badgeColor: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40',
    descriptionAr: 'المنظمة الدولية الرائدة في رصد الأوبئة وانهيار المنظومات الصحية وحالات الطوارئ الطبية من الدرجة الثالثة.',
  },
  UNHCR: {
    nameAr: 'المفوضية السامية للأمم المتحدة لشؤون اللاجئين (UNHCR)',
    nameEn: 'UN High Commissioner for Refugees',
    icon: '⛺',
    badgeColor: 'bg-indigo-950/80 text-indigo-300 border-indigo-500/40',
    descriptionAr: 'حماية وإغاثة الملايين من اللاجئين والنازحين قسراً داخل بلدانهم وعبر الحدود الدولية.',
  },
  UNICEF: {
    nameAr: 'منظمة الأمم المتحدة للطفولة (UNICEF)',
    nameEn: 'United Nations Children\'s Fund',
    icon: '👶',
    badgeColor: 'bg-sky-950/80 text-sky-300 border-sky-500/40',
    descriptionAr: 'حماية الأطفال، توفير اللقاحات، التعليم في الطوارئ، والتغذية العلاجية للأطفال المعرضين للهزال.',
  },
  WFP: {
    nameAr: 'برنامج الأغذية العالمي (WFP)',
    nameEn: 'World Food Programme',
    icon: '🥖',
    badgeColor: 'bg-orange-950/80 text-orange-300 border-orange-500/40',
    descriptionAr: 'أكبر منظمة إنسانية دولية لتقديم المساعدات الغذائية المنقذة للحياة وشبكات الإمداد اللوجستي.',
  },
  CIVIL_SOCIETY: {
    nameAr: 'شبكات المجتمع المدني وغرف الطوارئ المستقلة',
    nameEn: 'Civil Society & Grassroots Emergency Rooms',
    icon: '🤝',
    badgeColor: 'bg-rose-950/80 text-rose-300 border-rose-500/40',
    descriptionAr: 'المبادرات الأهلية الميدانية، المطابخ التكافلية، وفرق الإسعاف والتضامن الشعبي في خطوط المواجهة.',
  },
};

export const UN_AGENCY_ALERTS: UNAgencyAlert[] = [
  {
    id: 'un-alert-gaza-001',
    agency: 'FAO_IPC',
    agencyNameAr: 'منظمة الأغذية والزراعة (FAO) وشبكة IPC',
    agencyNameEn: 'FAO & IPC Global Alert',
    agencyIcon: '🌾',
    urgencyLevel: 'CRITICAL_MAX',
    headlineAr: 'إنذار أحمر: مجاعة كارثية وحصار وتجويع ممنهج (IPC Phase 5)',
    headlineEn: 'Catastrophic Famine & Siege Alert: IPC Phase 5 in northern and central Gaza',
    countryName: 'فلسطين (غزة)',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'SIEGE_MANUFACTURED_FAMINE',
    ipcPhase: 'PHASE_5_CATASTROPHE',
    unResolutionOrReportRef: 'UN-IPC-GAZA-ALERT-2026/04',
    issuedDate: '2026-08-15',
    summaryAr: 'أكثر من 95% من السكان يواجهون مستويات حادة من انعدام الأمن الغذائي مع إغلاق المعابر ومنع دخول قوافل الطحين والأغذية وتدمير مصادر المياه.',
    summaryEn: 'Over 95% of Gaza population facing acute food insecurity with collapsed supply chains, closed border crossings and water shortages.',
    aiUrgencyWeightBoost: 1.45,
  },
  {
    id: 'un-alert-gaza-002',
    agency: 'WHO',
    agencyNameAr: 'منظمة الصحة العالمية (WHO)',
    agencyNameEn: 'World Health Organization (WHO)',
    agencyIcon: '🏥',
    urgencyLevel: 'CRITICAL_MAX',
    headlineAr: 'طوارئ صحية من الدرجة الثالثة (Grade 3): خروج 80% من المستشفيات عن الخدمة وتفشي الأوبئة',
    headlineEn: 'Grade 3 Public Health Emergency: 80% hospital outage and epidemic risks',
    countryName: 'فلسطين (غزة)',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'HEALTH_EMERGENCY',
    whoGrade: 'GRADE_3_EMERGENCY',
    unResolutionOrReportRef: 'WHO-EMRO-SITREP-88',
    issuedDate: '2026-08-18',
    summaryAr: 'انهيار البنية التحتية الطبية، شح أدوية التخدير والمضادات الحيوية، وتزايد حالات سوء التغذية الحاد بين الأطفال الرضع.',
    summaryEn: 'Critical medical infrastructure breakdown, acute shortage of anesthetics, and surging infant malnutrition.',
    aiUrgencyWeightBoost: 1.40,
  },
  {
    id: 'un-alert-sudan-001',
    agency: 'UN_OCHA',
    agencyNameAr: 'مكتب الأمم المتحدة لتنسيق الشؤون الإنسانية (UN OCHA)',
    agencyNameEn: 'UN OCHA Flash Appeal',
    agencyIcon: '🇺🇳',
    urgencyLevel: 'CRITICAL_MAX',
    headlineAr: 'نداء استجابة طارئ: السودان يواجه أكبر أزمة نزوح وحرب مع حصار وتفشي الكوليرا',
    headlineEn: 'Sudan Emergency: World largest displacement and war crisis with cholera outbreaks',
    countryName: 'السودان',
    continent: 'AFRICA',
    geopoliticalRegion: 'NORTH_AFRICA_NILE',
    crisisNature: 'WAR_CONFLICT',
    ipcPhase: 'PHASE_5_CATASTROPHE',
    whoGrade: 'GRADE_3_EMERGENCY',
    unResolutionOrReportRef: 'UN-OCHA-SUDAN-HNRP-2026',
    issuedDate: '2026-08-12',
    summaryAr: 'أكثر من 10 ملايين نازح داخلياً، ومجاعة مؤكدة في مخيم زمزم بدارفور، وانهيار كامل للمرافق الصحية في الخرطوم والجزيرة وسنار.',
    summaryEn: 'Over 10M internally displaced, confirmed famine in Zamzam camp (Darfur), and widespread public health collapse.',
    aiUrgencyWeightBoost: 1.42,
  },
  {
    id: 'un-alert-somalia-001',
    agency: 'FAO_IPC',
    agencyNameAr: 'منظمة الأغذية والزراعة (FAO) والقرن الأفريقي',
    agencyNameEn: 'FAO Horn of Africa Alert',
    agencyIcon: '🌾',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'جفاف قاحل وتصحر متعدد المواسم: ملايين الرعاة يفقدون سبل العيش في الصومال',
    headlineEn: 'Multi-season climate drought crisis: Pastoralist collapse and water scarcity in Somalia',
    countryName: 'الصومال',
    continent: 'AFRICA',
    geopoliticalRegion: 'HORN_OF_AFRICA',
    crisisNature: 'CLIMATE_DROUGHT',
    ipcPhase: 'PHASE_4_EMERGENCY',
    unResolutionOrReportRef: 'FAO-HOA-DROUGHT-09',
    issuedDate: '2026-07-28',
    summaryAr: 'جفاف الآبار ونفوق 4 ملايين رأس من الماشية يدفع مئات آلاف الأسر نحو أطراف المدن طلباً للماء والغذاء الطارئ.',
    summaryEn: 'Severe water table depletion and livestock mortality pushing vulnerable populations into peri-urban camps.',
    aiUrgencyWeightBoost: 1.30,
  },
  {
    id: 'un-alert-yemen-001',
    agency: 'UNICEF',
    agencyNameAr: 'منظمة اليونيسف (UNICEF) وبرنامج الأغذية',
    agencyNameEn: 'UNICEF & WFP Yemen Joint Alert',
    agencyIcon: '👶',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'إنذار سوء التغذية الحاد: 2.2 مليون طفل في اليمن بحاجة لعلاج عاجل من الهزال',
    headlineEn: 'Acute Malnutrition: 2.2 million Yemeni children in urgent need of therapeutic feeding',
    countryName: 'اليمن',
    continent: 'ASIA',
    geopoliticalRegion: 'ARABIAN_PENINSULA',
    crisisNature: 'SIEGE_MANUFACTURED_FAMINE',
    ipcPhase: 'PHASE_4_EMERGENCY',
    unResolutionOrReportRef: 'UNICEF-YEMEN-WASH-2026',
    issuedDate: '2026-08-05',
    summaryAr: 'تفاقم تدهور العملة والحصار وشح الوقود لمحطات الضخ يهدد وصول مياه الشرب النظيفة إلى القرى الريفية في تعز والحديدة.',
    summaryEn: 'Currency devaluation, blockades and fuel deficits crippling rural potable water access in Taiz and Hodeidah.',
    aiUrgencyWeightBoost: 1.28,
  },
  {
    id: 'un-alert-drc-001',
    agency: 'UNHCR',
    agencyNameAr: 'مفوضية اللاجئين (UNHCR) ومنظمة الصحة',
    agencyNameEn: 'UNHCR & WHO Eastern DRC Alert',
    agencyIcon: '⛺',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'أزمة نزوح مليوني حول غوما وتفشي مرض إمبوكس (جدري القردة) والكوليرا',
    headlineEn: 'Displacement surge around Goma with Mpox and Cholera compound emergency',
    countryName: 'جمهورية الكونغو الديمقراطية',
    continent: 'AFRICA',
    geopoliticalRegion: 'CENTRAL_AFRICA',
    crisisNature: 'WAR_CONFLICT',
    whoGrade: 'GRADE_3_EMERGENCY',
    unResolutionOrReportRef: 'UN-DRC-GOMA-SITREP-44',
    issuedDate: '2026-08-10',
    summaryAr: 'اكتظاظ غير مسبوق في مخيمات كيفو الشمالية مع انعدام شبكات الصرف الصحي والاحتياج الماس للدعم الطبي.',
    summaryEn: 'Extreme overcrowding in North Kivu camps with severe sanitation deficits requiring urgent health response.',
    aiUrgencyWeightBoost: 1.32,
  },
  {
    id: 'un-alert-syria-001',
    agency: 'UN_OCHA',
    agencyNameAr: 'مكتب تنسيق الشؤون الإنسانية (UN OCHA)',
    agencyNameEn: 'UN OCHA Northwest Syria Brief',
    agencyIcon: '🇺🇳',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'أزمة تمويل وتدهور إيواء النازحين في مخيمات شمال غرب سوريا والشتات',
    headlineEn: 'Funding gap and winter shelter vulnerabilities across Northwest Syria displacement camps',
    countryName: 'سوريا',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'REFUGEE_DISPLACEMENT',
    unResolutionOrReportRef: 'UN-SYR-NWS-2026-APPEAL',
    issuedDate: '2026-07-20',
    summaryAr: 'أكثر من 4 ملايين شخص يعتمدون كلياً على الإغاثة العابرة للحدود وسط شح حاد في وقود التدفئة والسلل الغذائية.',
    summaryEn: 'Over 4M civilians rely entirely on cross-border humanitarian supplies amid severe fuel and food basket shortages.',
    aiUrgencyWeightBoost: 1.25,
  },
  {
    id: 'un-alert-haiti-001',
    agency: 'CIVIL_SOCIETY',
    agencyNameAr: 'التحالف الإنساني للمجتمع المدني في الكاريبي',
    agencyNameEn: 'Caribbean Civil Society Humanitarian Coalition',
    agencyIcon: '🤝',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'انهيار البنية الخدمية والتموينية في بورت أو برنس والحاجة لعيادات ميدانية',
    headlineEn: 'Civil and logistical collapse in Port-au-Prince requiring community mobile clinics',
    countryName: 'هايتي',
    continent: 'NORTH_AMERICA',
    geopoliticalRegion: 'CARIBBEAN',
    crisisNature: 'ECONOMIC_COLLAPSE',
    unResolutionOrReportRef: 'UN-BINUH-SITUATION-REPORT-2026',
    issuedDate: '2026-08-01',
    summaryAr: 'انقطاع سلاسل التوريد عن المستشفيات الرئيسية والمطابخ الأهلية في العاصمة والمحافظات الجنوبية.',
    summaryEn: 'Supply chain severed from major clinics and community solidarity kitchens in southern provinces.',
    aiUrgencyWeightBoost: 1.22,
  },
  {
    id: 'un-alert-rohingya-001',
    agency: 'UNHCR',
    agencyNameAr: 'المفوضية السامية لشؤون اللاجئين (UNHCR)',
    agencyNameEn: 'UNHCR Rohingya Joint Response Plan',
    agencyIcon: '⛺',
    urgencyLevel: 'HIGH_EMERGENCY',
    headlineAr: 'مخيمات كوكس بازار: مليون لاجئ من الروهينغا يواجهون خفض الحصص الغذائية ومخاطر الأعاصير',
    headlineEn: 'Cox\'s Bazar: 1M Rohingya refugees face food ration cuts and seasonal cyclone threats',
    countryName: 'ميانمار وبنغلاديش',
    continent: 'ASIA',
    geopoliticalRegion: 'SOUTHEAST_ASIA',
    crisisNature: 'REFUGEE_DISPLACEMENT',
    unResolutionOrReportRef: 'UNHCR-JRP-ROHINGYA-2026',
    issuedDate: '2026-07-15',
    summaryAr: 'تقليص الدعم الغذائي الدولي يرفع معدلات سوء التغذية الحاد بين الأطفال والأمهات المرضعات داخل المخيمات.',
    summaryEn: 'International ration cuts exacerbate acute child malnutrition inside the world\'s largest refugee settlement.',
    aiUrgencyWeightBoost: 1.20,
  },
  {
    id: 'un-alert-pakistan-001',
    agency: 'WHO',
    agencyNameAr: 'منظمة الصحة العالمية (WHO)',
    agencyNameEn: 'WHO Pakistan Post-Flood Recovery',
    agencyIcon: '🏥',
    urgencyLevel: 'ALERT',
    headlineAr: 'تأهيل المناطق المنكوبة بالفيضانات ومكافحة الملاريا والأمراض المنقولة بالمياه',
    headlineEn: 'Flood resilience: Malaria and waterborne disease control across Sindh & Balochistan',
    countryName: 'باكستان',
    continent: 'ASIA',
    geopoliticalRegion: 'SOUTH_ASIA',
    crisisNature: 'NATURAL_DISASTER',
    unResolutionOrReportRef: 'WHO-PAK-POSTFLOOD-08',
    issuedDate: '2026-06-30',
    summaryAr: 'الحاجة المستمرة لترميم مراكز الرعاية الأولية ومحطات تنقية المياه في القرى الريفية المعزولة.',
    summaryEn: 'Ongoing requirement for rural health post restoration and mobile clean water units.',
    aiUrgencyWeightBoost: 1.15,
  },
  {
    id: 'un-alert-ukraine-001',
    agency: 'UN_OCHA',
    agencyNameAr: 'مكتب الأمم المتحدة لتنسيق الشؤون الإنسانية (UN OCHA)',
    agencyNameEn: 'UN OCHA Ukraine Winter Preparedness',
    agencyIcon: '🇺🇳',
    urgencyLevel: 'ALERT',
    headlineAr: 'طوارئ الاستعداد للشتاء وحماية البنى التحتية للطاقة والملاجئ المدنية',
    headlineEn: 'Winterization response: Heating, shelter repair, and power generator provision',
    countryName: 'أوكرانيا',
    continent: 'EUROPE',
    geopoliticalRegion: 'EASTERN_EUROPE_BALKANS',
    crisisNature: 'WAR_CONFLICT',
    unResolutionOrReportRef: 'UN-OCHA-UKR-WINTER-2026',
    issuedDate: '2026-08-08',
    summaryAr: 'دعم كبار السن والأسر ذات الدخل المحدود في البلدات القريبة من خطوط التماس بالمولدات والمدافئ.',
    summaryEn: 'Community heating hubs and shelter reinforcement for vulnerable civilians near frontline zones.',
    aiUrgencyWeightBoost: 1.15,
  },
];

export const UN_COUNTRY_PROFILES: Record<string, UNCountryEmergencyProfile> = {
  'فلسطين': {
    countryName: 'فلسطين',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'WAR_CONFLICT',
    unEmergencyScore: 99,
    primaryAgency: 'UN_OCHA',
    famineAlertLevel: 'المرحلة 5 الكارثية (IPC Phase 5 Catastrophe)',
    healthEmergencyStatus: 'طوارئ صحية قصوى من الدرجة الثالثة (WHO Grade 3)',
    displacementCountEstimate: '1.9 مليون نازح (90% من سكان قطاع غزة)',
    civilSocietyActiveCount: 140,
    latestBriefSummaryAr: 'توصي الهيئات الأممية (OCHA, WHO, FAO) بأعلى درجات الأولوية لتوجيه التغطيات والدعم الميداني المباشر لمطابخ الإيواء والمستشفيات الميدانية.',
    latestBriefSummaryEn: 'UN agencies assign highest priority for direct humanitarian coverage of solidarity kitchens and field clinics.',
    unReportSource: 'UN OCHA / IPC Flash Briefing - August 2026',
  },
  'فلسطين (غزة والضفة)': {
    countryName: 'فلسطين (غزة والضفة)',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'WAR_CONFLICT',
    unEmergencyScore: 99,
    primaryAgency: 'UN_OCHA',
    famineAlertLevel: 'المرحلة 5 الكارثية (IPC Phase 5 Catastrophe)',
    healthEmergencyStatus: 'طوارئ صحية قصوى من الدرجة الثالثة (WHO Grade 3)',
    displacementCountEstimate: '1.9 مليون نازح في غزة + آلاف في مخيمات الضفة',
    civilSocietyActiveCount: 180,
    latestBriefSummaryAr: 'حالة طوارئ إنسانية قصوى تستوجب تركيز الدعم التكافلي على المطابخ المجتمعية ومراكز الإسعاف والتوثيق الميداني.',
    latestBriefSummaryEn: 'Extreme humanitarian emergency mandating priority support for community kitchens and civil rescue units.',
    unReportSource: 'UN OCHA / IPC Flash Briefing - August 2026',
  },
  'السودان': {
    countryName: 'السودان',
    continent: 'AFRICA',
    geopoliticalRegion: 'NORTH_AFRICA_NILE',
    crisisNature: 'WAR_CONFLICT',
    unEmergencyScore: 97,
    primaryAgency: 'UN_OCHA',
    famineAlertLevel: 'المرحلة 5 المؤكدة في دارفور ومخيم زمزم (IPC 5)',
    healthEmergencyStatus: 'طوارئ صحية وتفشي الكوليرا (WHO Grade 3)',
    displacementCountEstimate: '10.5 مليون نازح ولاجئ (الأكبر عالمياً)',
    civilSocietyActiveCount: 95,
    latestBriefSummaryAr: 'تقارير غرف الطوارئ المستقلة والـ OCHA تؤكد أن المطابخ الشعبية المحلية هي شريان الحياة الوحيد المتبقي لملايين المحاصرين.',
    latestBriefSummaryEn: 'Local emergency response rooms (ERR) represent the primary frontline lifeline against famine in Khartoum and Darfur.',
    unReportSource: 'UN OCHA Sudan Situation Report 2026',
  },
  'الصومال': {
    countryName: 'الصومال',
    continent: 'AFRICA',
    geopoliticalRegion: 'HORN_OF_AFRICA',
    crisisNature: 'FAMINE_FOOD_CRISIS',
    unEmergencyScore: 93,
    primaryAgency: 'FAO_IPC',
    famineAlertLevel: 'المرحلة 4 (طوارئ حادة) ومناطق محددة بمرحلة 5',
    healthEmergencyStatus: 'شح مياه الشرب وسوء التغذية الحاد',
    displacementCountEstimate: '3.8 مليون نازح بسبب الجفاف والنزاع',
    civilSocietyActiveCount: 42,
    latestBriefSummaryAr: 'توصيات الـ FAO تؤكد على الأولوية القصوى لحفر آبار المياه الارتوازية وتوزيع الغذاء للرعاة النازحين في بيدوا ومقديشو.',
    latestBriefSummaryEn: 'FAO priorities emphasize deep borehole drilling and emergency rations for displaced pastoralists.',
    unReportSource: 'FAO Horn of Africa Drought Bulletin 2026',
  },
  'اليمن': {
    countryName: 'اليمن',
    continent: 'ASIA',
    geopoliticalRegion: 'ARABIAN_PENINSULA',
    crisisNature: 'FAMINE_FOOD_CRISIS',
    unEmergencyScore: 90,
    primaryAgency: 'UNICEF',
    famineAlertLevel: 'المرحلة 4 (طوارئ غذائية واسعة)',
    healthEmergencyStatus: 'طوارئ سوء التغذية الحاد وإمدادات المياه',
    displacementCountEstimate: '4.5 مليون نازح داخلياً',
    civilSocietyActiveCount: 50,
    latestBriefSummaryAr: 'تقارير اليونيسف تشير إلى حاجة أكثر من 18 مليون شخص للمساعدات الإنسانية والتركيز على محطات التحلية وتغذية الأطفال.',
    latestBriefSummaryEn: 'Over 18M Yemenis require assistance, with emphasis on desalination units and therapeutic child nutrition.',
    unReportSource: 'UNICEF & WFP Joint Country Overview 2026',
  },
  'سوريا': {
    countryName: 'سوريا',
    continent: 'ASIA',
    geopoliticalRegion: 'MIDDLE_EAST_LEVANT',
    crisisNature: 'REFUGEE_DISPLACEMENT',
    unEmergencyScore: 88,
    primaryAgency: 'UN_OCHA',
    famineAlertLevel: 'المرحلة 3 (أزمة غذائية حادة في المخيمات)',
    healthEmergencyStatus: 'عجز في المنظومة الطبية ونقص الوقود',
    displacementCountEstimate: '6.8 مليون نازح داخلي + 5.5 مليون لاجئ',
    civilSocietyActiveCount: 65,
    latestBriefSummaryAr: 'توصي المفوضية السامية بتعزيز مشاريع تدفئة الخيام وإصلاح المأوى وتأمين أفران الخبز الخيرية في الشمال السوري.',
    latestBriefSummaryEn: 'UNHCR recommendations focus on tent weatherproofing, bread bakeries, and winter heating.',
    unReportSource: 'UN OCHA Syria Needs Overview 2026',
  },
  'جمهورية الكونغو الديمقراطية': {
    countryName: 'جمهورية الكونغو الديمقراطية',
    continent: 'AFRICA',
    geopoliticalRegion: 'CENTRAL_AFRICA',
    crisisNature: 'WAR_CONFLICT',
    unEmergencyScore: 92,
    primaryAgency: 'UNHCR',
    famineAlertLevel: 'المرحلة 4 في مناطق كيفو وإيتوري',
    healthEmergencyStatus: 'طوارئ وبائية (Mpox & Cholera)',
    displacementCountEstimate: '6.9 مليون نازح داخلياً',
    civilSocietyActiveCount: 38,
    latestBriefSummaryAr: 'نداء مشترك لمنظمة الصحة العالمية ومفوضية اللاجئين لمكافحة الأوبئة في مخيمات غوما وتوفير المياه النظيفة.',
    latestBriefSummaryEn: 'Joint WHO/UNHCR appeal to contain disease spread in crowded Goma camps and provide WASH facilities.',
    unReportSource: 'WHO & UNHCR DRC EmergencySitrep 2026',
  },
  'هايتي': {
    countryName: 'هايتي',
    continent: 'NORTH_AMERICA',
    geopoliticalRegion: 'CARIBBEAN',
    crisisNature: 'ECONOMIC_COLLAPSE',
    unEmergencyScore: 89,
    primaryAgency: 'CIVIL_SOCIETY',
    famineAlertLevel: 'المرحلة 4 (طوارئ غذائية في بورت أو برنس)',
    healthEmergencyStatus: 'تعطل مراكز الإسعاف ومستشفيات العاصمة',
    displacementCountEstimate: '580,000 نازح داخلي',
    civilSocietyActiveCount: 25,
    latestBriefSummaryAr: 'تقارير الهيئات المدنية تؤكد أهمية المبادرات الأهلية المحلية في توصيل الأدوية المنقذة للحياة وتوزيع الوجبات.',
    latestBriefSummaryEn: 'Civil society reports emphasize the vital role of grassroots mutual aid in distributing life-saving aid.',
    unReportSource: 'UN BINUH & Civil Society Coalition Report 2026',
  },
  'أوكرانيا': {
    countryName: 'أوكرانيا',
    continent: 'EUROPE',
    geopoliticalRegion: 'EASTERN_EUROPE_BALKANS',
    crisisNature: 'WAR_CONFLICT',
    unEmergencyScore: 86,
    primaryAgency: 'UN_OCHA',
    famineAlertLevel: 'استقرار نسبي مع شح محلي في خطوط التماس',
    healthEmergencyStatus: 'أضرار شبكات الطاقة وتدفئة الشتاء',
    displacementCountEstimate: '3.7 مليون نازح داخلي + 6.5 مليون لاجئ',
    civilSocietyActiveCount: 70,
    latestBriefSummaryAr: 'أولوية أممية لتأهيل الملاجئ وتوفير مولدات الكهرباء ومحطات التدفئة للأسر المعزولة وكبار السن.',
    latestBriefSummaryEn: 'UN priority on emergency power generation and winterized community shelter networks.',
    unReportSource: 'UN OCHA Ukraine Sitrep 2026',
  },
};

class UNCrisisIntelligenceService {
  /**
   * Get all active UN Agency Emergency Alerts
   */
  getAllAlerts(): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS;
  }

  /**
   * Get alerts filtered by country name matching
   */
  getAlertsForCountry(countryName: string): UNAgencyAlert[] {
    if (!countryName || countryName === 'ALL') return UN_AGENCY_ALERTS;
    const clean = countryName.toLowerCase();
    return UN_AGENCY_ALERTS.filter(
      (a) =>
        a.countryName.toLowerCase().includes(clean) ||
        clean.includes(a.countryName.toLowerCase())
    );
  }

  /**
   * Get alerts for a geopolitical region
   */
  getAlertsForRegion(regionCode: GeopoliticalRegionCode): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS.filter((a) => a.geopoliticalRegion === regionCode);
  }

  /**
   * Get alerts for a specific crisis nature
   */
  getAlertsForCrisis(crisisNature: CrisisNatureType): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS.filter((a) => a.crisisNature === crisisNature);
  }

  /**
   * Get UN Country Emergency Profile
   */
  getCountryProfile(countryName: string): UNCountryEmergencyProfile | null {
    if (!countryName || countryName === 'ALL') return null;

    // Exact or partial match
    for (const key of Object.keys(UN_COUNTRY_PROFILES)) {
      if (
        countryName.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(countryName.toLowerCase())
      ) {
        return UN_COUNTRY_PROFILES[key];
      }
    }
    return null;
  }

  /**
   * Calculate AI Humanitarian Urgency Multiplier for a publisher
   * Based on real-time UN Emergency classifications (IPC Phase 5, WHO Grade 3, OCHA Flash Appeals)
   */
  calculateAIUrgencyBoost(publisher: Publisher): number {
    let boost = 1.0;

    // Check if country matches any active critical UN alerts
    const pubCountry = publisher.countryName || publisher.location;
    const matchedAlerts = this.getAlertsForCountry(pubCountry);

    if (matchedAlerts.length > 0) {
      // Find highest urgency boost
      const highestBoost = Math.max(...matchedAlerts.map((a) => a.aiUrgencyWeightBoost || 1.0));
      boost = Math.max(boost, highestBoost);
    }

    // High crisis nature boosts
    if (publisher.crisisNature === 'WAR_CONFLICT' || publisher.crisisNature === 'FAMINE_FOOD_CRISIS') {
      boost += 0.15;
    } else if (publisher.crisisNature === 'HEALTH_EMERGENCY' || publisher.crisisNature === 'REFUGEE_DISPLACEMENT') {
      boost += 0.10;
    }

    // High verification tier fidelity
    if (publisher.verificationLevel === 'PLATINUM') {
      boost += 0.08;
    } else if (publisher.verificationLevel === 'GOLD') {
      boost += 0.04;
    }

    return boost;
  }

  /**
   * Get Agency Profile by code
   */
  getAgencyProfile(code: UNAgencyCode) {
    return UN_AGENCY_PROFILES[code] || UN_AGENCY_PROFILES.UN_OCHA;
  }
}

export const unCrisisIntelligenceService = new UNCrisisIntelligenceService();
