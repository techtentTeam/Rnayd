/**
 * Sovereign Humanitarian Taxonomy Service
 * Centralized Single Source of Truth (SSOT) for Humanitarian & Non-Profit Digital Content Initiatives
 * Protocol 18, 19, 88 & Sovereign Directives Compliant
 */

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
import { HUMANITARIAN_ROOT_CATEGORIES } from '../modules/humanitarian-taxonomy/categories';
import { HUMANITARIAN_INTERVENTION_TYPES } from '../modules/humanitarian-taxonomy/interventions';
import { HUMANITARIAN_BENEFICIARY_GROUPS } from '../modules/humanitarian-taxonomy/beneficiaries';
import { HUMANITARIAN_CRISIS_CONTEXTS } from '../modules/humanitarian-taxonomy/contexts';
import {
  HUMANITARIAN_OPERATIONAL_PHASES,
  DIGITAL_DOCUMENTATION_CHANNELS,
  HUMANITARIAN_CONTENT_GOALS,
  HUMANITARIAN_FUNDING_MODELS,
  HUMANITARIAN_ORG_STRUCTURES,
} from '../modules/humanitarian-taxonomy/phases';
import {
  classifyHumanitarianInitiativeStatement,
  searchHumanitarianCategories,
} from '../modules/humanitarian-taxonomy/classifier';
import { eventBus } from './eventBus';

const STORAGE_KEY_CATEGORIES = 'sovereign_humanitarian_categories_v1';
const STORAGE_KEY_INITIATIVES = 'sovereign_humanitarian_initiatives_v1';

class HumanitarianTaxonomyService {
  private static instance: HumanitarianTaxonomyService;
  private categories: HumanitarianCategory[] = [];
  private interventions: HumanitarianInterventionType[] = HUMANITARIAN_INTERVENTION_TYPES;
  private beneficiaries: TargetBeneficiaryGroup[] = HUMANITARIAN_BENEFICIARY_GROUPS;
  private contexts: CrisisContext[] = HUMANITARIAN_CRISIS_CONTEXTS;
  private phases: OperationalPhase[] = HUMANITARIAN_OPERATIONAL_PHASES;
  private channels: DigitalDocumentationChannel[] = DIGITAL_DOCUMENTATION_CHANNELS;
  private contentGoals: ContentGoal[] = HUMANITARIAN_CONTENT_GOALS;
  private fundingModels: FundingModel[] = HUMANITARIAN_FUNDING_MODELS;
  private orgStructures: OrganizationalNature[] = HUMANITARIAN_ORG_STRUCTURES;
  private initiatives: HumanitarianInitiativeProfile[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): HumanitarianTaxonomyService {
    if (!HumanitarianTaxonomyService.instance) {
      HumanitarianTaxonomyService.instance = new HumanitarianTaxonomyService();
    }
    return HumanitarianTaxonomyService.instance;
  }

