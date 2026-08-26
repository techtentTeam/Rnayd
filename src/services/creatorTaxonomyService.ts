/**
 * Noor Al-Amani Platform - Creator Taxonomy Sovereign Service
 * خدمة إدارة شجرة التصنيف الفئوي الهرمي والبحث الذكي لصناع المحتوى الأفراد
 * [NA-TAXONOMY-ENGINE-001 v1.0] - الامتثال لبروتوكول 18 وبروتوكول 55
 */

import { ContentCreatorCategoryItem, TaxonomySearchResult, CategoryPathItem } from '../types';
import { CREATOR_TAXONOMY_ITEMS } from '../data/creatorTaxonomyData';
import {
  searchCreatorTaxonomy,
  getCategoryPath,
  formatPathArabic,
  getRootCategories,
  getSubCategories,
  getCategoryById,
} from '../lib/contentCategorySearch';
import { eventBus } from './eventBus';

const TAXONOMY_STORAGE_KEY = 'noor_creator_taxonomy_registry_v1';

class CreatorTaxonomyService {
  private static instance: CreatorTaxonomyService;
  private items: ContentCreatorCategoryItem[] = [];

  private constructor() {
    this.loadFromStorage();
  }

  public static getInstance(): CreatorTaxonomyService {
    if (!CreatorTaxonomyService.instance) {
      CreatorTaxonomyService.instance = new CreatorTaxonomyService();
    }
    return CreatorTaxonomyService.instance;
  }

  private loadFromStorage(): void {
    if (typeof window === 'undefined') {
      this.items = [...CREATOR_TAXONOMY_ITEMS];
      return;
    }

    try {
      const stored = localStorage.getItem(TAXONOMY_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.items = parsed;
          return;
        }
      }
    } catch {
      // Fallback to base data
    }
    this.items = [...CREATOR_TAXONOMY_ITEMS];
  }

  private saveToStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(TAXONOMY_STORAGE_KEY, JSON.stringify(this.items));
      } catch {
        // storage quota fallback
      }
    }
    eventBus.publish('CREATOR_TAXONOMY_UPDATED', { totalItems: this.items.length });
  }

  /**
   * جلب جميع عناصر الشجرة
   */
  public getAllItems(includeInactive = false): ContentCreatorCategoryItem[] {
    return includeInactive ? [...this.items] : this.items.filter((i) => i.isActive);
  }

  /**
   * الحصول على عنصر محدد بواسطة المعرّف
   */
  public getItemById(id: string): ContentCreatorCategoryItem | undefined {
    return this.items.find((i) => i.id === id);
  }

  /**
   * جلب الأمهات التصنيفية (المستوى الأول)
   */
  public getRoots(): ContentCreatorCategoryItem[] {
    return getRootCategories(this.items);
  }

  /**
   * جلب الفئات الفرعية التابعة لأب محدد
   */
  public getChildren(parentId: string): ContentCreatorCategoryItem[] {
    return getSubCategories(parentId, this.items);
  }

  /**
   * استخراج المسار الكامل للعنصر
   */
  public getPath(id: string): CategoryPathItem[] {
    return getCategoryPath(id, this.items);
  }

  /**
   * استخراج المسار العربي كنص
   */
  public getPathArabic(id: string): string {
    return formatPathArabic(this.getPath(id));
  }

  /**
   * تنفيذ بحث ذكي متعدد المستويات مع تطبيع عربي وتطابق دلالي
   */
  public search(
    query: string,
    options?: { limit?: number; parentFilterId?: string | null; levelFilter?: 1 | 2 | 3; includeInactive?: boolean }
  ): TaxonomySearchResult[] {
    return searchCreatorTaxonomy(query, {
      items: this.items,
      ...options,
    });
  }

  /**
   * إضافة تصنيف جديد (أم / فئة / تخصص) - صلاحية إدارية
   */
  public addCategory(
    category: Omit<ContentCreatorCategoryItem, 'id' | 'usageCount'>
  ): ContentCreatorCategoryItem {
    const slug = category.slug || category.nameEn.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const prefix = category.level === 1 ? 'cat' : category.level === 2 ? 'sub' : 'spec';
    const newId = `${prefix}-${slug}-${Date.now().toString(36)}`;

    const newItem: ContentCreatorCategoryItem = {
      ...category,
      id: newId,
      slug,
      usageCount: 0,
      isActive: true,
      keywords: Array.isArray(category.keywords) ? category.keywords : [],
      aliases: Array.isArray(category.aliases) ? category.aliases : [],
    };

    this.items.push(newItem);
    this.saveToStorage();
    return newItem;
  }

  /**
   * تعديل تصنيف موجود
   */
  public updateCategory(
    id: string,
    updates: Partial<Omit<ContentCreatorCategoryItem, 'id'>>
  ): boolean {
    const index = this.items.findIndex((i) => i.id === id);
    if (index === -1) return false;

    this.items[index] = {
      ...this.items[index],
      ...updates,
    };

    this.saveToStorage();
    return true;
  }

  /**
   * تعطيل تصنيف (Soft Delete / Inactive) لضمان عدم كسر بيانات صناع المحتوى
   */
  public toggleCategoryActive(id: string, isActive?: boolean): boolean {
    const index = this.items.findIndex((i) => i.id === id);
    if (index === -1) return false;

    this.items[index].isActive = isActive !== undefined ? isActive : !this.items[index].isActive;
    this.saveToStorage();
    return true;
  }

  /**
   * زيادة عداد استخدام التصنيف عند اختيار صانع محتوى له
   */
  public incrementUsage(id: string): void {
    const item = this.items.find((i) => i.id === id);
    if (item) {
      item.usageCount = (item.usageCount || 0) + 1;
      this.saveToStorage();
    }
  }

  /**
   * الحصول على أكثر التصنيفات استخداماً
   */
  public getTopUsedCategories(limit = 6): ContentCreatorCategoryItem[] {
    return [...this.items]
      .filter((i) => i.isActive)
      .sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0))
      .slice(0, limit);
  }

  /**
   * إعادة ضبط الشجرة للبيانات الافتراضية السيادية
   */
  public resetToDefault(): void {
    this.items = [...CREATOR_TAXONOMY_ITEMS];
    this.saveToStorage();
  }
}

export const creatorTaxonomyService = CreatorTaxonomyService.getInstance();
