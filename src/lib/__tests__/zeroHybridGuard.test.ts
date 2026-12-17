import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { SUPPORTED_LANGUAGES } from '../i18n/translator';
import type { Language } from '../../types';
import {
  BUNDLE_3A_AR,
  BUNDLE_3A_EN,
  BUNDLE_3A_FA,
  BUNDLE_3A_UR,
  BUNDLE_3A_FR,
  BUNDLE_3A_ES,
  BUNDLE_3A_DE,
  BUNDLE_3A_TR,
  BUNDLE_3A_ID,
  BUNDLE_3A_RU,
  BUNDLE_3A_JA,
  BUNDLE_3A_ZH,
  BUNDLE_3A_PT,
  BUNDLE_3A_HI,
  BUNDLE_3A_SW,
} from '../i18n/bundles/bundle3a';
import {
  BUNDLE_3B_JASMINE_LOCALES,
  BUNDLE_3B_SUPPORTER_LOCALES,
} from '../i18n/bundles/bundle3b';
import {
  BUNDLE_3C_CORE_LOCALES,
  BUNDLE_3C_OPS_LOCALES,
  BUNDLE_3C_KNOWLEDGE_LOCALES,
} from '../i18n/bundles/bundle3c';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');

function collectComponentFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(PROJECT_ROOT, fullPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (
        entry.name === '__tests__' ||
        entry.name === 'PublisherPortal'
      ) {
        continue;
      }
      results.push(...collectComponentFiles(fullPath));
    } else if (entry.isFile() && /\.(ts|tsx)$/.test(entry.name)) {
      if (
        relPath.endsWith('/PublisherOpportunityCard.tsx') ||
        relPath.endsWith('/opportunity/OpportunityAdoptionBox.tsx') ||
        relPath.endsWith('/opportunity/OpportunityFooterActions.tsx') ||
        relPath.endsWith('/opportunity/OpportunityHeaderBadges.tsx') ||
        relPath.endsWith('/opportunity/OpportunityTaxonomyBadges.tsx')
      ) {
        continue;
      }
      results.push(relPath);
    }
  }
  return results.sort();
}

const BUNDLE_3A_LOCALES: Record<Language, Record<string, string>> = {
  ar: BUNDLE_3A_AR as unknown as Record<string, string>,
  en: BUNDLE_3A_EN as unknown as Record<string, string>,
  fa: BUNDLE_3A_FA as unknown as Record<string, string>,
  ur: BUNDLE_3A_UR as unknown as Record<string, string>,
  fr: BUNDLE_3A_FR as unknown as Record<string, string>,
  es: BUNDLE_3A_ES as unknown as Record<string, string>,
  de: BUNDLE_3A_DE as unknown as Record<string, string>,
  tr: BUNDLE_3A_TR as unknown as Record<string, string>,
  id: BUNDLE_3A_ID as unknown as Record<string, string>,
  ru: BUNDLE_3A_RU as unknown as Record<string, string>,
  ja: BUNDLE_3A_JA as unknown as Record<string, string>,
  zh: BUNDLE_3A_ZH as unknown as Record<string, string>,
  pt: BUNDLE_3A_PT as unknown as Record<string, string>,
  hi: BUNDLE_3A_HI as unknown as Record<string, string>,
  sw: BUNDLE_3A_SW as unknown as Record<string, string>,
};

const PHASE_3_REFACTORED_FILES = [
  'src/components/BlogArticleModal.tsx',
  'src/components/ErrorDictionaryExplorer.tsx',
  'src/components/AIAssistantDrawer.tsx',
  'src/components/AdminPortalView.tsx',
  'src/components/SupervisorLinksReview.tsx',
  'src/components/UnIntelligenceBriefModal.tsx',
  'src/components/SovereignCelebrityCovenant.tsx',
  'src/components/SupportStopwatchWidget.tsx',
  'src/components/JasmineSectorView.tsx',
  'src/components/SupporterTimeline.tsx',
  'src/components/JasmineOneWayGuidanceModal.tsx',
  'src/components/knowledge/BlogArticleBody.tsx',
  'src/components/knowledge/ErrorDictionaryControls.tsx',
  'src/components/knowledge/ErrorDictionaryCard.tsx',
  'src/components/knowledge/AssistantKnowledgeAccordion.tsx',
  'src/components/admin/VerificationQueueTab.tsx',
  'src/components/admin/VerificationQueueItemCard.tsx',
  'src/components/admin/VerificationDecisionModal.tsx',
  'src/components/admin/AdminRegisteredPublishersList.tsx',
  'src/components/unRadar/AgencyFilterBar.tsx',
  'src/components/unRadar/ClusterFilterBar.tsx',
  'src/components/unRadar/CountryProfileCard.tsx',
  'src/components/unRadar/AlertCard.tsx',
  'src/components/covenant/CovenantHeader.tsx',
  'src/components/covenant/CovenantArticlesList.tsx',
  'src/components/covenant/CovenantForm.tsx',
  'src/components/covenant/CovenantCompletionModal.tsx',
  'src/components/features/GeographicalHeatmap.tsx',
  'src/components/features/ImpactCalculator.tsx',
  'src/components/features/IntegrityHealthRadar.tsx',
  'src/components/features/PredictiveGrowthChart.tsx',
  'src/components/features/SovereignVault.tsx',
];

