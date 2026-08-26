import { CrisisContext } from './types';

/**
 * Standard Humanitarian Crisis Contexts (سياق الأزمة أو الحاجة الإنسانية)
 */
export const HUMANITARIAN_CRISIS_CONTEXTS: CrisisContext[] = [
  {
    id: 'ctx-war-armed-conflict',
    code: 'ARMED_CONFLICT_WAR',
    nameArabic: 'نزاع مسلح، حرب، واستهداف مباشر',
    nameEnglish: 'Armed Conflict, War & Hostilities',
    nature: 'WAR_CONFLICT',
    keywords: ['حرب', 'نزاع', 'قصف', 'غارات', 'اشتباكات', 'منطقة حرب', 'معارك', 'خط نار', 'دمار حربي'],
  },
  {
    id: 'ctx-siege-blockade',
    code: 'SIEGE_BLOCKADE_ACCESS_RESTRICTIONS',
    nameArabic: 'حصار مطبق، قيود وصول، وانقطاع إمداد',
    nameEnglish: 'Siege, Blockade & Severe Access Restrictions',
    nature: 'WAR_CONFLICT',
    keywords: ['حصار', 'محاصرة', 'منع دخول', 'إغلاق معابر', 'انقطاع إمدادات', 'تجويع قسري'],
  },
  {
    id: 'ctx-displacement-camps',
    code: 'FORCED_DISPLACEMENT_CAMPS',
    nameArabic: 'تهجير قسري، لجوء، واكتظاظ مخيمات',
    nameEnglish: 'Forced Displacement, Flight & Overcrowded Camps',
    nature: 'WAR_CONFLICT',
    keywords: ['تهجير', 'نزوح قسري', 'مخيمات لجوء', 'اكتظاظ', 'خيام عشوائية', 'طرد قسري'],
  },
  {
    id: 'ctx-earthquake-destruction',
    code: 'EARTHQUAKE_SUDDEN_DESTRUCTION',
    nameArabic: 'زلزال وكوارث جيولوجية مفاجئة',
    nameEnglish: 'Earthquake & Geological Disasters',
    nature: 'NATURAL_DISASTER',
    keywords: ['زلزال', 'هزة أرضية', 'انهيار مباني', 'أنقاض', 'تصدع'],
  },
  {
    id: 'ctx-floods-cyclones',
    code: 'FLOODS_CYCLONES_TORRENTS',
    nameArabic: 'فيضانات، سيول جارفة، وأعاصير مناخية',
    nameEnglish: 'Floods, Flash Inundations & Cyclones',
    nature: 'NATURAL_DISASTER',
    keywords: ['فيضان', 'سيول', 'غرق', 'إعصار', 'عاصفة مطرية', 'انجراف تربة'],
  },
  {
    id: 'ctx-drought-famine',
    code: 'DROUGHT_WATER_SCARCITY',
    nameArabic: 'جفاف حاد، شح مائي، وتصحر زراعي',
    nameEnglish: 'Severe Drought, Desertification & Water Crisis',
    nature: 'CLIMATE_ENVIRONMENT',
    keywords: ['جفاف', 'شح مياه', 'انحباس أمطار', 'تصحر', 'موت محاصيل', 'عطش'],
  },
  {
    id: 'ctx-extreme-winter-heat',
    code: 'EXTREME_WEATHER_WINTER_HEAT',
    nameArabic: 'صقيع وشتاء قارس أو موجات حر خانقة',
    nameEnglish: 'Extreme Winter Freeze or Dangerous Heatwaves',
    nature: 'CLIMATE_ENVIRONMENT',
    keywords: ['برد قارس', 'صقيع', 'ثلوج', 'عواصف ثلجية', 'موجة حر', 'حرائق غابات'],
  },
  {
    id: 'ctx-economic-collapse',
    code: 'ECONOMIC_COLLAPSE_HYPERINFLATION',
    nameArabic: 'انهيار اقتصادي، تضخم حاد، وفقر مدقع',
    nameEnglish: 'Economic Collapse, Hyperinflation & Poverty',
    nature: 'ECONOMIC_SOCIAL',
    keywords: ['انهيار اقتصادي', 'تضخم', 'غلاء فاحش', 'فقدان عمل', 'فقر مدقع', 'أزمة معيشية'],
  },
  {
    id: 'ctx-health-epidemic',
    code: 'HEALTH_EPIDEMIC_COLLAPSED_SYSTEM',
    nameArabic: 'وباء صحي وانهيار منظومة المشافي',
    nameEnglish: 'Health Epidemic & Collapsed Healthcare System',
    nature: 'HEALTH_EMERGENCY',
    keywords: ['وباء', 'كوليرا', 'أمراض سارية', 'انهيار مستشفيات', 'نقص أكسجين', 'طوارئ صحية'],
  },
  {
    id: 'ctx-services-collapse',
    code: 'INFRASTRUCTURE_SERVICES_COLLAPSE',
    nameArabic: 'انقطاع الكهرباء والمياه والخدمات الحيوية',
    nameEnglish: 'Total Grid, Water & Essential Services Collapse',
    nature: 'ECONOMIC_SOCIAL',
    keywords: ['انقطاع كهرباء', 'شبكة مياه معطلة', 'انهيار خدمات', 'صرف صحي طافح', 'ظلام تام'],
  },
];
