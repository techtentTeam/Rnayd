// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';
import type { Language } from '../../../types';
import { CREATOR_TAXONOMY_ITEMS } from '../../../data/creatorTaxonomyData';
import {
  HUMANITARIAN_ROOT_CATEGORIES,
  HUMANITARIAN_INTERVENTION_TYPES,
  HUMANITARIAN_BENEFICIARY_GROUPS,
  HUMANITARIAN_CRISIS_CONTEXTS,
  HUMANITARIAN_OPERATIONAL_PHASES,
  DIGITAL_DOCUMENTATION_CHANNELS,
  HUMANITARIAN_CONTENT_GOALS,
  HUMANITARIAN_FUNDING_MODELS,
  HUMANITARIAN_ORG_STRUCTURES,
  classifyHumanitarianInitiativeStatement,
} from '../../../modules/humanitarian-taxonomy';
import {
  getLocalizedBeneficiary,
  getLocalizedChannel,
  getLocalizedContentGoal,
  getLocalizedContext,
  getLocalizedCreatorDesc,
  getLocalizedCreatorName,
  getLocalizedFundingModel,
  getLocalizedHumanitarianCat,
  getLocalizedIntervention,
  getLocalizedNlpPresets,
  getLocalizedOrgNature,
  getLocalizedPhase,
  getTaxonomyUi,
} from '../../../lib/i18n/taxonomy';
import { getAffinityBadgeData } from '../../../lib/taxonomyAffinity';
import { searchCreatorTaxonomy } from '../../../lib/contentCategorySearch';
import { INITIAL_PUBLISHER_FORM_DATA } from '../../../services/publisherValidationService';
import type { PublisherFormData } from '../../../hooks/usePublisherPortalLogic';
import { PublisherTaxonomySection } from '../../PublisherPortal/PublisherTaxonomySection';
import { HumanitarianMatrixTab } from '../HumanitarianMatrixTab';

const ALL_15_LANGS: Language[] = [
  'ar', 'en', 'fr', 'tr', 'es', 'de', 'pt', 'id', 'ru', 'ja', 'zh', 'hi', 'sw', 'fa', 'ur',
];
const NON_ARABIC_SCRIPT_LANGS: Language[] = [
  'en', 'fr', 'tr', 'es', 'de', 'pt', 'id', 'ru', 'ja', 'zh', 'hi', 'sw',
];
const ARABIC_CHAR_RE = /[\u0600-\u06FF]/;

afterEach(() => {
  cleanup();
});