describe('Phase 3 Zero-Hybrid Regression Guard', () => {
  it('bans all hardcoded binary ar/en ternaries in purged src/components files', () => {
    const componentsDir = path.join(PROJECT_ROOT, 'src/components');
    const files = collectComponentFiles(componentsDir);
    expect(files.length).toBeGreaterThan(20);

    const forbiddenPatterns: Array<{ name: string; regex: RegExp }> = [
      { name: 'isAr ? ternary', regex: /\bisAr\s+\?/ },
      { name: 'lang === ar/en ternary', regex: /\blang\s*===\s*['"](?:ar|en)['"]\s+\?/ },
      { name: 'resolvedLang === ar/en ternary', regex: /\bresolvedLang\s*===\s*['"](?:ar|en)['"]\s+\?/ },
      { name: 'hardcoded ar-EG : en-US locale', regex: /'ar-EG'\s*:\s*'en-US'/ },
      { name: 'fallback || (isAr ? ...)', regex: /\|\|\s*\(isAr\s+\?/ },
    ];

    const violations: string[] = [];
    for (const relPath of files) {
      const content = fs.readFileSync(path.join(PROJECT_ROOT, relPath), 'utf8');
      for (const { name, regex } of forbiddenPatterns) {
        if (regex.test(content)) {
          violations.push(`${relPath} [${name}]`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('verifies full 15-locale key parity and non-empty distinct values across bundles 3a, 3b, 3c', () => {
    const bundleSuites: Array<{
      name: string;
      locales: Record<Language, Record<string, unknown>>;
      allowedSameAsAr?: Set<string>;
    }> = [
      {
        name: 'bundle3a',
        locales: BUNDLE_3A_LOCALES as unknown as Record<Language, Record<string, unknown>>,
      },
      {
        name: 'bundle3b-jasmine',
        locales: BUNDLE_3B_JASMINE_LOCALES as unknown as Record<Language, Record<string, unknown>>,
      },
      {
        name: 'bundle3b-supporter',
        locales: BUNDLE_3B_SUPPORTER_LOCALES as unknown as Record<Language, Record<string, unknown>>,
        allowedSameAsAr: new Set(['mkCountry']),
      },
      {
        name: 'bundle3c-core',
        locales: BUNDLE_3C_CORE_LOCALES as unknown as Record<Language, Record<string, unknown>>,
      },
      {
        name: 'bundle3c-ops',
        locales: BUNDLE_3C_OPS_LOCALES as unknown as Record<Language, Record<string, unknown>>,
        allowedSameAsAr: new Set(['hmRafah']),
      },
      {
        name: 'bundle3c-knowledge',
        locales: BUNDLE_3C_KNOWLEDGE_LOCALES as unknown as Record<Language, Record<string, unknown>>,
      },
    ];

    const stringifyVal = (v: unknown): string =>
      Array.isArray(v) ? v.map((item) => String(item)).join('|') : String(v);

    for (const suite of bundleSuites) {
      const arDict = suite.locales.ar;
      const enDict = suite.locales.en;
      const arKeys = Object.keys(arDict).sort();

      expect(arKeys.length, `${suite.name} arKeys`).toBeGreaterThan(0);

      for (const lang of SUPPORTED_LANGUAGES) {
        const dict = suite.locales[lang];
        expect(dict, `${suite.name} missing locale ${lang}`).toBeDefined();
        const keys = Object.keys(dict).sort();
        expect(keys, `${suite.name} key parity for ${lang}`).toEqual(arKeys);

        for (const key of keys) {
          const val = dict[key];
          if (Array.isArray(arDict[key])) {
            expect(Array.isArray(val), `${suite.name}.${lang}.${key} array`).toBe(true);
            const arr = val as unknown[];
            expect(arr.length, `${suite.name}.${lang}.${key} length`).toBe(
              (arDict[key] as unknown[]).length
            );
            arr.forEach((entry, idx) => {
              expect(typeof entry, `${suite.name}.${lang}.${key}[${idx}]`).toBe('string');
              expect((entry as string).trim().length).toBeGreaterThan(0);
            });
          } else {
            expect(typeof val, `${suite.name}.${lang}.${key} type`).toBe('string');
            expect((val as string).trim().length, `${suite.name}.${lang}.${key} empty`).toBeGreaterThan(0);
          }

          if (lang !== 'ar' && lang !== 'en') {
            if (!suite.allowedSameAsAr?.has(key)) {
              expect(
                stringifyVal(val),
                `${suite.name}.${lang}.${key} leaked Arabic`
              ).not.toBe(stringifyVal(arDict[key]));
            }
          }
        }

        if (lang !== 'ar' && lang !== 'en') {
          const distinctFromEnCount = keys.filter(
            (k) => stringifyVal(dict[k]) !== stringifyVal(enDict[k])
          ).length;
          expect(
            distinctFromEnCount,
            `${suite.name}.${lang} appears untranslated from English`
          ).toBeGreaterThan(Math.floor(keys.length * 0.85));
        }
      }
    }
  });

  it('enforces the 400-line ceiling on all Phase 3 refactored component files', () => {
    const oversized: string[] = [];
    for (const relPath of PHASE_3_REFACTORED_FILES) {
      const fullPath = path.join(PROJECT_ROOT, relPath);
      expect(fs.existsSync(fullPath), `Missing file ${relPath}`).toBe(true);
      const lineCount = fs.readFileSync(fullPath, 'utf8').split('\n').length;
      if (lineCount > 400) {
        oversized.push(`${relPath}: ${lineCount} lines`);
      }
    }
    expect(oversized).toEqual([]);
  });
});
