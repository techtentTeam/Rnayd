import React from 'react';
import { Language, PublisherEntityType } from '../../types';
import { resolveTaxonomyLang } from '../../lib/i18n/taxonomy';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { useCreatorTaxonomy } from '../../hooks/useCreatorTaxonomy';
import { CreatorTaxonomySelector } from '../common/CreatorTaxonomySelector';
import { useHumanitarianTaxonomy } from '../../hooks/useHumanitarianTaxonomy';
import { HumanitarianTaxonomySelector } from '../common/HumanitarianTaxonomySelector';
import {
  deriveCategoryFromCreatorTaxonomy,
  deriveCategoryFromHumanitarianTaxonomy,
} from '../../services/publisherEntityBuilder';

interface PublisherTaxonomySectionProps {
  entityType: PublisherEntityType;
  formData: PublisherFormData;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  lang?: Language;
  isAr?: boolean;
}

/**
 * PublisherTaxonomySection
 * Sovereign UI Component - Encapsulates Creator Taxonomy & Humanitarian Multi-Axis Taxonomy
 * routing based on selected entity type.
 */
export const PublisherTaxonomySection: React.FC<PublisherTaxonomySectionProps> = ({
  entityType,
  formData,
  onUpdateField,
  lang,
  isAr,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang, isAr);

  const {
    searchQuery,
    setSearchQuery,
    searchResults,
    currentLevel,
    currentParentItem,
    currentSubItem,
    rootCategories,
    subCategories,
    specializations,
    primaryCategory,
    primaryPath,
    primaryPathArabic,
    secondaryCategories,
    isAddingSecondary,
    setIsAddingSecondary,
    maxSecondaryAllowed,
    selectRoot,
    selectSub,
    goBack,
    resetNavigation,
    removeSecondary,
    handleSelectSearchResult,
    handleSelectCategoryItem,
  } = useCreatorTaxonomy({
    initialPrimaryId: formData.primaryCategoryId || undefined,
    initialSecondaryIds: formData.secondaryCategoryIds || [],
    onSelectPrimary: (catId, pathNames) => {
      onUpdateField('primaryCategoryId', catId);
      onUpdateField('primaryCategoryPath', pathNames);
      onUpdateField('category', deriveCategoryFromCreatorTaxonomy(catId));
    },
    onUpdateSecondary: (catIds) => {
      onUpdateField('secondaryCategoryIds', catIds);
    },
  });

  const humanitarian = useHumanitarianTaxonomy({
    initialProfile: {
      primaryCategoryId: formData.humanitarianPrimaryCategoryId ?? '',
      secondaryCategoryIds: formData.humanitarianSecondaryCategoryIds ?? [],
      interventionTypeIds: formData.humanitarianInterventionIds ?? [],
      beneficiaryGroupIds: formData.humanitarianBeneficiaryIds ?? [],
      crisisContextIds: formData.humanitarianContextIds ?? [],
      operationalPhaseId: formData.humanitarianPhaseId ?? '',
    },
    onSelectPrimary: (catId) => {
      onUpdateField('humanitarianPrimaryCategoryId', catId);
      onUpdateField('category', deriveCategoryFromHumanitarianTaxonomy(catId));
    },
    onUpdateSecondary: (catIds) => {
      onUpdateField('humanitarianSecondaryCategoryIds', catIds);
    },
    onUpdateInterventions: (invIds) => {
      onUpdateField('humanitarianInterventionIds', invIds);
    },
    onUpdateBeneficiaries: (benIds) => {
      onUpdateField('humanitarianBeneficiaryIds', benIds);
    },
    onUpdateContexts: (ctxIds) => {
      onUpdateField('humanitarianContextIds', ctxIds);
    },
    onSelectPhase: (phaseId) => {
      onUpdateField('humanitarianPhaseId', phaseId);
    },
  });

  if (entityType === 'INDIVIDUAL_CREATOR') {
    return (
      <CreatorTaxonomySelector
        lang={effectiveLang}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchResults={searchResults}
        currentLevel={currentLevel}
        currentParentItem={currentParentItem}
        currentSubItem={currentSubItem}
        rootCategories={rootCategories}
        subCategories={subCategories}
        specializations={specializations}
        primaryCategory={primaryCategory}
        primaryPath={primaryPath}
        primaryPathArabic={primaryPathArabic}
        secondaryCategories={secondaryCategories}
        isAddingSecondary={isAddingSecondary}
        maxSecondaryAllowed={maxSecondaryAllowed}
        onSelectRoot={selectRoot}
        onSelectSub={selectSub}
        onGoBack={goBack}
        onResetNavigation={resetNavigation}
        onSelectCategoryItem={handleSelectCategoryItem}
        onSelectSearchResult={handleSelectSearchResult}
        onRemoveSecondary={removeSecondary}
        onStartAddSecondary={() => setIsAddingSecondary(true)}
        onCancelAddSecondary={() => setIsAddingSecondary(false)}
        entityType={entityType}
      />
    );
  }

  return (
    <HumanitarianTaxonomySelector
      lang={effectiveLang}
      naturalStatement={humanitarian.naturalStatement}
      onNaturalStatementChange={humanitarian.setNaturalStatement}
      isAnalyzing={humanitarian.isAnalyzing}
      suggestion={humanitarian.suggestion}
      onRunAnalysis={humanitarian.runNaturalAnalysis}
      onApplySuggestion={(sug) => {
        humanitarian.applySuggestion(sug);
        onUpdateField('humanitarianPrimaryCategoryId', sug.suggestedPrimaryCategory.id);
        onUpdateField('category', deriveCategoryFromHumanitarianTaxonomy(sug.suggestedPrimaryCategory.id));
        onUpdateField(
          'humanitarianSecondaryCategoryIds',
          sug.suggestedSecondaryCategories.map((c) => c.id)
        );
        onUpdateField(
          'humanitarianInterventionIds',
          sug.suggestedInterventions.map((i) => i.id)
        );
        onUpdateField(
          'humanitarianBeneficiaryIds',
          sug.suggestedBeneficiaries.map((b) => b.id)
        );
        onUpdateField(
          'humanitarianContextIds',
          sug.suggestedContexts.map((c) => c.id)
        );
        if (sug.suggestedPhase) {
          onUpdateField('humanitarianPhaseId', sug.suggestedPhase.id);
        }
      }}
      activeTab={humanitarian.activeTab}
      onTabChange={humanitarian.setActiveTab}
      primaryCategoryId={humanitarian.primaryCategoryId}
      onSelectPrimaryCategory={humanitarian.selectPrimaryCategory}
      secondaryCategoryIds={humanitarian.secondaryCategoryIds}
      onToggleSecondaryCategory={humanitarian.toggleSecondaryCategory}
      interventionTypeIds={humanitarian.interventionTypeIds}
      onToggleIntervention={humanitarian.toggleIntervention}
      beneficiaryGroupIds={humanitarian.beneficiaryGroupIds}
      onToggleBeneficiary={humanitarian.toggleBeneficiary}
      crisisContextIds={humanitarian.crisisContextIds}
      onToggleContext={humanitarian.toggleContext}
      operationalPhaseId={humanitarian.operationalPhaseId}
      onSelectPhase={humanitarian.selectOperationalPhase}
      orgNatureId={humanitarian.orgNatureId}
      onSelectOrgNature={humanitarian.setOrgNatureId}
      selectedChannels={humanitarian.selectedChannels}
      onToggleChannel={humanitarian.toggleDigitalChannel}
      onUpdateChannelUrl={humanitarian.updateChannelUrl}
      contentGoalIds={humanitarian.contentGoalIds}
      onToggleContentGoal={humanitarian.toggleContentGoal}
      fundingModelIds={humanitarian.fundingModelIds}
      onToggleFundingModel={humanitarian.toggleFundingModel}
      categories={humanitarian.categories}
      allCategories={humanitarian.allCategories}
      primaryCategory={humanitarian.primaryCategory}
      secondaryCategories={humanitarian.secondaryCategories}
      interventions={humanitarian.interventions}
      beneficiaries={humanitarian.beneficiaries}
      contexts={humanitarian.contexts}
      phases={humanitarian.phases}
      channels={humanitarian.channels}
      contentGoals={humanitarian.contentGoals}
      fundingModels={humanitarian.fundingModels}
      orgStructures={humanitarian.orgStructures}
      categorySearchQuery={humanitarian.categorySearchQuery}
      onCategorySearchChange={humanitarian.setCategorySearchQuery}
      hideDigitalLayer={true}
    />
  );
};