  private loadFromStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        const storedCats = localStorage.getItem(STORAGE_KEY_CATEGORIES);
        if (storedCats) {
          const parsed = JSON.parse(storedCats);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.categories = parsed;
          } else {
            this.categories = [...HUMANITARIAN_ROOT_CATEGORIES];
          }
        } else {
          this.categories = [...HUMANITARIAN_ROOT_CATEGORIES];
        }

        const storedInit = localStorage.getItem(STORAGE_KEY_INITIATIVES);
        if (storedInit) {
          const parsedInit = JSON.parse(storedInit);
          if (Array.isArray(parsedInit)) {
            this.initiatives = parsedInit;
          }
        }
      } catch (err) {
        console.warn('Fallback to default humanitarian taxonomy', err);
        this.categories = [...HUMANITARIAN_ROOT_CATEGORIES];
      }
    } else {
      this.categories = [...HUMANITARIAN_ROOT_CATEGORIES];
    }
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(this.categories));
        localStorage.setItem(STORAGE_KEY_INITIATIVES, JSON.stringify(this.initiatives));
      } catch (err) {
        console.warn('Could not save humanitarian taxonomy to localStorage', err);
      }
    }
    eventBus.publish('HUMANITARIAN_TAXONOMY_UPDATED', {
      totalCategories: this.categories.length,
      totalInitiatives: this.initiatives.length,
    });
  }

  // --- Read Methods ---

  public getAllCategories(onlyActive = true): HumanitarianCategory[] {
    return onlyActive
      ? this.categories.filter((c) => c.isActive)
      : [...this.categories];
  }

  public getCategoryById(id: string): HumanitarianCategory | undefined {
    return this.categories.find((c) => c.id === id);
  }

  public getAllInterventions(): HumanitarianInterventionType[] {
    return [...this.interventions];
  }

  public getAllBeneficiaries(): TargetBeneficiaryGroup[] {
    return [...this.beneficiaries];
  }

  public getAllContexts(): CrisisContext[] {
    return [...this.contexts];
  }

  public getAllPhases(): OperationalPhase[] {
    return [...this.phases];
  }

  public getAllChannels(): DigitalDocumentationChannel[] {
    return [...this.channels];
  }

  public getAllContentGoals(): ContentGoal[] {
    return [...this.contentGoals];
  }

  public getAllFundingModels(): FundingModel[] {
    return [...this.fundingModels];
  }

  public getAllOrgStructures(): OrganizationalNature[] {
    return [...this.orgStructures];
  }

  // --- NLP Parsing & Search ---

  public parseNaturalStatement(statement: string): HumanitarianClassificationSuggestion {
    return classifyHumanitarianInitiativeStatement(statement);
  }

  public searchCategories(query: string): HumanitarianCategory[] {
    return searchHumanitarianCategories(query);
  }

  // --- Initiatives Management ---

  public saveInitiativeProfile(profile: HumanitarianInitiativeProfile): HumanitarianInitiativeProfile {
    const existingIndex = this.initiatives.findIndex((i) => i.id === profile.id);
    const now = new Date().toISOString();
    const updatedProfile: HumanitarianInitiativeProfile = {
      ...profile,
      updatedAt: now,
      createdAt: profile.createdAt || now,
      verifiedStatus: profile.verifiedStatus || 'VERIFIED',
    };

    if (existingIndex >= 0) {
      this.initiatives[existingIndex] = updatedProfile;
    } else {
      this.initiatives.unshift(updatedProfile);
    }

    this.saveToStorage();
    return updatedProfile;
  }

  public getAllInitiatives(): HumanitarianInitiativeProfile[] {
    return [...this.initiatives];
  }

  // --- Admin Category Controls ---

  public toggleCategoryActive(id: string): boolean {
    const cat = this.categories.find((c) => c.id === id);
    if (cat) {
      cat.isActive = !cat.isActive;
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public addCustomCategory(newCategory: Omit<HumanitarianCategory, 'id' | 'order'>): HumanitarianCategory {
    const id = `hum-cat-${Date.now().toString(36)}`;
    const category: HumanitarianCategory = {
      ...newCategory,
      id,
      order: this.categories.length + 1,
    };
    this.categories.push(category);
    this.saveToStorage();
    return category;
  }

  public resetToDefaults(): void {
    this.categories = [...HUMANITARIAN_ROOT_CATEGORIES];
    this.saveToStorage();
  }

  public getTaxonomyStats() {
    return {
      rootCategoriesCount: this.categories.length,
      activeCategoriesCount: this.categories.filter((c) => c.isActive).length,
      interventionsCount: this.interventions.length,
      beneficiariesCount: this.beneficiaries.length,
      contextsCount: this.contexts.length,
      phasesCount: this.phases.length,
      registeredInitiativesCount: this.initiatives.length,
    };
  }
}

export const humanitarianTaxonomyService = HumanitarianTaxonomyService.getInstance();
