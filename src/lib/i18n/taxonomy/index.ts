import type {
  CategoryPathItem,
  ContentCreatorCategoryItem,
  Language,
} from '../../../types';
import type {
  ContentGoal,
  CrisisContext,
  DigitalDocumentationChannel,
  FundingModel,
  HumanitarianCategory,
  HumanitarianClassificationSuggestion,
  HumanitarianInterventionType,
  OperationalPhase,
  OrganizationalNature,
  TargetBeneficiaryGroup,
} from '../../../modules/humanitarian-taxonomy/types';
import { getTaxonomyUiDict, TAXONOMY_NLP_PRESETS, type TaxonomyUiDict } from './uiLabels';
import { CREATOR_DESCS_PART1, CREATOR_NAMES_PART1, type NonArEnLangMap, type NonArLangMap } from './creatorLabelsPart1';
import { CREATOR_DESCS_PART2, CREATOR_NAMES_PART2 } from './creatorLabelsPart2';
import {
  HUMANITARIAN_CAT_DESCS,
  HUMANITARIAN_CAT_NAMES,
  HUMANITARIAN_CAT_SUBDOMAINS,
} from './humanitarianCatsLabels';
import {
  HUMANITARIAN_BEN_NAMES,
  HUMANITARIAN_BEN_VULN,
  HUMANITARIAN_CHANNEL_NAMES,
  HUMANITARIAN_CTX_NAMES,
  HUMANITARIAN_CTX_NATURE,
  HUMANITARIAN_FUNDING_DESCS,
  HUMANITARIAN_FUNDING_NAMES,
  HUMANITARIAN_GOAL_DESCS,
  HUMANITARIAN_GOAL_NAMES,
  HUMANITARIAN_INT_DESCS,
  HUMANITARIAN_INT_NAMES,
  HUMANITARIAN_ORG_DESCS,
  HUMANITARIAN_ORG_NAMES,
  HUMANITARIAN_PHASE_DESCS,
  HUMANITARIAN_PHASE_NAMES,
} from './humanitarianAxesLabels';

export type { TaxonomyUiDict, TaxonomyUiKey } from './uiLabels';

const RTL_LANGS = new Set<Language>(['ar', 'fa', 'ur']);

const ALL_CREATOR_NAMES: Record<string, NonArEnLangMap> = {
  ...CREATOR_NAMES_PART1,
  ...CREATOR_NAMES_PART2,
};

const ALL_CREATOR_DESCS: Record<string, NonArLangMap> = {
  ...CREATOR_DESCS_PART1,
  ...CREATOR_DESCS_PART2,
};

const ALL_SEARCH_LANGS: Language[] = [
  'ar', 'en', 'fa', 'ur', 'fr', 'es', 'de', 'tr', 'id', 'ru', 'ja', 'zh', 'pt', 'hi', 'sw',
];

export function resolveTaxonomyLang(lang?: Language, isAr?: boolean): Language {
  if (lang && TAXONOMY_NLP_PRESETS[lang]) return lang;
  if (isAr === false) return 'en';
  return 'ar';
}

export function isRtlTaxonomyLang(lang: Language): boolean {
  return RTL_LANGS.has(lang);
}

export function getTaxonomyUi(lang?: Language): TaxonomyUiDict {
  return getTaxonomyUiDict(resolveTaxonomyLang(lang));
}

export function formatTaxonomyText(
  template: string,
  vars: Record<string, string | number>
): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replace(new RegExp(`\\{${key}\\}`, 'g'), String(value)),
    template
  );
}

export function getLocalizedNlpPresets(lang: Language): string[] {
  const safe = resolveTaxonomyLang(lang);
  return TAXONOMY_NLP_PRESETS[safe] || TAXONOMY_NLP_PRESETS.en;
}

export function getLocalizedCreatorNameById(
  id: string,
  nameAr: string,
  nameEn: string,
  lang: Language
): string {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return nameAr;
  if (safe === 'en') return nameEn;
  return ALL_CREATOR_NAMES[id]?.[safe] || nameEn || nameAr;
}

