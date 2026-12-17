import { HumanitarianCategory, HumanitarianClassificationSuggestion } from './types';
import { HUMANITARIAN_ROOT_CATEGORIES } from './categories';
import { HUMANITARIAN_INTERVENTION_TYPES } from './interventions';
import { HUMANITARIAN_BENEFICIARY_GROUPS } from './beneficiaries';
import { HUMANITARIAN_CRISIS_CONTEXTS } from './contexts';
import {
  HUMANITARIAN_OPERATIONAL_PHASES,
  HUMANITARIAN_CONTENT_GOALS,
  HUMANITARIAN_FUNDING_MODELS,
  HUMANITARIAN_ORG_STRUCTURES,
  DIGITAL_DOCUMENTATION_CHANNELS,
} from './phases';
import { getHumanitarianCatLocalizedSearchText } from '../../lib/i18n/taxonomy';

/**
 * Normalizes Arabic text for semantic matching and token extraction
 */
export function normalizeArabicForHumanitarian(text: string): string {
  if (!text) return '';
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove tashkeel
    .replace(/\u0640/g, '') // remove tatweel
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ى]/g, 'ي')
    .replace(/[ؤ]/g, 'و')
    .replace(/[ئ]/g, 'ي')
    .replace(/[^\w\s\u0600-\u06FF]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Dictionary of everyday colloquial terms mapped to humanitarian dimensions
 */
const COLLOQUIAL_HUMANITARIAN_MAP: Record<string, { categoryId: string; subCode?: string }> = {
  جوع: { categoryId: 'hum-cat-02' },
  جائعين: { categoryId: 'hum-cat-02' },
  اطعام: { categoryId: 'hum-cat-02' },
  طعام: { categoryId: 'hum-cat-02' },
  اكل: { categoryId: 'hum-cat-02' },
  وجبات: { categoryId: 'hum-cat-02' },
  مطبخ: { categoryId: 'hum-cat-02' },
  مطابخ: { categoryId: 'hum-cat-02' },
  سله: { categoryId: 'hum-cat-02' },
  سلال: { categoryId: 'hum-cat-02' },
  خبز: { categoryId: 'hum-cat-02' },
  فرن: { categoryId: 'hum-cat-02' },

  'بدون بيوت': { categoryId: 'hum-cat-04' },
  'ما عندهم سكن': { categoryId: 'hum-cat-04' },
  خيام: { categoryId: 'hum-cat-04' },
  خيمه: { categoryId: 'hum-cat-04' },
  شوادر: { categoryId: 'hum-cat-04' },
  ترميم: { categoryId: 'hum-cat-04' },
  سكن: { categoryId: 'hum-cat-04' },

  سقيا: { categoryId: 'hum-cat-03' },
  'مياه للقرى': { categoryId: 'hum-cat-03' },
  شرب: { categoryId: 'hum-cat-03' },
  ابار: { categoryId: 'hum-cat-03' },
  بئر: { categoryId: 'hum-cat-03' },
  تنقيه: { categoryId: 'hum-cat-03' },
  صهريج: { categoryId: 'hum-cat-03' },

  'ما عندهم شغل': { categoryId: 'hum-cat-10' },
  بطاله: { categoryId: 'hum-cat-10' },
  'رزق حلال': { categoryId: 'hum-cat-10' },
  'مشاريع انتاجيه': { categoryId: 'hum-cat-10' },
  'ماكينه خياطه': { categoryId: 'hum-cat-10' },
  'ادوات عمل': { categoryId: 'hum-cat-10' },

  'ما عندهم مدرسه': { categoryId: 'hum-cat-07' },
  تعليم: { categoryId: 'hum-cat-07' },
  تدريس: { categoryId: 'hum-cat-07' },
  شنط: { categoryId: 'hum-cat-07' },
  قرطاسيه: { categoryId: 'hum-cat-07' },
  كتب: { categoryId: 'hum-cat-07' },

  مرضي: { categoryId: 'hum-cat-01' },
  عمليات: { categoryId: 'hum-cat-01' },
  دواء: { categoryId: 'hum-cat-01' },
  ادويه: { categoryId: 'hum-cat-01' },
  طبي: { categoryId: 'hum-cat-01' },
  علاج: { categoryId: 'hum-cat-01' },
  اسعاف: { categoryId: 'hum-cat-01' },

  اطفال: { categoryId: 'hum-cat-06' },
  طفل: { categoryId: 'hum-cat-06' },
  يتيم: { categoryId: 'hum-cat-06' },
  ايتام: { categoryId: 'hum-cat-06' },

  نازحين: { categoryId: 'hum-cat-08' },
  نزوح: { categoryId: 'hum-cat-08' },
  مهجرين: { categoryId: 'hum-cat-08' },
  مخيم: { categoryId: 'hum-cat-08' },
  مخيمات: { categoryId: 'hum-cat-08' },
  لاجئين: { categoryId: 'hum-cat-08' },

  زلزال: { categoryId: 'hum-cat-11' },
  فيضان: { categoryId: 'hum-cat-11' },
  سيول: { categoryId: 'hum-cat-11' },
  حرائق: { categoryId: 'hum-cat-11' },

  حرب: { categoryId: 'hum-cat-12' },
  قصف: { categoryId: 'hum-cat-12' },
  حصار: { categoryId: 'hum-cat-12' },
  تجويع: { categoryId: 'hum-cat-12' },
};

const MULTILINGUAL_CAT_HINTS: Array<{ categoryId: string; tokens: string[] }> = [
  { categoryId: 'hum-cat-02', tokens: ['food', 'meal', 'repas', 'nourriture', 'comida', 'essen', 'mahlzeit', 'yemek', 'makanan', 'питание', 'еда', '食事', '食料', '餐食', 'भोजन', 'chakula', 'milo', 'غذا', 'کھانا'] },
  { categoryId: 'hum-cat-03', tokens: ['water', 'eau', 'agua', 'wasser', 'su', 'вода', '水', '飲料水', '饮水', 'जल', 'पेयजल', 'maji', 'آب', 'پانی'] },
  { categoryId: 'hum-cat-01', tokens: ['clinic', 'medicine', 'kidney', 'clinique', 'médicament', 'medikament', 'klinik', 'ilaç', 'obat', 'клиника', 'лекарств', '診療所', '医療', '诊所', '药品', 'चिकित्सालय', 'दवा', 'klini', 'dawa', 'کلینیک', 'دارو', 'ادویات'] },
  { categoryId: 'hum-cat-04', tokens: ['tent', 'shelter', 'earthquake', 'séisme', 'logement', 'tente', 'terremoto', 'carpa', 'erdbeben', 'zelt', 'deprem', 'çadır', 'gempa', 'tenda', 'землетряс', 'палат', '地震', 'テント', '房屋', '帐篷', 'भूकंप', 'तंबू', 'tetemeko', 'mahema', 'زلزله', 'چادر', 'زلزلے', 'خیمے'] },
  { categoryId: 'hum-cat-15', tokens: ['mother', 'widow', 'sewing', 'mère', 'veuve', 'couture', 'madre', 'viuda', 'costura', 'mütter', 'witwe', 'anne', 'dul', 'dikiş', 'ibu', 'janda', 'menjahit', 'матер', 'вдов', 'швейн', '母親', '寡婦', '縫製', '母亲', '寡妇', '缝纫', 'माता', 'विधवा', 'सिलाई', 'akina mama', 'wajane', 'ushonaji', 'مادران', 'بیوه', 'خیاطی', 'ماؤں', 'بیواؤں', 'سلائی'] },
  { categoryId: 'hum-cat-07', tokens: ['school', 'education', 'scolarisation', 'educación', 'bildung', 'eğitim', 'pendidikan', 'обучен', '教育', 'शिक्षा', 'elimu', 'آموزش', 'تعلیم'] },
];

/**
 * Parses free natural language description and generates a multi-dimensional humanitarian classification
 */
export function classifyHumanitarianInitiativeStatement(
  rawStatement: string
): HumanitarianClassificationSuggestion {
  const norm = normalizeArabicForHumanitarian(rawStatement);
  const matchedTokens: string[] = [];

  // Score categories
  const categoryScores: Record<string, number> = {};
  HUMANITARIAN_ROOT_CATEGORIES.forEach((cat) => {
    categoryScores[cat.id] = 0;
  });

  // Check colloquial map
  for (const [phrase, mapping] of Object.entries(COLLOQUIAL_HUMANITARIAN_MAP)) {
    const normPhrase = normalizeArabicForHumanitarian(phrase);
    if (norm.includes(normPhrase)) {
      categoryScores[mapping.categoryId] = (categoryScores[mapping.categoryId] || 0) + 15;
      matchedTokens.push(phrase);
    }
  }

  // Check Category keywords + multilingual hints & localized index
  const lowerRaw = rawStatement.toLowerCase();
  HUMANITARIAN_ROOT_CATEGORIES.forEach((cat) => {
    cat.keywords.forEach((kw) => {
      const normKw = normalizeArabicForHumanitarian(kw);
      if (normKw && norm.includes(normKw)) {
        categoryScores[cat.id] += 10;
        if (!matchedTokens.includes(kw)) matchedTokens.push(kw);
      }
    });
    if (norm.includes(normalizeArabicForHumanitarian(cat.nameArabic))) {
      categoryScores[cat.id] += 25;
    }
    if (lowerRaw.includes(cat.nameEnglish.toLowerCase())) {
      categoryScores[cat.id] += 20;
    }
  });
  for (const hint of MULTILINGUAL_CAT_HINTS) {
    for (const tok of hint.tokens) {
      if (lowerRaw.includes(tok)) {
        categoryScores[hint.categoryId] = (categoryScores[hint.categoryId] || 0) + 14;
        if (!matchedTokens.includes(tok)) matchedTokens.push(tok);
      }
    }
  }

  // Rank categories
  const sortedCategoryEntries = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
  let topCategoryId = sortedCategoryEntries[0][0];
  if (sortedCategoryEntries[0][1] === 0) {
    topCategoryId = 'hum-cat-02'; // default fallback (Food)
  }

  const primaryCategory =
    HUMANITARIAN_ROOT_CATEGORIES.find((c) => c.id === topCategoryId) ||
    HUMANITARIAN_ROOT_CATEGORIES[1];

  // Secondary categories (those with score > 0 other than primary)
  const secondaryCategories = sortedCategoryEntries
    .slice(1, 4)
    .filter((entry) => entry[1] > 0)
    .map((entry) => HUMANITARIAN_ROOT_CATEGORIES.find((c) => c.id === entry[0])!)
    .filter(Boolean);

  // Match Interventions
  const suggestedInterventions = HUMANITARIAN_INTERVENTION_TYPES.filter((inv) => {
    const directMatch = inv.keywords.some((k) =>
      norm.includes(normalizeArabicForHumanitarian(k))
    );
    const relatedCat = inv.categoryIds.includes(primaryCategory.id);
    return directMatch || (relatedCat && sortedCategoryEntries[0][1] > 0);
  }).slice(0, 3);

  // Match Beneficiaries (Arabic + English/international hints)
  const benIntlHints: Record<string, string[]> = {
    'ben-children-orphans': ['child', 'enfant', 'niño', 'kinder', 'çocuk', 'anak', 'дет', '子ども', '儿童', 'बच्च', 'watoto', 'کودک', 'بچ'],
    'ben-women-mothers': ['mother', 'widow', 'mère', 'veuve', 'madre', 'viuda', 'mütter', 'witwe', 'anne', 'dul', 'ibu', 'janda', 'матер', 'вдов', '母親', '寡婦', '母亲', '寡妇', 'माता', 'विधवा', 'mama', 'wajane', 'مادر', 'بیوه', 'ماؤں', 'بیوا'],
    'ben-displaced-refugees': ['displaced', 'refugee', 'camp', 'déplacé', 'réfugié', 'desplazado', 'vertrieben', 'mültec', 'pengungsi', 'перемещ', '避難', '難民', '流离失所', '难民', 'विस्थापित', 'wakimbizi', 'آواره', 'بے گھر'],
    'ben-patients-injured': ['patient', 'kidney', 'chronic', 'insuffisants', 'renales', 'nier', 'böbrek', 'kronik', 'ginjal', 'почеч', '腎不全', '慢性', '肾衰竭', 'गुर्द', 'figo', 'کلیوی', 'گردے'],
  };
  const suggestedBeneficiaries = HUMANITARIAN_BENEFICIARY_GROUPS.filter((ben) => {
    const arMatch = ben.keywords.some((k) => norm.includes(normalizeArabicForHumanitarian(k)));
    const enMatch = lowerRaw.includes(ben.nameEnglish.toLowerCase());
    const hintMatch = (benIntlHints[ben.id] || []).some((t) => lowerRaw.includes(t));
    return arMatch || enMatch || hintMatch;
  });

  // If no direct beneficiary found, assign general or infer from primary category
  if (suggestedBeneficiaries.length === 0) {
    if (primaryCategory.id === 'hum-cat-06') {
      const childBen = HUMANITARIAN_BENEFICIARY_GROUPS.find((b) => b.id === 'ben-children-orphans');
      if (childBen) suggestedBeneficiaries.push(childBen);
    } else if (primaryCategory.id === 'hum-cat-08') {
      const dispBen = HUMANITARIAN_BENEFICIARY_GROUPS.find((b) => b.id === 'ben-displaced-refugees');
      if (dispBen) suggestedBeneficiaries.push(dispBen);
    } else {
      const generalBen = HUMANITARIAN_BENEFICIARY_GROUPS.find(
        (b) => b.id === 'ben-general-affected-community'
      );
      if (generalBen) suggestedBeneficiaries.push(generalBen);
    }
  }

  // Match Contexts
  const ctxIntlHints: Record<string, string[]> = {
    'ctx-war-armed-conflict': ['war', 'guerre', 'guerra', 'krieg', 'savaş', 'perang', 'войн', '紛争', '战区', 'युद्ध', 'vita', 'جنگی'],
    'ctx-siege-blockade': ['besieged', 'assiég', 'sitiad', 'belagert', 'kuşat', 'terkepung', 'осажд', '包囲', '受困', 'घिरे', 'zilizozingirwa'],
    'ctx-displacement-camps': ['camp', 'كيمپ', 'اردوگاه', '避難', '营地', 'शिविर', 'kambi'],
    'ctx-earthquake-destruction': ['earthquake', 'séisme', 'terremoto', 'erdbeben', 'deprem', 'gempa', 'землетряс', '地震', 'भूकंप', 'tetemeko', 'زلزله', 'زلزلے'],
  };
  const suggestedContexts = HUMANITARIAN_CRISIS_CONTEXTS.filter((ctx) => {
    const arMatch = ctx.keywords.some((k) => norm.includes(normalizeArabicForHumanitarian(k)));
    const hintMatch = (ctxIntlHints[ctx.id] || []).some((t) => lowerRaw.includes(t));
    return arMatch || hintMatch;
  });
  if (suggestedContexts.length === 0) {
    // Default to conflict/poverty based on words
    if (norm.includes('حرب') || norm.includes('قصف') || norm.includes('نزاع') || norm.includes('غزه') || lowerRaw.includes('war')) {
      const warCtx = HUMANITARIAN_CRISIS_CONTEXTS.find((c) => c.id === 'ctx-war-armed-conflict');
      if (warCtx) suggestedContexts.push(warCtx);
    } else {
      const econCtx = HUMANITARIAN_CRISIS_CONTEXTS.find((c) => c.id === 'ctx-economic-collapse');
      if (econCtx) suggestedContexts.push(econCtx);
    }
  }

  // Match Operational Phase
  let suggestedPhase = HUMANITARIAN_OPERATIONAL_PHASES[1]; // default Emergency Response
  if (norm.includes('استعداد') || norm.includes('تجهيز') || norm.includes('انذار')) {
    suggestedPhase = HUMANITARIAN_OPERATIONAL_PHASES[0];
  } else if (norm.includes('تعافي') || norm.includes('سبل العيش') || norm.includes('انتاج')) {
    suggestedPhase = HUMANITARIAN_OPERATIONAL_PHASES[3];
  } else if (norm.includes('اعاده بناء') || norm.includes('ترميم') || norm.includes('اعمار')) {
    suggestedPhase = HUMANITARIAN_OPERATIONAL_PHASES[4];
  } else if (norm.includes('صمود') || norm.includes('استدامه')) {
    suggestedPhase = HUMANITARIAN_OPERATIONAL_PHASES[5];
  }

  // Match Digital Channels
  const suggestedChannels: string[] = [];
  DIGITAL_DOCUMENTATION_CHANNELS.forEach((ch) => {
    const normPlat = normalizeArabicForHumanitarian(ch.platform);
    const normAr = normalizeArabicForHumanitarian(ch.nameArabic);
    if (norm.includes(normPlat) || norm.includes(normAr)) {
      suggestedChannels.push(ch.platform);
    }
  });
  if (suggestedChannels.length === 0) {
    if (norm.includes('يوتيوب') || norm.includes('youtube')) suggestedChannels.push('YouTube');
    if (norm.includes('تيك توك') || norm.includes('tiktok')) suggestedChannels.push('TikTok');
    if (norm.includes('انستغرام') || norm.includes('انستا') || norm.includes('instagram')) suggestedChannels.push('Instagram');
    if (norm.includes('فيسبوك') || norm.includes('فيس') || norm.includes('facebook')) suggestedChannels.push('Facebook');
    if (norm.includes('تليجرام') || norm.includes('تيليجرام') || norm.includes('telegram')) suggestedChannels.push('Telegram');
  }
  if (suggestedChannels.length === 0) {
    suggestedChannels.push('YouTube'); // Fallback default
  }

  // Match Content Goals
  const suggestedContentGoals = HUMANITARIAN_CONTENT_GOALS.filter((g) => {
    if (g.code === 'REACH_VIEWS' && (norm.includes('مشاهدات') || norm.includes('متابعين') || norm.includes('انتشار'))) return true;
    if (g.code === 'ATTRACT_FUNDS_DONATIONS' && (norm.includes('دعم') || norm.includes('تبرعات') || norm.includes('تمويل') || norm.includes('مالي'))) return true;
    if (g.code === 'AD_REVENUE_REINVESTMENT' && (norm.includes('اعلانات') || norm.includes('ارباح') || norm.includes('عائد'))) return true;
    if (g.code === 'DOCUMENT_IMPACT' && (norm.includes('توثيق') || norm.includes('اثر') || norm.includes('تصوير') || norm.includes('نشر'))) return true;
    if (g.code === 'RAISE_AWARENESS_ADVOCACY' && (norm.includes('وعي') || norm.includes('تعريف') || norm.includes('صوت'))) return true;
    if (g.code === 'ATTRACT_VOLUNTEERS_PARTNERS' && (norm.includes('متطوعين') || norm.includes('شراكه') || norm.includes('فريق'))) return true;
    return false;
  });
  if (suggestedContentGoals.length === 0) {
    suggestedContentGoals.push(HUMANITARIAN_CONTENT_GOALS[0]); // Document impact
    suggestedContentGoals.push(HUMANITARIAN_CONTENT_GOALS[2]); // Attract funds
  }

  // Match Funding Models
  const suggestedFundingModels = HUMANITARIAN_FUNDING_MODELS.filter((fm) => {
    if (fm.code === 'CONTENT_AD_REVENUE' && (norm.includes('اعلانات') || norm.includes('مشاهدات') || norm.includes('ارباح يوتيوب') || norm.includes('عائد'))) return true;
    if (fm.code === 'CROWDFUNDING_DONATIONS' && (norm.includes('تبرعات') || norm.includes('دعم الجمهور') || norm.includes('مساهمات'))) return true;
    if (fm.code === 'SELF_FUNDED_PERSONAL' && (norm.includes('ذاتي') || norm.includes('شخصي') || norm.includes('مدخرات'))) return true;
    return false;
  });
  if (suggestedFundingModels.length === 0) {
    suggestedFundingModels.push(HUMANITARIAN_FUNDING_MODELS[0]); // Content ad revenue
    suggestedFundingModels.push(HUMANITARIAN_FUNDING_MODELS[1]); // Crowdfunding donations
  }

  // Match Org Nature
  let suggestedOrgNature = HUMANITARIAN_ORG_STRUCTURES[0]; // Individual Creator default
  if (norm.includes('فريق') || norm.includes('مجموعه') || norm.includes('شباب')) {
    suggestedOrgNature = HUMANITARIAN_ORG_STRUCTURES[1];
  } else if (norm.includes('لجنه') || norm.includes('رابطه') || norm.includes('اهالي')) {
    suggestedOrgNature = HUMANITARIAN_ORG_STRUCTURES[2];
  } else if (norm.includes('جمعيه') || norm.includes('مؤسسه') || norm.includes('منظمه')) {
    suggestedOrgNature = HUMANITARIAN_ORG_STRUCTURES[3];
  }

  const confidenceScore = Math.min(98, Math.max(45, matchedTokens.length * 15));

  const explanationArabic = `بناءً على نص مبادرتك: تم اقتراح القضية الأساسية («${primaryCategory.nameArabic}»)${
    secondaryCategories.length > 0
      ? ` مع قضايا مساندة: ${secondaryCategories.map((c) => c.nameArabic).join('، ')}`
      : ''
  }، موجهة لـ (${suggestedBeneficiaries.map((b) => b.nameArabic).join(' + ')}) في سياق (${suggestedContexts.map((c) => c.nameArabic).join(' + ')}).`;

  return {
    confidenceScore,
    matchedTokens,
    rawStatement,
    suggestedPrimaryCategory: primaryCategory,
    suggestedSecondaryCategories: secondaryCategories,
    suggestedInterventions: suggestedInterventions.length > 0 ? suggestedInterventions : [HUMANITARIAN_INTERVENTION_TYPES[0]],
    suggestedBeneficiaries,
    suggestedContexts,
    suggestedPhase,
    suggestedChannels,
    suggestedContentGoals,
    suggestedFundingModels,
    suggestedOrgNature,
    explanationArabic,
  };
}

/**
 * Searches humanitarian categories by multi-term keyword search
 */
export function searchHumanitarianCategories(query: string): HumanitarianCategory[] {
  const norm = normalizeArabicForHumanitarian(query);
  if (!norm) return HUMANITARIAN_ROOT_CATEGORIES;

  return HUMANITARIAN_ROOT_CATEGORIES.filter((cat) => {
    const nameNorm = normalizeArabicForHumanitarian(cat.nameArabic);
    const descNorm = normalizeArabicForHumanitarian(cat.shortDescription);
    const lowerQ = query.trim().toLowerCase();
    const kwMatch = cat.keywords.some((kw) =>
      normalizeArabicForHumanitarian(kw).includes(norm) || norm.includes(normalizeArabicForHumanitarian(kw))
    );
    const subMatch = cat.subDomains.some((sub) =>
      normalizeArabicForHumanitarian(sub).includes(norm)
    );
    const intlMatch =
      cat.nameEnglish.toLowerCase().includes(lowerQ) ||
      getHumanitarianCatLocalizedSearchText(cat.id).includes(lowerQ);

    return nameNorm.includes(norm) || descNorm.includes(norm) || kwMatch || subMatch || intlMatch;
  });
}
