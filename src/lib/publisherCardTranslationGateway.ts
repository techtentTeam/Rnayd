import { Language, Publisher } from '../types';
import { translations, formatAudienceCount, getCategoryLabel, getLifecycleLabel } from './i18n';

/**
 * SOVEREIGN PUBLISHER CARD DYNAMIC TRANSLATION GATEWAY & TOOLTIPS DICTIONARY
 * [CMD-2026-1005-CARD-DYNAMIC-TRANSLATION-GATEWAY-001]
 * Protocols: Protocol 18 (Dumb UI Decoupling), Protocol 43 (Loose Coupling), Protocol 88 (Zero-Waste Performance Shield)
 *
 * 1. البوابة المركزية الموحدة لترجمة القيم والبيانات المدخلة ديناميكياً في بطاقة الحمولة
 * 2. القاموس المركزي الموحد لتلميحات الأدوات والإرشاد التفاعلي
 */

const COUNTRY_NAMES_BY_LOCALE: Record<string, Partial<Record<Language, string>>> = {
  'فلسطين (غزة)': {
    en: 'Palestine (Gaza)',
    fr: 'Palestine (Gaza)',
    es: 'Palestina (Gaza)',
    de: 'Palästina (Gaza)',
    tr: 'Filistin (Gazze)',
    fa: 'فلسطین (غزه)',
    ur: 'فلسطین (غزہ)',
    id: 'Palestina (Gaza)',
    ru: 'Палестина (Газа)',
    ja: 'パレスチナ (ガザ)',
    zh: '巴勒斯坦 (加沙)',
    pt: 'Palestina (Gaza)',
    hi: 'फिलिस्तीन (गाजा)',
    sw: 'Palestina (Gaza)',
  },
  'فلسطين (غزة والضفة)': {
    en: 'Palestine (Gaza & West Bank)',
    fr: 'Palestine (Gaza & Cisjordanie)',
    es: 'Palestina (Gaza y Cisjordania)',
    de: 'Palästina (Gaza & Westjordanland)',
    tr: 'Filistin (Gazze ve Batı Şeria)',
    fa: 'فلسطین (غزه و کرانه باختری)',
    ur: 'فلسطین (غزہ اور مغربی کنارہ)',
    id: 'Palestina (Gaza & Tepi Barat)',
    ru: 'Палестина (Газа и Западный берег)',
    ja: 'パレスチナ (ガザ・西岸)',
    zh: '巴勒斯坦 (加沙与约旦河西岸)',
    pt: 'Palestina (Gaza e Cisjordânia)',
    hi: 'फिलिस्तीन (गाजा और वेस्ट बैंक)',
    sw: 'Palestina (Gaza na Ukingo wa Magharibi)',
  },
  'فلسطين': {
    en: 'Palestine',
    fr: 'Palestine',
    es: 'Palestina',
    de: 'Palästina',
    tr: 'Filistin',
    fa: 'فلسطین',
    ur: 'فلسطین',
    id: 'Palestina',
    ru: 'Палестина',
    ja: 'パレスチナ',
    zh: '巴勒斯坦',
    pt: 'Palestina',
    hi: 'फिलिस्तीन',
    sw: 'Palestina',
  },
  'السودان': {
    en: 'Sudan',
    fr: 'Soudan',
    es: 'Sudán',
    de: 'Sudan',
    tr: 'Sudan',
    fa: 'سودان',
    ur: 'سوڈان',
    id: 'Sudan',
    ru: 'Судан',
    ja: 'スーダン',
    zh: '苏丹',
    pt: 'Sudão',
    hi: 'सूडान',
    sw: 'Sudani',
  },
  'الصومال': {
    en: 'Somalia',
    fr: 'Somalie',
    es: 'Somalia',
    de: 'Somalia',
    tr: 'Somali',
    fa: 'سومالی',
    ur: 'صومالیہ',
    id: 'Somalia',
    ru: 'Сомали',
    ja: 'ソマリア',
    zh: '索马里',
    pt: 'Somália',
    hi: 'सोमालिया',
    sw: 'Somalia',
  },
  'اليمن': {
    en: 'Yemen',
    fr: 'Yémen',
    es: 'Yemen',
    de: 'Jemen',
    tr: 'Yemen',
    fa: 'یمن',
    ur: 'یمن',
    id: 'Yaman',
    ru: 'Йемен',
    ja: 'イエメン',
    zh: '也门',
    pt: 'Iêmen',
    hi: 'यमन',
    sw: 'Yemeni',
  },
  'سوريا': {
    en: 'Syria',
    fr: 'Syrie',
    es: 'Siria',
    de: 'Syrien',
    tr: 'Suriye',
    fa: 'سوریه',
    ur: 'شام',
    id: 'Suriah',
    ru: 'Сирия',
    ja: 'シリア',
    zh: '叙利亚',
    pt: 'Síria',
    hi: 'सीरिया',
    sw: 'Syria',
  },
  'مصر': {
    en: 'Egypt',
    fr: 'Égypte',
    es: 'Egipto',
    de: 'Ägypten',
    tr: 'Mısır',
    fa: 'مصر',
    ur: 'مصر',
    id: 'Mesir',
    ru: 'Египет',
    ja: 'エジプト',
    zh: '埃及',
    pt: 'Egito',
    hi: 'मिस्र',
    sw: 'Misri',
  },
  'لبنان': {
    en: 'Lebanon',
    fr: 'Liban',
    es: 'Líbano',
    de: 'Libanon',
    tr: 'Lübnan',
    fa: 'لبنان',
    ur: 'لبنان',
    id: 'Lebanon',
    ru: 'Ливан',
    ja: 'レバノン',
    zh: '黎巴嫩',
    pt: 'Líbano',
    hi: 'लेबनान',
    sw: 'Lebanon',
  },
  'باكستان': {
    en: 'Pakistan',
    fr: 'Pakistan',
    es: 'Pakistán',
    de: 'Pakistan',
    tr: 'Pakistan',
    fa: 'پاکستان',
    ur: 'پاکستان',
    id: 'Pakistan',
    ru: 'Пакистан',
    ja: 'パキスタン',
    zh: '巴基斯坦',
    pt: 'Paquistão',
    hi: 'पाकिस्तान',
    sw: 'Pakistani',
  },
  'هايتي': {
    en: 'Haiti',
    fr: 'Haïti',
    es: 'Haití',
    de: 'Haiti',
    tr: 'Haiti',
    fa: 'هائیتی',
    ur: 'ہیٹی',
    id: 'Haiti',
    ru: 'Гаити',
    ja: 'ハイチ',
    zh: '海地',
    pt: 'Haiti',
    hi: 'हैती',
    sw: 'Haiti',
  },
  'أوكرانيا': {
    en: 'Ukraine',
    fr: 'Ukraine',
    es: 'Ucrania',
    de: 'Ukraine',
    tr: 'Ukrayna',
    fa: 'اوکراین',
    ur: 'یوکرین',
    id: 'Ukraina',
    ru: 'Украина',
    ja: 'ウクライナ',
    zh: '乌克兰',
    pt: 'Ucrânia',
    hi: 'यूक्रेन',
    sw: 'Ukraine',
  },
  'جمهورية الكونغو الديمقراطية': {
    en: 'DR Congo',
    fr: 'RD Congo',
    es: 'RD Congo',
    de: 'DR Kongo',
    tr: 'DC Kongo',
    fa: 'جمهوری دموکراتیک کنگو',
    ur: 'جمہوری جمہوریہ کانگو',
    id: 'RD Kongo',
    ru: 'ДР Конго',
    ja: 'コンゴ民主共和国',
    zh: '刚果民主共和国',
    pt: 'RD Congo',
    hi: 'कांगो लोकतांत्रिक गणराज्य',
    sw: 'Kongo ya Kidemokrasia',
  },
  'ميانمار وبنغلاديش': {
    en: 'Myanmar & Bangladesh',
    fr: 'Myanmar et Bangladesh',
    es: 'Myanmar y Bangladesh',
    de: 'Myanmar & Bangladesch',
    tr: 'Myanmar ve Bangladeş',
    fa: 'میانمار و بنگلادش',
    ur: 'میانمار اور بنگلہ دیش',
    id: 'Myanmar & Bangladesh',
    ru: 'Мьянма и Бангладеш',
    ja: 'ミャンマーとバングラデシュ',
    zh: '缅甸与孟加拉国',
    pt: 'Mianmar e Bangladesh',
    hi: 'म्यांमार और बांग्लादेश',
    sw: 'Myanmar na Bangladesh',
  },
};

