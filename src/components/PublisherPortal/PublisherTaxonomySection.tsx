import React from 'react';
import { PublisherEntityType } from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { useCreatorTaxonomy } from '../../hooks/useCreatorTaxonomy';
import { CreatorTaxonomySelector } from '../common/CreatorTaxonomySelector';
import { useHumanitarianTaxonomy } from '../../hooks/useHumanitarianTaxonomy';
import { HumanitarianTaxonomySelector } from '../common/HumanitarianTaxonomySelector';

interface PublisherTaxonomySectionProps {
  entityType: PublisherEntityType;
  formData: PublisherFormData;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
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
}) => {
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
    initialPrimaryId: formData.primaryCategoryId || 'cat-media-info',
    initialSecondaryIds: formData.secondaryCategoryIds || [],
    onSelectPrimary: (catId, pathNames) => {
      onUpdateField('primaryCategoryId', catId);
      onUpdateField('primaryCategoryPath', pathNames);
    },
    onUpdateSecondary: (catIds) => {
      onUpdateField('secondaryCategoryIds', catIds);
    },
  });

  const humanitarian = useHumanitarianTaxonomy({
    initialProfile: {
      primaryCategoryId: formData.humanitarianPrimaryCategoryId || 'hum-cat-02',
      secondaryCategoryIds: formData.humanitarianSecondaryCategoryIds || [],
      interventionTypeIds: formData.humanitarianInterventionIds || ['int-direct-aid'],
      beneficiaryGroupIds: formData.humanitarianBeneficiaryIds || ['ben-children-orphans', 'ben-displaced-refugees'],
      crisisContextIds: formData.humanitarianContextIds || ['ctx-war-armed-conflict'],
      operationalPhaseId: formData.humanitarianPhaseId || 'phase-response',
    },
  });

  if (entityType === 'INDIVIDUAL_CREATOR') {
    return (
      <CreatorTaxonomySelector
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
      naturalStatement={humanitarian.naturalStatement}
      onNaturalStatementChange={humanitarian.setNaturalStatement}
      isAnalyzing={humanitarian.isAnalyzing}
      suggestion={humanitarian.suggestion}
      onRunAnalysis={humanitarian.runNaturalAnalysis}
      onApplySuggestion={(sug) => {
        humanitarian.applySuggestion(sug);
        onUpdateField('humanitarianPrimaryCategoryId', sug.suggestedPrimaryCategory.id);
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
      onSelectPrimaryCategory={(catId) => {
        humanitarian.setPrimaryCategoryId(catId);
        onUpdateField('humanitarianPrimaryCategoryId', catId);
      }}
      secondaryCategoryIds={humanitarian.secondaryCategoryIds}
      onToggleSecondaryCategory={(catId) => {
        humanitarian.toggleSecondaryCategory(catId);
      }}
      interventionTypeIds={humanitarian.interventionTypeIds}
      onToggleIntervention={humanitarian.toggleIntervention}
      beneficiaryGroupIds={humanitarian.beneficiaryGroupIds}
      onToggleBeneficiary={humanitarian.toggleBeneficiary}
      crisisContextIds={humanitarian.crisisContextIds}
      onToggleContext={humanitarian.toggleContext}
      operationalPhaseId={humanitarian.operationalPhaseId}
      onSelectPhase={humanitarian.setOperationalPhaseId}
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