export function getLocalizedCreatorName(
  item: Pick<ContentCreatorCategoryItem, 'id' | 'nameAr' | 'nameEn'>,
  lang: Language
): string {
  return getLocalizedCreatorNameById(item.id, item.nameAr, item.nameEn, lang);
}

export function getLocalizedCreatorDesc(
  item: Pick<ContentCreatorCategoryItem, 'id' | 'descriptionAr'>,
  lang: Language
): string | undefined {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return item.descriptionAr;
  return ALL_CREATOR_DESCS[item.id]?.[safe] || ALL_CREATOR_DESCS[item.id]?.en || item.descriptionAr;
}

export function getLocalizedCreatorPath(path: CategoryPathItem[], lang: Language): string {
  const safe = resolveTaxonomyLang(lang);
  const joiner = isRtlTaxonomyLang(safe) ? ' ← ' : ' → ';
  return path.map((p) => getLocalizedCreatorNameById(p.id, p.nameAr, p.nameEn, safe)).join(joiner);
}

export function getLocalizedHumanitarianCat(
  cat: Pick<
    HumanitarianCategory,
    'id' | 'nameArabic' | 'nameEnglish' | 'shortDescription' | 'subDomains'
  >,
  lang: Language
): { name: string; desc: string; subDomains: string[] } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') {
    return { name: cat.nameArabic, desc: cat.shortDescription, subDomains: cat.subDomains };
  }
  const name =
    safe === 'en'
      ? cat.nameEnglish
      : HUMANITARIAN_CAT_NAMES[cat.id]?.[safe] || cat.nameEnglish;
  const desc = HUMANITARIAN_CAT_DESCS[cat.id]?.[safe] || HUMANITARIAN_CAT_DESCS[cat.id]?.en || cat.shortDescription;
  const subDomains = HUMANITARIAN_CAT_SUBDOMAINS[cat.id]?.[safe] || HUMANITARIAN_CAT_SUBDOMAINS[cat.id]?.en || cat.subDomains;
  return { name, desc, subDomains };
}

export function getLocalizedIntervention(
  inv: Pick<HumanitarianInterventionType, 'id' | 'nameArabic' | 'nameEnglish' | 'description'>,
  lang: Language
): { name: string; desc: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: inv.nameArabic, desc: inv.description };
  const name = safe === 'en' ? inv.nameEnglish : HUMANITARIAN_INT_NAMES[inv.id]?.[safe] || inv.nameEnglish;
  const desc = HUMANITARIAN_INT_DESCS[inv.id]?.[safe] || HUMANITARIAN_INT_DESCS[inv.id]?.en || inv.description;
  return { name, desc };
}

export function getLocalizedBeneficiary(
  ben: Pick<TargetBeneficiaryGroup, 'id' | 'nameArabic' | 'nameEnglish' | 'vulnerabilityFactor'>,
  lang: Language
): { name: string; vulnerability: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: ben.nameArabic, vulnerability: ben.vulnerabilityFactor };
  const name = safe === 'en' ? ben.nameEnglish : HUMANITARIAN_BEN_NAMES[ben.id]?.[safe] || ben.nameEnglish;
  const vulnerability =
    HUMANITARIAN_BEN_VULN[ben.id]?.[safe] || HUMANITARIAN_BEN_VULN[ben.id]?.en || ben.vulnerabilityFactor;
  return { name, vulnerability };
}

