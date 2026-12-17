import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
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
  onSelectPrimary?: (catId: string) => void;
  onUpdateSecondary?: (catIds: string[]) => void;
  onUpdateInterventions?: (invIds: string[]) => void;
  onUpdateBeneficiaries?: (benIds: string[]) => void;
  onUpdateContexts?: (ctxIds: string[]) => void;
  onSelectPhase?: (phaseId: string) => void;
}

export function useHumanitarianTaxonomy({
  initialProfile,
  onSave,
  onSelectPrimary,
  onUpdateSecondary,
  onUpdateInterventions,
  onUpdateBeneficiaries,
  onUpdateContexts,
  onSelectPhase,
}: UseHumanitarianTaxonomyProps = {}) {
  // Free text query for NLP or search
  const [naturalStatement, setNaturalStatement] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [suggestion, setSuggestion] = useState<HumanitarianClassificationSuggestion | null>(null);

  // Active View Mode
  const [activeTab, setActiveTab] = useState<'NATURAL_PARSER' | 'MANUAL_MATRIX' | 'TAXONOMY_EXPLORER'>('NATURAL_PARSER');

  // Multi-dimensional Sovereign State
  const [primaryCategoryId, setPrimaryCategoryId] = useState<string>(
    initialProfile?.primaryCategoryId ?? 'hum-cat-02'
  );
  const [secondaryCategoryIds, setSecondaryCategoryIds] = useState<string[]>(
    initialProfile?.secondaryCategoryIds ?? []
  );
  const [interventionTypeIds, setInterventionTypeIds] = useState<string[]>(
    initialProfile?.interventionTypeIds ?? ['int-direct-aid']
  );
  const [beneficiaryGroupIds, setBeneficiaryGroupIds] = useState<string[]>(
    initialProfile?.beneficiaryGroupIds ?? ['ben-children-orphans', 'ben-displaced-refugees']
  );
  const [crisisContextIds, setCrisisContextIds] = useState<string[]>(
    initialProfile?.crisisContextIds ?? ['ctx-war-armed-conflict']
  );
  const [operationalPhaseId, setOperationalPhaseId] = useState<string>(
    initialProfile?.operationalPhaseId ?? 'phase-response'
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

  const secondaryIdsRef = useRef<string[]>(secondaryCategoryIds);
  const interventionIdsRef = useRef<string[]>(interventionTypeIds);
  const beneficiaryIdsRef = useRef<string[]>(beneficiaryGroupIds);
  const contextIdsRef = useRef<string[]>(crisisContextIds);
  secondaryIdsRef.current = secondaryCategoryIds;
  interventionIdsRef.current = interventionTypeIds;
  beneficiaryIdsRef.current = beneficiaryGroupIds;
  contextIdsRef.current = crisisContextIds;

  // Search in categories
  const [categorySearchQuery, setCategorySearchQuery] = useState<string>('');

  // Taxonomy Reference Data
  const [categories, setCategories] = useState<HumanitarianCategory[]>(() =>
    humanitarianTaxonomyService.getAllCategories()
  );
  const interventions = useMemo<HumanitarianInterventionType[]>(() => humanitarianTaxonomyService.getAllInterventions(), []);
  const beneficiaries = useMemo<TargetBeneficiaryGroup[]>(() => humanitarianTaxonomyService.getAllBeneficiaries(), []);
  const contexts = useMemo<CrisisContext[]>(() => humanitarianTaxonomyService.getAllContexts(), []);
  const phases = useMemo<OperationalPhase[]>(() => humanitarianTaxonomyService.getAllPhases(), []);
  const channels = useMemo<DigitalDocumentationChannel[]>(() => humanitarianTaxonomyService.getAllChannels(), []);
  const contentGoals = useMemo<ContentGoal[]>(() => humanitarianTaxonomyService.getAllContentGoals(), []);
  const fundingModels = useMemo<FundingModel[]>(() => humanitarianTaxonomyService.getAllFundingModels(), []);
  const orgStructures = useMemo<OrganizationalNature[]>(() => humanitarianTaxonomyService.getAllOrgStructures(), []);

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
    if (!primaryCategoryId) return undefined;
    return categories.find((c) => c.id === primaryCategoryId);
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
      const nextPrimary = sug.suggestedPrimaryCategory.id;
      const nextSecondary = sug.suggestedSecondaryCategories.map((c) => c.id);
      const nextInterventions = sug.suggestedInterventions.map((i) => i.id);
      const nextBeneficiaries = sug.suggestedBeneficiaries.map((b) => b.id);
      const nextContexts = sug.suggestedContexts.map((c) => c.id);

      secondaryIdsRef.current = nextSecondary;
      interventionIdsRef.current = nextInterventions;
      beneficiaryIdsRef.current = nextBeneficiaries;
      contextIdsRef.current = nextContexts;

      setPrimaryCategoryId(nextPrimary);
      setSecondaryCategoryIds(nextSecondary);
      setInterventionTypeIds(nextInterventions);
      setBeneficiaryGroupIds(nextBeneficiaries);
      setCrisisContextIds(nextContexts);
      if (sug.suggestedPhase) setOperationalPhaseId(sug.suggestedPhase.id);
      if (sug.suggestedOrgNature) setOrgNatureId(sug.suggestedOrgNature.id);
      if (sug.suggestedChannels?.length) {
        setSelectedChannels(sug.suggestedChannels.map((p) => ({ platform: p, handleOrUrl: '' })));
      }
      if (sug.suggestedContentGoals?.length) setContentGoalIds(sug.suggestedContentGoals.map((g) => g.id));
      if (sug.suggestedFundingModels?.length) setFundingModelIds(sug.suggestedFundingModels.map((m) => m.id));
      if (!summaryDescription) setSummaryDescription(sug.rawStatement);
    },
    [summaryDescription]
  );

  // Dimension Toggles & Selectors
  const selectPrimaryCategory = useCallback(
    (catId: string) => {
      setPrimaryCategoryId(catId);
      onSelectPrimary?.(catId);
      if (secondaryIdsRef.current.includes(catId)) {
        const nextSecondary = secondaryIdsRef.current.filter((id) => id !== catId);
        secondaryIdsRef.current = nextSecondary;
        setSecondaryCategoryIds(nextSecondary);
        onUpdateSecondary?.(nextSecondary);
      }
    },
    [onSelectPrimary, onUpdateSecondary]
  );

  const selectOperationalPhase = useCallback(
    (phaseId: string) => {
      setOperationalPhaseId(phaseId);
      onSelectPhase?.(phaseId);
    },
    [onSelectPhase]
  );

  const toggleSecondaryCategory = useCallback(
    (catId: string) => {
      const prev = secondaryIdsRef.current;
      let next: string[];
      if (prev.includes(catId)) {
        next = prev.filter((id) => id !== catId);
      } else {
        if (prev.length >= 4) return;
        next = [...prev, catId];
      }
      secondaryIdsRef.current = next;
      setSecondaryCategoryIds(next);
      onUpdateSecondary?.(next);
    },
    [onUpdateSecondary]
  );

  const toggleIntervention = useCallback(
    (invId: string) => {
      const prev = interventionIdsRef.current;
      const next = prev.includes(invId) ? prev.filter((id) => id !== invId) : [...prev, invId];
      interventionIdsRef.current = next;
      setInterventionTypeIds(next);
      onUpdateInterventions?.(next);
    },
    [onUpdateInterventions]
  );

  const toggleBeneficiary = useCallback(
    (benId: string) => {
      const prev = beneficiaryIdsRef.current;
      const next = prev.includes(benId) ? prev.filter((id) => id !== benId) : [...prev, benId];
      beneficiaryIdsRef.current = next;
      setBeneficiaryGroupIds(next);
      onUpdateBeneficiaries?.(next);
    },
    [onUpdateBeneficiaries]
  );

  const toggleContext = useCallback(
    (ctxId: string) => {
      const prev = contextIdsRef.current;
      const next = prev.includes(ctxId) ? prev.filter((id) => id !== ctxId) : [...prev, ctxId];
      contextIdsRef.current = next;
      setCrisisContextIds(next);
      onUpdateContexts?.(next);
    },
    [onUpdateContexts]
  );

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
    initialProfile?.id, initiativeTitle, summaryDescription, primaryCategoryId,
    primaryCategory?.nameArabic, secondaryCategoryIds, interventionTypeIds,
    beneficiaryGroupIds, crisisContextIds, operationalPhaseId, orgNatureId,
    selectedChannels, contentGoalIds, fundingModelIds,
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
    selectPrimaryCategory,
    selectOperationalPhase,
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