/**
 * Translates any country, hotspot, or territory identifier across all 15 supported languages
 * through the sovereign central dictionary gateway.
 */
export function formatLocalizedCountry(rawCountry: string | undefined, lang: Language): string {
  if (!rawCountry) return '';
  if (lang === 'ar') return rawCountry;

  const normalized = rawCountry.trim();
  const directMatch = COUNTRY_NAMES_BY_LOCALE[normalized];
  if (directMatch && directMatch[lang]) {
    return directMatch[lang]!;
  }

  // Check partial key matches
  for (const [key, translations] of Object.entries(COUNTRY_NAMES_BY_LOCALE)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      if (translations[lang]) return translations[lang]!;
      if (translations.en) return translations.en;
    }
  }

  return rawCountry;
}

export interface CardInteractiveTooltips {
  audienceTooltip: string;
  categoryTooltip: string;
  lifecycleTooltip: string;
  directSpotlightTooltip: string;
  verificationTooltip: string;
  supporterAccountTooltip: string;
  openLinkTooltip: string;
  fieldTeamTooltip: string;
  targetBeneficiariesTooltip: string;
  fieldScopeTooltip: string;
  getRankTooltip: (rankIndex?: number) => string;
}

/**
 * Returns comprehensive, centralized interactive tooltips and guidance for any publisher card
 * derived exclusively from the central dictionary across all 15 locales.
 */