export function getLocalizedContext(
  ctx: Pick<CrisisContext, 'id' | 'nameArabic' | 'nameEnglish' | 'nature'>,
  lang: Language
): { name: string; natureLabel: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') {
    const arNature: Record<string, string> = {
      WAR_CONFLICT: 'حرب ونزاع مسلح',
      NATURAL_DISASTER: 'كارثة طبيعية',
      CLIMATE_ENVIRONMENT: 'مناخي وبيئي',
      ECONOMIC_SOCIAL: 'اقتصادي وبنيوي',
      HEALTH_EMERGENCY: 'طوارئ صحية',
    };
    return { name: ctx.nameArabic, natureLabel: arNature[ctx.nature] || ctx.nature };
  }
  const name = safe === 'en' ? ctx.nameEnglish : HUMANITARIAN_CTX_NAMES[ctx.id]?.[safe] || ctx.nameEnglish;
  const natureLabel =
    HUMANITARIAN_CTX_NATURE[ctx.nature]?.[safe] || HUMANITARIAN_CTX_NATURE[ctx.nature]?.en || ctx.nature;
  return { name, natureLabel };
}

export function getLocalizedPhase(
  phase: Pick<OperationalPhase, 'id' | 'nameArabic' | 'nameEnglish' | 'description'>,
  lang: Language
): { name: string; desc: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: phase.nameArabic, desc: phase.description };
  const name = safe === 'en' ? phase.nameEnglish : HUMANITARIAN_PHASE_NAMES[phase.id]?.[safe] || phase.nameEnglish;
  const desc = HUMANITARIAN_PHASE_DESCS[phase.id]?.[safe] || HUMANITARIAN_PHASE_DESCS[phase.id]?.en || phase.description;
  return { name, desc };
}

export function getLocalizedChannel(
  ch: Pick<DigitalDocumentationChannel, 'id' | 'nameArabic' | 'platform'>,
  lang: Language
): string {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return ch.nameArabic;
  return HUMANITARIAN_CHANNEL_NAMES[ch.id]?.[safe] || HUMANITARIAN_CHANNEL_NAMES[ch.id]?.en || ch.platform;
}

export function getLocalizedContentGoal(
  cg: Pick<ContentGoal, 'id' | 'nameArabic' | 'description'>,
  lang: Language
): { name: string; desc: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: cg.nameArabic, desc: cg.description };
  const enGoalNames: Record<string, string> = {
    'cg-document-impact': 'Document Impact & Field Results',
    'cg-reach-views': 'Expand Reach, Views & Followers',
    'cg-attract-funds': 'Attract Financial Support to Sustain',
    'cg-ad-revenue': 'Reinvest Platform Ad Revenue',
    'cg-raise-awareness': 'Raise Crisis Awareness & Proof of Need',
    'cg-attract-volunteers': 'Recruit Volunteers & Partnerships',
  };
  const name = safe === 'en' ? enGoalNames[cg.id] || cg.nameArabic : HUMANITARIAN_GOAL_NAMES[cg.id]?.[safe] || enGoalNames[cg.id] || cg.nameArabic;
  const desc = HUMANITARIAN_GOAL_DESCS[cg.id]?.[safe] || HUMANITARIAN_GOAL_DESCS[cg.id]?.en || cg.description;
  return { name, desc };
}

export function getLocalizedFundingModel(
  fm: Pick<FundingModel, 'id' | 'nameArabic' | 'description'>,
  lang: Language
): { name: string; desc: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: fm.nameArabic, desc: fm.description };
  const enFundingNames: Record<string, string> = {
    'fm-content-ad-rev': 'Content Ad & View Revenue (YouTube/TikTok)',
    'fm-crowd-donations': 'Public Donations & Solidarity Crowdfunding',
    'fm-self-funded': 'Self-Funded by Founders & Volunteers',
    'fm-sponsorships': 'Responsible Commercial Sponsorships',
    'fm-in-kind': 'In-Kind Food, Medical & Supply Support',
    'fm-hybrid': 'Multi-Source Hybrid Sustainability Model',
  };
  const name = safe === 'en' ? enFundingNames[fm.id] || fm.nameArabic : HUMANITARIAN_FUNDING_NAMES[fm.id]?.[safe] || enFundingNames[fm.id] || fm.nameArabic;
  const desc = HUMANITARIAN_FUNDING_DESCS[fm.id]?.[safe] || HUMANITARIAN_FUNDING_DESCS[fm.id]?.en || fm.description;
  return { name, desc };
}

