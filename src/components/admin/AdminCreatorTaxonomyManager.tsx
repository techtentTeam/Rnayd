import React, { useState, useMemo } from 'react';
import { Compass, Filter, Plus, RotateCcw, Search } from 'lucide-react';

import { ContentCreatorCategoryItem } from '../../types';
import { useCreatorTaxonomy } from '../../hooks/useCreatorTaxonomy';
import { HelpTooltip } from '../common/HelpTooltip';
import { AdminCreatorTaxonomyTable } from './AdminCreatorTaxonomyTable';
import {
  AdminCreatorTaxonomyModal,
  type CreatorTaxonomyFormData,
} from './AdminCreatorTaxonomyModal';

export const AdminCreatorTaxonomyManager: React.FC = () => {
  const {
    allItems,
    rootCategories,
    addCategoryItem,
    updateCategoryItem,
    toggleCategoryActive,
    resetToDefault,
  } = useCreatorTaxonomy();

  const [adminSearch, setAdminSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 1 | 2 | 3>('ALL');
  const [editingItem, setEditingItem] = useState<ContentCreatorCategoryItem | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [confirmResetPending, setConfirmResetPending] = useState(false);

  // حالة نموذج الإضافة / التعديل
  const [formData, setFormData] = useState<CreatorTaxonomyFormData>({
    nameAr: '',
    nameEn: '',
    level: 1,
    parentId: '',
    slug: '',
    descriptionAr: '',
    keywordsInput: '',
    aliasesInput: '',
    sortOrder: 1,
  });

  // إحصائيات المنظومة
  const stats = useMemo(() => {
    const total = allItems.length;
    const roots = allItems.filter((i) => i.level === 1).length;
    const subs = allItems.filter((i) => i.level === 2).length;
    const specs = allItems.filter((i) => i.level === 3).length;
    const active = allItems.filter((i) => i.isActive).length;
    const totalUsage = allItems.reduce((acc, curr) => acc + (curr.usageCount || 0), 0);

    return { total, roots, subs, specs, active, totalUsage };
  }, [allItems]);

  // تصفية العناصر في لوحة الإدارة
  const filteredItems = useMemo(() => {
    return allItems.filter((item) => {
      if (levelFilter !== 'ALL' && item.level !== levelFilter) return false;
      if (!adminSearch.trim()) return true;

      const q = adminSearch.toLowerCase();
      const inNameAr = item.nameAr.toLowerCase().includes(q);
      const inNameEn = item.nameEn.toLowerCase().includes(q);
      const inKeywords = (item.keywords || []).some((k) => k.toLowerCase().includes(q));
      const inAliases = (item.aliases || []).some((a) => a.toLowerCase().includes(q));

      return inNameAr || inNameEn || inKeywords || inAliases;
    });
  }, [allItems, levelFilter, adminSearch]);

  const handleOpenAddModal = (defaultLevel: 1 | 2 | 3 = 1, defaultParentId = '') => {
    setEditingItem(null);
    setFormData({
      nameAr: '',
      nameEn: '',
      level: defaultLevel,
      parentId: defaultParentId,
      slug: '',
      descriptionAr: '',
      keywordsInput: '',
      aliasesInput: '',
      sortOrder: allItems.length + 1,
    });
    setIsAddingNew(true);
  };

  const handleOpenEditModal = (item: ContentCreatorCategoryItem) => {
    setEditingItem(item);
    setFormData({
      nameAr: item.nameAr,
      nameEn: item.nameEn,
      level: item.level,
      parentId: item.parentId || '',
      slug: item.slug,
      descriptionAr: item.descriptionAr || '',
      keywordsInput: (item.keywords || []).join(', '),
      aliasesInput: (item.aliases || []).join(', '),
      sortOrder: item.sortOrder || 1,
    });
    setIsAddingNew(true);
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nameAr.trim()) return;

    const keywords = formData.keywordsInput
      .split(/[,،]/)
      .map((k) => k.trim())
      .filter(Boolean);

    const aliases = formData.aliasesInput
      .split(/[,،]/)
      .map((a) => a.trim())
      .filter(Boolean);

    if (editingItem) {
      updateCategoryItem(editingItem.id, {
        nameAr: formData.nameAr.trim(),
        nameEn: formData.nameEn.trim(),
        level: formData.level,
        parentId: formData.parentId || null,
        slug: formData.slug.trim(),
        descriptionAr: formData.descriptionAr.trim(),
        keywords,
        aliases,
        sortOrder: Number(formData.sortOrder) || 1,
      });
    } else {
      addCategoryItem({
        nameAr: formData.nameAr.trim(),
        nameEn: formData.nameEn.trim(),
        level: formData.level,
        parentId: formData.parentId || null,
        slug: formData.slug.trim(),
        descriptionAr: formData.descriptionAr.trim(),
        keywords,
        aliases,
        sortOrder: Number(formData.sortOrder) || 1,
        isActive: true,
      });
    }

    setIsAddingNew(false);
    setEditingItem(null);
  };

  // قائمة الآباء المحتملين حسب المستوى
  const potentialParents = useMemo(() => {
    if (formData.level === 2) {
      return allItems.filter((i) => i.level === 1);
    }
    if (formData.level === 3) {
      return allItems.filter((i) => i.level === 2);
    }
    return [];
  }, [allItems, formData.level]);

  return (
    <div id="admin-creator-taxonomy-view" className="space-y-6" dir="rtl">
      {/* 1. الترويسة وبطاقات الإحصاءات */}
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h3 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <span>إدارة شجرة التصنيف الفئوي لصناع المحتوى الأفراد</span>
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              id="btn-admin-add-taxonomy"
              onClick={() => handleOpenAddModal(1)}
              className="bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-lg cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة تصنيف جديد</span>
            </button>

            {confirmResetPending ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  id="btn-admin-reset-taxonomy-confirm"
                  onClick={() => {
                    resetToDefault();
                    setConfirmResetPending(false);
                  }}
                  className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs px-3 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  تأكيد الاستعادة
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmResetPending(false)}
                  className="bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-xs px-2.5 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  إلغاء
                </button>
              </div>
            ) : (
              <button
                type="button"
                id="btn-admin-reset-taxonomy"
                onClick={() => setConfirmResetPending(true)}
                className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1 transition-colors border border-[#5E9639]/60 dark:border-[#7FBC56]/50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>استعادة الافتراضي</span>
              </button>
            )}

            <HelpTooltip id="cqm-admin-tax-creator-btn" helpKey="adminTaxCreator" accent="emerald" />
          </div>
        </div>

        {/* بطاقات الإحصاءات */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">إجمالي التصنيفات</div>
            <div className="text-xl font-black text-emerald-700 dark:text-emerald-400 font-mono mt-1">{stats.total}</div>
          </div>
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">الأمهات (مستوى 1)</div>
            <div className="text-xl font-black text-indigo-700 dark:text-indigo-400 font-mono mt-1">{stats.roots}</div>
          </div>
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">الفئات (مستوى 2)</div>
            <div className="text-xl font-black text-cyan-700 dark:text-cyan-400 font-mono mt-1">{stats.subs}</div>
          </div>
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">التخصصات (مستوى 3)</div>
            <div className="text-xl font-black text-purple-700 dark:text-purple-400 font-mono mt-1">{stats.specs}</div>
          </div>
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">التصنيفات النشطة</div>
            <div className="text-xl font-black text-emerald-600 dark:text-emerald-300 font-mono mt-1">{stats.active}</div>
          </div>
          <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3 rounded-xl border border-stone-200 dark:border-slate-800">
            <div className="text-[11px] text-slate-600 dark:text-slate-400">مرات الاستخدام</div>
            <div className="text-xl font-black text-amber-700 dark:text-amber-400 font-mono mt-1">{stats.totalUsage}</div>
          </div>
        </div>
      </div>

      {/* 2. شريط البحث والتصفية الإداري */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 p-3.5 rounded-xl">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-500 dark:text-slate-400 absolute right-3 top-3 pointer-events-none" />
          <input
            type="text"
            value={adminSearch}
            onChange={(e) => setAdminSearch(e.target.value)}
            placeholder="بحث بالاسم أو الكلمات المفتاحية..."
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl pr-9 pl-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto text-xs">
          <span className="text-slate-600 dark:text-slate-400 text-xs ml-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            <span>المستوى:</span>
          </span>
          {(['ALL', 1, 2, 3] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-[#7030A0] text-white'
                  : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
              }`}
            >
              {lvl === 'ALL'
                ? 'الكل'
                : lvl === 1
                ? 'المستوى 1 (الأمهات)'
                : lvl === 2
                ? 'المستوى 2 (الفئات)'
                : 'المستوى 3 (التخصصات)'}
            </button>
          ))}
        </div>
      </div>

      {/* 3. جدول عناصر الشجرة */}
      <AdminCreatorTaxonomyTable
        allItems={allItems}
        filteredItems={filteredItems}
        onToggleActive={toggleCategoryActive}
        onEditItem={handleOpenEditModal}
      />

      {/* 4. نافذة الإضافة / التعديل */}
      <AdminCreatorTaxonomyModal
        isOpen={isAddingNew}
        editingItem={editingItem}
        formData={formData}
        potentialParents={potentialParents}
        onClose={() => setIsAddingNew(false)}
        onChange={setFormData}
        onSubmit={handleSaveCategory}
      />
    </div>
  );
};