export function getPublisherCardTooltips(
  publisher: Publisher,
  lang: Language,
  isSupported?: boolean
): CardInteractiveTooltips {
  const t = translations[lang] || translations.ar;
  const audienceFormatted = formatAudienceCount(publisher.subscribersCount, lang);

  return {
    audienceTooltip: audienceFormatted
      ? `${t.channelAudienceTooltip}: ${audienceFormatted}`
      : t.channelAudienceTooltip,
    categoryTooltip: `${t.channelCategoryTooltip}: ${getCategoryLabel(publisher.category, lang)}`,
    lifecycleTooltip: `${t.channelLifecycleTooltip}: ${getLifecycleLabel(publisher.lifecycleStage, lang)}`,
    directSpotlightTooltip: t.channelDirectSpotlightTooltip,
    verificationTooltip:
      publisher.verificationLevel === 'PLATINUM'
        ? t.platinumVerificationTooltip
        : t.goldVerificationTooltip,
    supporterAccountTooltip: isSupported
      ? t.removeSupporterAccountTooltip
      : t.addSupporterAccountTooltip,
    openLinkTooltip: t.openChannelLinkTooltip,
    fieldTeamTooltip: t.fieldTeamTooltip,
    targetBeneficiariesTooltip: t.targetBeneficiariesTooltip,
    fieldScopeTooltip: t.fieldScopeTooltip,
    getRankTooltip: (rankIndex?: number) => {
      if (!rankIndex) return '';
      if (rankIndex === 1) return t.rank1Tooltip;
      if (rankIndex === 2) return t.rank2Tooltip;
      if (rankIndex === 3) return t.rank3Tooltip;
      return `${t.rankGeneralTooltip} (#${rankIndex})`;
    },
  };
}

export interface CardUiLabels {
  detailsBtn: string;
  hideDetailsBtn: string;
  visitsLabel: string;
  fairScoreLabel: string;
}

const CARD_UI_LABELS_15: Record<Language, Pick<CardUiLabels, 'detailsBtn' | 'hideDetailsBtn'>> = {
  ar: { detailsBtn: 'تفاصيل', hideDetailsBtn: 'إخفاء' },
  en: { detailsBtn: 'Details', hideDetailsBtn: 'Hide' },
  fa: { detailsBtn: 'جزئیات', hideDetailsBtn: 'پنهان' },
  ur: { detailsBtn: 'تفصیلات', hideDetailsBtn: 'چھپائیں' },
  fr: { detailsBtn: 'Détails', hideDetailsBtn: 'Masquer' },
  es: { detailsBtn: 'Detalles', hideDetailsBtn: 'Ocultar' },
  de: { detailsBtn: 'Details', hideDetailsBtn: 'Ausblenden' },
  tr: { detailsBtn: 'Detaylar', hideDetailsBtn: 'Gizle' },
  id: { detailsBtn: 'Detail', hideDetailsBtn: 'Tutup' },
  ru: { detailsBtn: 'Детали', hideDetailsBtn: 'Скрыть' },
  ja: { detailsBtn: '詳細', hideDetailsBtn: '閉じる' },
  zh: { detailsBtn: '详情', hideDetailsBtn: '收起' },
  pt: { detailsBtn: 'Detalhes', hideDetailsBtn: 'Ocultar' },
  hi: { detailsBtn: 'विवरण', hideDetailsBtn: 'छुपाएं' },
  sw: { detailsBtn: 'Maelezo', hideDetailsBtn: 'Ficha' },
};

export function getCardUiLabels(lang: Language): CardUiLabels {
  const t = translations[lang] || translations.ar;
  const pair = CARD_UI_LABELS_15[lang] || CARD_UI_LABELS_15.ar;
  return {
    detailsBtn: pair.detailsBtn,
    hideDetailsBtn: pair.hideDetailsBtn,
    visitsLabel: t.totalOutboundVisits,
    fairScoreLabel: t.fairOpportunityScore,
  };
}