export function getLocalizedOrgNature(
  org: Pick<OrganizationalNature, 'id' | 'nameArabic' | 'description'>,
  lang: Language
): { name: string; desc: string } {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return { name: org.nameArabic, desc: org.description };
  const enOrgNames: Record<string, string> = {
    'org-individual': 'Independent Individual Initiative',
    'org-volunteer-team': 'Informal Youth & Field Volunteer Team',
    'org-community-committee': 'Neighborhood or Camp Community Committee',
    'org-registered-ngo': 'Registered Non-Profit Association / NGO',
    'org-grassroots-coalition': 'Grassroots Solidarity Coalition',
  };
  const name = safe === 'en' ? enOrgNames[org.id] || org.nameArabic : HUMANITARIAN_ORG_NAMES[org.id]?.[safe] || enOrgNames[org.id] || org.nameArabic;
  const desc = HUMANITARIAN_ORG_DESCS[org.id]?.[safe] || HUMANITARIAN_ORG_DESCS[org.id]?.en || org.description;
  return { name, desc };
}

export function getLocalizedHumanitarianExplanation(
  suggestion: HumanitarianClassificationSuggestion,
  lang: Language
): string {
  const safe = resolveTaxonomyLang(lang);
  if (safe === 'ar') return suggestion.explanationArabic;
  const ui = getTaxonomyUi(safe);
  const primary = getLocalizedHumanitarianCat(suggestion.suggestedPrimaryCategory, safe).name;
  const secondaries = suggestion.suggestedSecondaryCategories.map((c) => getLocalizedHumanitarianCat(c, safe).name);
  const bens = suggestion.suggestedBeneficiaries.map((b) => getLocalizedBeneficiary(b, safe).name);
  const ctxs = suggestion.suggestedContexts.map((c) => getLocalizedContext(c, safe).name);
  const sep = ui.formulaJoiner;
  const secStr = secondaries.length > 0 ? ` (${ui.nlpCard1Secondary} ${secondaries.join(', ')})` : '';
  return `${primary}${secStr} — ${bens.join(sep) || ui.formulaFallbackBen} — ${ctxs.join(sep) || ui.formulaFallbackCtx}.`;
}

export function getCreatorLocalizedSearchText(id: string): string {
  const parts: string[] = [];
  const names = ALL_CREATOR_NAMES[id];
  const descs = ALL_CREATOR_DESCS[id];
  for (const l of ALL_SEARCH_LANGS) {
    if (l !== 'ar' && l !== 'en' && names?.[l]) parts.push(names[l]);
    if (l !== 'ar' && descs?.[l]) parts.push(descs[l]);
  }
  return parts.join(' ').toLowerCase();
}

export function getHumanitarianCatLocalizedSearchText(id: string): string {
  const parts: string[] = [];
  const names = HUMANITARIAN_CAT_NAMES[id];
  const descs = HUMANITARIAN_CAT_DESCS[id];
  const subs = HUMANITARIAN_CAT_SUBDOMAINS[id];
  for (const l of ALL_SEARCH_LANGS) {
    if (l !== 'ar' && l !== 'en' && names?.[l]) parts.push(names[l]);
    if (l !== 'ar' && descs?.[l]) parts.push(descs[l]);
    if (l !== 'ar' && subs?.[l]) parts.push(subs[l].join(' '));
  }
  return parts.join(' ').toLowerCase();
}

export {
  HUMANITARIAN_BEN_NAMES,
  HUMANITARIAN_CTX_NAMES,
  HUMANITARIAN_INT_NAMES,
  HUMANITARIAN_PHASE_NAMES,
  HUMANITARIAN_CHANNEL_NAMES,
  HUMANITARIAN_GOAL_NAMES,
  HUMANITARIAN_FUNDING_NAMES,
  HUMANITARIAN_ORG_NAMES,
};
