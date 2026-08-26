import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  HumanitarianCategory,
  HumanitarianInterventionType,
  TargetBeneficiaryGroup,
  CrisisContext,
  OperationalPhase,
  DigitalDocumentationChannel,
  ContentGoal,
  FundingModel,
  OrganizationalNature,
  HumanitarianInitiativeProfile,
  HumanitarianClassificationSuggestion,
} from '../modules/humanitarian-taxonomy/types';
import { humanitarianTaxonomyService } from '../services/humanitarianTaxonomyService';
import { eventBus } from '../services/eventBus';

export interface UseHumanitarianTaxonomyProps {
  initialProfile?: Partial<HumanitarianInitiativeProfile>;
  onSave?: (profile: HumanitarianInitiativeProfile) => void;
}

export function useHumanitarianTaxonomy({
  initialProfile,
  onSave,
}: UseHumanitarianTaxonomyProps = {}) {
  // Free text query for NLP or search
  const [naturalStatement, setNaturalStatement] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [suggestion, setSuggestion] = useState<HumanitarianClassificationSuggestion | null>(null);

  // Active View Mode
  const [activeTab, setActiveTab] = useState<'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER'>('NATURAL_PARSER');

  // Multi-dimensional Sovereign State
  const [primaryCategoryId, setPrimaryCategoryId] = useState<string>(
    initialProfile?.primaryCategoryId || 'hum-cat-02' // Default to Food & Nutrition
  );
  const [secondaryCategoryIds, setSecondaryCategoryIds] = useState<string[]>(
    initialProfile?.secondaryCategoryIds || []
  );
  const [interventionTypeIds, setInterventionTypeIds] = useState<string[]>(
    initialProfile?.interventionTypeIds || ['int-direct-aid']
  );
  const [beneficiaryGroupIds, setBeneficiaryGroupIds] = useState<string[]>(
    initialProfile?.beneficiaryGroupIds || ['ben-children-orphans', 'ben-displaced-refugees']
  );
  const [crisisContextIds, setCrisisContextIds] = useState<string[]>(
    initialProfile?.crisisContextIds || ['ctx-war-armed-conflict']
  );
  const [operationalPhaseId, setOperationalPhaseId] = useState<string>(
    initialProfile?.operationalPhaseId || 'phase-response'
  );
  const [orgNatureId, setOrgNatureId] = useState<string>(
    initialProfile?.orgNatureId || 'org-individual'
  );
  const [selectedChannels, setSelectedChannels] = useState<{ platform: string; handleOrUrl: string }[]>(
    initialProfile?.digitalChannels || [{ platform: 'YouTube', handleOrUrl: '' }]
  );
  const [contentGoalIds, setContentGoalIds] = useState<string[]>(
    initialProfile?.contentGoalIds || ['cg-document-impact', 'cg-attract-funds']
  );
  const [fundingModelIds, setFundingModelIds] = useState<string[]>(
    initialProfile?.fundingModelIds || ['fm-content-ad-rev', 'fm-crowd-donations']
  );
  const [initiativeTitle, setInitiativeTitle] = useState<string>(
    initialProfile?.initiativeTitle || ''
  );
  const [summaryDescription, setSummaryDescription] = useState<string>(
    initialProfile?.summaryDescription || ''
  );

  // Search in categories
  const [categorySearchQuery, setCategorySearchQuery] = useState<string>('');

  // Taxonomy Reference Data
  const [categories, setCategories] = useState<HumanitarianCategory[]>(() =>
    humanitarianTaxonomyService.getAllCategories()
  );
  const interventions: HumanitarianInterventionType[] = useMemo(
    () => humanitarianTaxonomyService.getAllInterventions(),
    []
  );
  const beneficiaries: TargetBeneficiaryGroup[] = useMemo(
    () => humanitarianTaxonomyService.getAllBeneficiaries(),
    []
  );
  const contexts: CrisisContext[] = useMemo(
    () => humanitarianTaxonomyService.getAllContexts(),
    []
  );
  const phases: OperationalPhase[] = useMemo(
    () => humanitarianTaxonomyService.getAllPhases(),
    []
  );
  const channels: DigitalDocumentationChannel[] = useMemo(
    () => humanitarianTaxonomyService.getAllChannels(),
    []
  );
  const contentGoals: ContentGoal[] = useMemo(
    () => humanitarianTaxonomyService.getAllContentGoals(),
    []
  );
  const fundingModels: FundingModel[] = useMemo(
    () => humanitarianTaxonomyService.getAllFundingModels(),
    []
  );
  const orgStructures: OrganizationalNature[] = useMemo(
    () => humanitarianTaxonomyService.getAllOrgStructures(),
    []
  );

  // Refresh on EventBus
  useEffect(() => {
    const unsub = eventBus.subscribe('HUMANITARIAN_TAXONOMY_UPDATED', () => {
      setCategories(humanitarianTaxonomyService.getAllCategories());
    });
    return unsub;
  }, []);

  // Filtered categories based on search
  const filteredCategories = useMemo(() => {
    if (!categorySearchQuery.trim()) return categories;
    return humanitarianTaxonomyService.searchCategories(categorySearchQuery);
  }, [categories, categorySearchQuery]);

  // Derived current primary category object
  const primaryCategory = useMemo(() => {
    return categories.find((c) => c.id === primaryCategoryId) || categories[0];
  }, [categories, primaryCategoryId]);

  // Derived secondary category objects
  const secondaryCategories = useMemo(() => {
    return categories.filter((c) => secondaryCategoryIds.includes(c.id));
  }, [categories, secondaryCategoryIds]);

  // Run NLP Analysis
  const runNaturalAnalysis = useCallback(
    (statementToAnalyze?: string) => {
      const text = statementToAnalyze !== undefined ? statementToAnalyze : naturalStatement;
      if (!text.trim()) return;

      setIsAnalyzing(true);
      setTimeout(() => {
        const result = humanitarianTaxonomyService.parseNaturalStatement(text);
        setSuggestion(result);
        setIsAnalyzing(false);
      }, 250);
    },
    [naturalStatement]
  );

  // Apply suggestion directly
  const applySuggestion = useCallback(
    (sug: HumanitarianClassificationSuggestion) => {
      setPrimaryCategoryId(sug.suggestedPrimaryCategory.id);
      setSecondaryCategoryIds(sug.suggestedSecondaryCategories.map((c) => c.id));
      setInterventionTypeIds(sug.suggestedInterventions.map((i) => i.id));
      setBeneficiaryGroupIds(sug.suggestedBeneficiaries.map((b) => b.id));
      setCrisisContextIds(sug.suggestedContexts.map((c) => c.id));
      if (sug.suggestedPhase) {
        setOperationalPhaseId(sug.suggestedPhase.id);
      }
      if (sug.suggestedOrgNature) {
        setOrgNatureId(sug.suggestedOrgNature.id);
      }
      if (sug.suggestedChannels && sug.suggestedChannels.length > 0) {
        setSelectedChannels(
          sug.suggestedChannels.map((p) => ({ platform: p, handleOrUrl: '' }))
        );
      }
      if (sug.suggestedContentGoals && sug.suggestedContentGoals.length > 0) {
        setContentGoalIds(sug.suggestedContentGoals.map((g) => g.id));
      }
      if (sug.suggestedFundingModels && sug.suggestedFundingModels.length > 0) {
        setFundingModelIds(sug.suggestedFundingModels.map((m) => m.id));
      }
      if (!summaryDescription) {
        setSummaryDescription(sug.rawStatement);
      }
    },
    [summaryDescription]
  );

  // Dimension Toggles & Helpers
  const toggleSecondaryCategory = useCallback((catId: string) => {
    setSecondaryCategoryIds((prev) => {
      if (prev.includes(catId)) {
        return prev.filter((id) => id !== catId);
      }
      if (prev.length >= 4) return prev; // Limit to 4
      return [...prev, catId];
    });
  }, []);

  const toggleIntervention = useCallback((invId: string) => {
    setInterventionTypeIds((prev) =>
      prev.includes(invId) ? prev.filter((id) => id !== invId) : [...prev, invId]
    );
  }, []);

  const toggleBeneficiary = useCallback((benId: string) => {
    setBeneficiaryGroupIds((prev) =>
      prev.includes(benId) ? prev.filter((id) => id !== benId) : [...prev, benId]
    );
  }, []);

  const toggleContext = useCallback((ctxId: string) => {
    setCrisisContextIds((prev) =>
      prev.includes(ctxId) ? prev.filter((id) => id !== ctxId) : [...prev, ctxId]
    );
  }, []);

  const toggleContentGoal = useCallback((goalId: string) => {
    setContentGoalIds((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
  }, []);

  const toggleFundingModel = useCallback((modelId: string) => {
    setFundingModelIds((prev) =>
      prev.includes(modelId) ? prev.filter((id) => id !== modelId) : [...prev, modelId]
    );
  }, []);

  const toggleDigitalChannel = useCallback((platformName: string) => {
    setSelectedChannels((prev) => {
      const exists = prev.some((c) => c.platform === platformName);
      if (exists) {
        return prev.filter((c) => c.platform !== platformName);
      }
      return [...prev, { platform: platformName, handleOrUrl: '' }];
    });
  }, []);

  const updateChannelUrl = useCallback((platformName: string, url: string) => {
    setSelectedChannels((prev) =>
      prev.map((c) => (c.platform === platformName ? { ...c, handleOrUrl: url } : c))
    );
  }, []);

  // Assemble Profile
  const currentInitiativeProfile: HumanitarianInitiativeProfile = useMemo(() => {
    return {
      id: initialProfile?.id || `hum-init-${Date.now().toString(36)}`,
      initiativeTitle: initiativeTitle || 'مبادرة إنسانية رقمية جديدة',
      summaryDescription,
      primaryCategoryId,
      primaryCategoryNameArabic: primaryCategory?.nameArabic || '',
      secondaryCategoryIds,
      interventionTypeIds,
      beneficiaryGroupIds,
      crisisContextIds,
      operationalPhaseId,
      orgNatureId,
      digitalChannels: selectedChannels,
      contentGoalIds,
      fundingModelIds,
    };
  }, [
    initialProfile?.id,
    initiativeTitle,
    summaryDescription,
    primaryCategoryId,
    primaryCategory?.nameArabic,
    secondaryCategoryIds,
    interventionTypeIds,
    beneficiaryGroupIds,
    crisisContextIds,
    operationalPhaseId,
    orgNatureId,
    selectedChannels,
    contentGoalIds,
    fundingModelIds,
  ]);

  const handleSave = useCallback(() => {
    const saved = humanitarianTaxonomyService.saveInitiativeProfile(currentInitiativeProfile);
    if (onSave) {
      onSave(saved);
    }
    return saved;
  }, [currentInitiativeProfile, onSave]);

  return {
    // State
    naturalStatement,
    setNaturalStatement,
    isAnalyzing,
    suggestion,
    activeTab,
    setActiveTab,
    categorySearchQuery,
    setCategorySearchQuery,
    initiativeTitle,
    setInitiativeTitle,
    summaryDescription,
    setSummaryDescription,

    // Dimension IDs
    primaryCategoryId,
    setPrimaryCategoryId,
    secondaryCategoryIds,
    interventionTypeIds,
    beneficiaryGroupIds,
    crisisContextIds,
    operationalPhaseId,
    setOperationalPhaseId,
    orgNatureId,
    setOrgNatureId,
    selectedChannels,
    contentGoalIds,
    fundingModelIds,

    // Dimension Reference Data
    categories: filteredCategories,
    allCategories: categories,
    primaryCategory,
    secondaryCategories,
    interventions,
    beneficiaries,
    contexts,
    phases,
    channels,
    contentGoals,
    fundingModels,
    orgStructures,

    // Profile & Handlers
    currentInitiativeProfile,
    runNaturalAnalysis,
    applySuggestion,
    toggleSecondaryCategory,
    toggleIntervention,
    toggleBeneficiary,
    toggleContext,
    toggleContentGoal,
    toggleFundingModel,
    toggleDigitalChannel,
    updateChannelUrl,
    handleSave,
  };
}
