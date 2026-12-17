/**
 * Noor Al-Amani Platform - Creator Taxonomy Hook
 * خطاف إدارة منظومة التصنيف الفئوي الهرمي والبحث الذكي
 * الامتثال لبروتوكول 18 وبروتوكول 88 (Zero-Waste & Strict Memoization)
 */

import { useState, useMemo, useEffect, useCallback } from 'react';
import {
  ContentCreatorCategoryItem,
  TaxonomySearchResult,
  CategoryPathItem,
} from '../types';
import { creatorTaxonomyService } from '../services/creatorTaxonomyService';
import { eventBus } from '../services/eventBus';

interface UseCreatorTaxonomyProps {
  initialPrimaryId?: string;
  initialSecondaryIds?: string[];
  onSelectPrimary?: (categoryId: string, path: string[]) => void;
  onUpdateSecondary?: (categoryIds: string[]) => void;
  maxSecondaryAllowed?: number;
}

export function useCreatorTaxonomy({
  initialPrimaryId,
  initialSecondaryIds = [],
  onSelectPrimary,
  onUpdateSecondary,
  maxSecondaryAllowed = 3,
}: UseCreatorTaxonomyProps = {}) {
  const [version, setVersion] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [primaryId, setPrimaryId] = useState<string | null>(initialPrimaryId || null);
  const [secondaryIds, setSecondaryIds] = useState<string[]>(initialSecondaryIds);
  const [isAddingSecondary, setIsAddingSecondary] = useState(false);

  // تحديث الشجرة عند حدوث أي تعديل إداري عبر ناقل الأحداث السيادي
  useEffect(() => {
    const unsubscribe = eventBus.subscribe('CREATOR_TAXONOMY_UPDATED', () => {
      setVersion((v) => v + 1);
    });
    return unsubscribe;
  }, []);

  // جلب كافة العناصر النشطة
  const allItems = useMemo(() => {
    return creatorTaxonomyService.getAllItems(false);
  }, [version]);

  // الأمهات التصنيفية (المستوى الأول)
  const rootCategories = useMemo(() => {
    return creatorTaxonomyService.getRoots();
  }, [version]);

  // الفئات الفرعية للأم المحددة (المستوى الثاني)
  const subCategories = useMemo(() => {
    if (!selectedParentId) return [];
    return creatorTaxonomyService.getChildren(selectedParentId);
  }, [selectedParentId, version]);

  // التخصصات الدقيقة للفئة الفرعية المحددة (المستوى الثالث)
  const specializations = useMemo(() => {
    if (!selectedSubId) return [];
    return creatorTaxonomyService.getChildren(selectedSubId);
  }, [selectedSubId, version]);

  // تحديد المستوى الحالي المعروض
  const currentLevel: 1 | 2 | 3 = useMemo(() => {
    if (selectedSubId) return 3;
    if (selectedParentId) return 2;
    return 1;
  }, [selectedParentId, selectedSubId]);

  // نتائج البحث الذكي عبر الشجرة
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return creatorTaxonomyService.search(searchQuery, { limit: 10 });
  }, [searchQuery, version]);

  // الكائن المحدد كـ Primary ومساره
  const primaryCategory = useMemo(() => {
    if (!primaryId) return null;
    return creatorTaxonomyService.getItemById(primaryId) || null;
  }, [primaryId, version]);

  const primaryPath = useMemo(() => {
    if (!primaryId) return [];
    return creatorTaxonomyService.getPath(primaryId);
  }, [primaryId, version]);

  const primaryPathArabic = useMemo(() => {
    if (!primaryId) return '';
    return creatorTaxonomyService.getPathArabic(primaryId);
  }, [primaryId, version]);

  // الكائنات المحددة كـ Secondary ومساراتها
  const secondaryCategories = useMemo(() => {
    return secondaryIds
      .map((id) => {
        const item = creatorTaxonomyService.getItemById(id);
        if (!item) return null;
        const path = creatorTaxonomyService.getPath(id);
        const pathAr = creatorTaxonomyService.getPathArabic(id);
        return { item, path, pathAr };
      })
      .filter((s): s is { item: ContentCreatorCategoryItem; path: CategoryPathItem[]; pathAr: string } => s !== null);
  }, [secondaryIds, version]);

  // الأم الحالية والفئة الحالية لعنوان الترويسة والرجوع
  const currentParentItem = useMemo(() => {
    if (!selectedParentId) return null;
    return creatorTaxonomyService.getItemById(selectedParentId) || null;
  }, [selectedParentId, version]);

  const currentSubItem = useMemo(() => {
    if (!selectedSubId) return null;
    return creatorTaxonomyService.getItemById(selectedSubId) || null;
  }, [selectedSubId, version]);

  // اختيار أم تصنيفية
  const selectRoot = useCallback((rootId: string) => {
    setSelectedParentId(rootId);
    setSelectedSubId(null);
    setSearchQuery('');
  }, []);

  // اختيار فئة فرعية
  const selectSub = useCallback((subId: string) => {
    setSelectedSubId(subId);
    setSearchQuery('');
  }, []);

  // الرجوع خطوة للخلف
  const goBack = useCallback(() => {
    if (selectedSubId) {
      setSelectedSubId(null);
    } else if (selectedParentId) {
      setSelectedParentId(null);
    }
  }, [selectedParentId, selectedSubId]);

  // إعادة ضبط التصفح للمستوى الأول
  const resetNavigation = useCallback(() => {
    setSelectedParentId(null);
    setSelectedSubId(null);
    setSearchQuery('');
  }, []);

  // اعتماد تصنيف أساسي
  const setAsPrimary = useCallback(
    (categoryId: string) => {
      setPrimaryId(categoryId);
      // إزالة التصنيف من الثانوي إذا كان موجوداً لمنع التكرار ومزامنة الأب
      const nextSecondary = secondaryIds.filter((id) => id !== categoryId);
      if (nextSecondary.length !== secondaryIds.length) {
        setSecondaryIds(nextSecondary);
        onUpdateSecondary?.(nextSecondary);
      }
      creatorTaxonomyService.incrementUsage(categoryId);

      const pathItems = creatorTaxonomyService.getPath(categoryId);
      const pathNames = pathItems.map((p) => p.nameAr);
      onSelectPrimary?.(categoryId, pathNames);
      resetNavigation();
      setIsAddingSecondary(false);
    },
    [onSelectPrimary, onUpdateSecondary, resetNavigation, secondaryIds]
  );

  // إضافة تصنيف ثانوي
  const addSecondary = useCallback(
    (categoryId: string) => {
      // منع التكرار ومنع مطابقة التصنيف الأساسي
      if (categoryId === primaryId) return;
      if (secondaryIds.includes(categoryId)) return;
      if (secondaryIds.length >= maxSecondaryAllowed) return;

      const updated = [...secondaryIds, categoryId];
      setSecondaryIds(updated);
      creatorTaxonomyService.incrementUsage(categoryId);
      onUpdateSecondary?.(updated);
      resetNavigation();
      setIsAddingSecondary(false);
    },
    [primaryId, secondaryIds, maxSecondaryAllowed, onUpdateSecondary, resetNavigation]
  );

  // إزالة تصنيف ثانوي
  const removeSecondary = useCallback(
    (categoryId: string) => {
      const updated = secondaryIds.filter((id) => id !== categoryId);
      setSecondaryIds(updated);
      onUpdateSecondary?.(updated);
    },
    [secondaryIds, onUpdateSecondary]
  );

  // التعامل مع اختيار نتيجة بحث سريعة
  const handleSelectSearchResult = useCallback(
    (result: TaxonomySearchResult, asSecondary = false) => {
      if (asSecondary || isAddingSecondary) {
        addSecondary(result.item.id);
      } else {
        setAsPrimary(result.item.id);
      }
      setSearchQuery('');
    },
    [isAddingSecondary, addSecondary, setAsPrimary]
  );

  // اختيار عنصر من الشجرة بناء على الوضع الحالي (أساسي أو ثانوي)
  const handleSelectCategoryItem = useCallback(
    (item: ContentCreatorCategoryItem) => {
      // إذا كان العنصر يحتوي على أبناء ونحن لسنا في المستوى الأخير، نتقدم في الشجرة
      if (item.level === 1) {
        selectRoot(item.id);
        return;
      }
      if (item.level === 2) {
        const children = creatorTaxonomyService.getChildren(item.id);
        if (children.length > 0) {
          selectSub(item.id);
          return;
        }
      }

      // إذا وصلنا لعنصر نهائي (أو تخصص)
      if (isAddingSecondary) {
        addSecondary(item.id);
      } else {
        setAsPrimary(item.id);
      }
    },
    [isAddingSecondary, selectRoot, selectSub, addSecondary, setAsPrimary]
  );

  return {
    // State
    searchQuery,
    setSearchQuery,
    searchResults,
    currentLevel,
    selectedParentId,
    selectedSubId,
    currentParentItem,
    currentSubItem,
    isAddingSecondary,
    setIsAddingSecondary,
    maxSecondaryAllowed,

    // Data lists
    rootCategories,
    subCategories,
    specializations,
    allItems,

    // Selected values
    primaryId,
    primaryCategory,
    primaryPath,
    primaryPathArabic,
    secondaryIds,
    secondaryCategories,

    // Actions
    selectRoot,
    selectSub,
    goBack,
    resetNavigation,
    setAsPrimary,
    addSecondary,
    removeSecondary,
    handleSelectSearchResult,
    handleSelectCategoryItem,

    // Service methods for Admin
    addCategoryItem: creatorTaxonomyService.addCategory.bind(creatorTaxonomyService),
    updateCategoryItem: creatorTaxonomyService.updateCategory.bind(creatorTaxonomyService),
    toggleCategoryActive: creatorTaxonomyService.toggleCategoryActive.bind(creatorTaxonomyService),
    resetToDefault: creatorTaxonomyService.resetToDefault.bind(creatorTaxonomyService),
    getTopUsedCategories: creatorTaxonomyService.getTopUsedCategories.bind(creatorTaxonomyService),
  };
}