const PublisherTaxonomyHarness: React.FC<{
  entityType: 'INDIVIDUAL_CREATOR' | 'COLLECTIVE_VOLUNTEER_INITIATIVE';
  lang?: Language;
}> = ({ entityType, lang }) => {
  const [formData, setFormData] = useState<PublisherFormData>({
    ...INITIAL_PUBLISHER_FORM_DATA,
    entityType,
  });
  const handleUpdate = <K extends keyof PublisherFormData>(
    field: K,
    value: PublisherFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  return (
    <PublisherTaxonomySection
      entityType={entityType}
      formData={formData}
      onUpdateField={handleUpdate}
      lang={lang}
    />
  );
};

describe('Taxonomy Selectors — 15-Language Localization & Decomposed Matrix', () => {
  it('1. provides complete non-empty UI, affinity, NLP preset & creator tree labels across 15 langs with zero Arabic leakage', () => {
    expect(CREATOR_TAXONOMY_ITEMS.length).toBeGreaterThanOrEqual(107);

    for (const lang of ALL_15_LANGS) {
      const ui = getTaxonomyUi(lang);
      for (const value of Object.values(ui)) {
        expect(typeof value).toBe('string');
        expect(value.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(value).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const affinity of ['INDIVIDUAL_ONLY', 'COLLECTIVE_ONLY', 'HYBRID_COMMON'] as const) {
        const badge = getAffinityBadgeData(affinity, lang);
        expect(badge.label.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(badge.label).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      const presets = getLocalizedNlpPresets(lang);
      expect(presets).toHaveLength(5);
      for (const preset of presets) {
        expect(preset.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(preset).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const item of CREATOR_TAXONOMY_ITEMS) {
        const name = getLocalizedCreatorName(item, lang);
        const desc = getLocalizedCreatorDesc(item, lang);
        expect(name.trim().length).toBeGreaterThan(0);
        expect(desc?.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(name).not.toMatch(ARABIC_CHAR_RE);
          expect(desc ?? '').not.toMatch(ARABIC_CHAR_RE);
        }
      }
    }
  });

  it('2. covers all 18 humanitarian clusters & 62 matrix entities across 15 langs without Arabic leakage', () => {
    expect(HUMANITARIAN_ROOT_CATEGORIES).toHaveLength(18);

    for (const lang of ALL_15_LANGS) {
      for (const cat of HUMANITARIAN_ROOT_CATEGORIES) {
        const loc = getLocalizedHumanitarianCat(cat, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        expect(loc.subDomains.length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.desc).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.subDomains.join(' ')).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const inv of HUMANITARIAN_INTERVENTION_TYPES) {
        const loc = getLocalizedIntervention(inv, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.desc).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const ben of HUMANITARIAN_BENEFICIARY_GROUPS) {
        const loc = getLocalizedBeneficiary(ben, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.vulnerability.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.vulnerability).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const ctx of HUMANITARIAN_CRISIS_CONTEXTS) {
        const loc = getLocalizedContext(ctx, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.natureLabel.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.natureLabel).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const ph of HUMANITARIAN_OPERATIONAL_PHASES) {
        const loc = getLocalizedPhase(ph, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const ch of DIGITAL_DOCUMENTATION_CHANNELS) {
        const label = getLocalizedChannel(ch, lang);
        expect(label.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(label).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const cg of HUMANITARIAN_CONTENT_GOALS) {
        const loc = getLocalizedContentGoal(cg, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.desc).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const fm of HUMANITARIAN_FUNDING_MODELS) {
        const loc = getLocalizedFundingModel(fm, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.desc).not.toMatch(ARABIC_CHAR_RE);
        }
      }

      for (const org of HUMANITARIAN_ORG_STRUCTURES) {
        const loc = getLocalizedOrgNature(org, lang);
        expect(loc.name.trim().length).toBeGreaterThan(0);
        expect(loc.desc.trim().length).toBeGreaterThan(0);
        if (NON_ARABIC_SCRIPT_LANGS.includes(lang)) {
          expect(loc.name).not.toMatch(ARABIC_CHAR_RE);
          expect(loc.desc).not.toMatch(ARABIC_CHAR_RE);
        }
      }
    }
  });

  it('3. renders CreatorTaxonomySelector in fr (LTR) and fa (RTL) with localized search matching', () => {
    const frResults = searchCreatorTaxonomy('programmation');
    expect(frResults.length).toBeGreaterThan(0);

    const { container, rerender } = render(
      <PublisherTaxonomyHarness entityType="INDIVIDUAL_CREATOR" lang="fr" />
    );

    const rootEl = container.querySelector('#creator-taxonomy-selector-container');
    expect(rootEl).toHaveAttribute('dir', 'ltr');
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);
    expect(screen.getByText(getTaxonomyUi('fr').creatorTitle)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(getTaxonomyUi('fr').searchGlobalPlaceholder);
    fireEvent.change(searchInput, { target: { value: 'cuisine' } });
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);
    expect(container.querySelector('#creator-taxonomy-search-results')).toBeInTheDocument();

    rerender(<PublisherTaxonomyHarness entityType="INDIVIDUAL_CREATOR" lang="fa" />);
    const rtlEl = container.querySelector('#creator-taxonomy-selector-container');
    expect(rtlEl).toHaveAttribute('dir', 'rtl');
  });

  it('4. renders HumanitarianTaxonomySelector in ja across NLP, Matrix, Explorer tabs & Formula strip without Arabic leakage', () => {
    const { container } = render(
      <PublisherTaxonomyHarness entityType="COLLECTIVE_VOLUNTEER_INITIATIVE" lang="ja" />
    );

    const jaUi = getTaxonomyUi('ja');
    expect(container.firstElementChild).toHaveAttribute('dir', 'ltr');
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);
    expect(screen.getByText(jaUi.humTabNlp)).toBeInTheDocument();

    // Multilingual NLP classifier matches Japanese/English initiative text
    const jaPreset = getLocalizedNlpPresets('ja')[0];
    const jaSuggestion = classifyHumanitarianInitiativeStatement(jaPreset);
    expect(jaSuggestion.suggestedPrimaryCategory.id).toBeTruthy();

    // Click preset chip in UI
    fireEvent.click(screen.getByText(`«${jaPreset.slice(0, 48)}...»`));
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);

    // Switch to Matrix tab
    fireEvent.click(screen.getByText(jaUi.humTabMatrix));
    expect(screen.getByText(jaUi.matrixTab1)).toBeInTheDocument();
    expect(screen.getByText(jaUi.matrixTab2)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);

    // Open Axis 2 (Interventions) & verify zero Arabic leakage
    fireEvent.click(screen.getByText(jaUi.matrixTab2));
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);

    // Switch to Explorer tab
    fireEvent.click(screen.getByText(jaUi.humTabExplorer));
    expect(screen.getByText(jaUi.explorerTitle)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);
  });

  it('5. renders decomposed HumanitarianMatrixTab digital layer when hideDigitalLayer is false & defaults to Arabic when lang omitted', () => {
    const { container, rerender } = render(
      <HumanitarianMatrixTab
        lang="es"
        primaryCategoryId="hum-cat-01"
        onSelectPrimaryCategory={() => {}}
        secondaryCategoryIds={[]}
        onToggleSecondaryCategory={() => {}}
        interventionTypeIds={[]}
        onToggleIntervention={() => {}}
        beneficiaryGroupIds={[]}
        onToggleBeneficiary={() => {}}
        crisisContextIds={[]}
        onToggleContext={() => {}}
        operationalPhaseId=""
        onSelectPhase={() => {}}
        orgNatureId=""
        onSelectOrgNature={() => {}}
        selectedChannels={[]}
        onToggleChannel={() => {}}
        onUpdateChannelUrl={() => {}}
        contentGoalIds={[]}
        onToggleContentGoal={() => {}}
        fundingModelIds={[]}
        onToggleFundingModel={() => {}}
        categories={HUMANITARIAN_ROOT_CATEGORIES}
        filteredCategories={HUMANITARIAN_ROOT_CATEGORIES}
        interventions={HUMANITARIAN_INTERVENTION_TYPES}
        beneficiaries={HUMANITARIAN_BENEFICIARY_GROUPS}
        contexts={HUMANITARIAN_CRISIS_CONTEXTS}
        phases={HUMANITARIAN_OPERATIONAL_PHASES}
        channels={DIGITAL_DOCUMENTATION_CHANNELS}
        contentGoals={HUMANITARIAN_CONTENT_GOALS}
        fundingModels={HUMANITARIAN_FUNDING_MODELS}
        orgStructures={HUMANITARIAN_ORG_STRUCTURES}
        categorySearchQuery=""
        onCategorySearchChange={() => {}}
        affinityFilter="ALL"
        onAffinityFilterChange={() => {}}
        hideDigitalLayer={false}
      />
    );

    const esUi = getTaxonomyUi('es');
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);
    fireEvent.click(screen.getByText(esUi.matrixTab6));
    expect(screen.getByText(esUi.humDigitalChannelsHeading)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(ARABIC_CHAR_RE);

    rerender(
      <HumanitarianMatrixTab
        primaryCategoryId=""
        onSelectPrimaryCategory={() => {}}
        secondaryCategoryIds={[]}
        onToggleSecondaryCategory={() => {}}
        interventionTypeIds={[]}
        onToggleIntervention={() => {}}
        beneficiaryGroupIds={[]}
        onToggleBeneficiary={() => {}}
        crisisContextIds={[]}
        onToggleContext={() => {}}
        operationalPhaseId=""
        onSelectPhase={() => {}}
        orgNatureId=""
        onSelectOrgNature={() => {}}
        selectedChannels={[]}
        onToggleChannel={() => {}}
        onUpdateChannelUrl={() => {}}
        contentGoalIds={[]}
        onToggleContentGoal={() => {}}
        fundingModelIds={[]}
        onToggleFundingModel={() => {}}
        categories={HUMANITARIAN_ROOT_CATEGORIES}
        filteredCategories={HUMANITARIAN_ROOT_CATEGORIES}
        interventions={HUMANITARIAN_INTERVENTION_TYPES}
        beneficiaries={HUMANITARIAN_BENEFICIARY_GROUPS}
        contexts={HUMANITARIAN_CRISIS_CONTEXTS}
        phases={HUMANITARIAN_OPERATIONAL_PHASES}
        channels={DIGITAL_DOCUMENTATION_CHANNELS}
        contentGoals={HUMANITARIAN_CONTENT_GOALS}
        fundingModels={HUMANITARIAN_FUNDING_MODELS}
        orgStructures={HUMANITARIAN_ORG_STRUCTURES}
        categorySearchQuery=""
        onCategorySearchChange={() => {}}
        affinityFilter="ALL"
        onAffinityFilterChange={() => {}}
      />
    );
    expect(screen.getByText(getTaxonomyUi('ar').matrixTab1)).toBeInTheDocument();
    fireEvent.click(screen.getByText(getTaxonomyUi('ar').matrixTab1));
    expect(screen.getByText(getTaxonomyUi('ar').humAxis1Heading)).toBeInTheDocument();
  });
});
