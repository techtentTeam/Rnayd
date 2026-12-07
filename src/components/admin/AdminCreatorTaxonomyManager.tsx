import React, { useState, useMemo } from 'react';
import { Compass, Edit2, Eye, EyeOff, Filter, Plus, RotateCcw, Search } from 'lucide-react';

import { ContentCreatorCategoryItem } from '../../types';
import { useCreatorTaxonomy } from '../../hooks/useCreatorTaxonomy';
import { HelpTooltip } from '../common/HelpTooltip';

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

  // حالة نموذج الإضافة / التعديل
  const [formData, setFormData] = useState<{
    nameAr: string;
    nameEn: string;
    level: 1 | 2 | 3;
    parentId: string;
    slug: string;
    descriptionAr: string;
    keywordsInput: string;
    aliasesInput: string;
    sortOrder: number;
  }>({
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

            <button
              type="button"
              id="btn-admin-reset-taxonomy"
              onClick={() => {
                if (window.confirm('هل أنت متأكد من استعادة التصنيفات الافتراضية السيادية؟')) {
                  resetToDefault();
                }
              }}
              className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 font-bold text-xs px-3 py-2 rounded-xl flex items-center gap-1 transition-colors border border-[#5E9639]/60 dark:border-[#7FBC56]/50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>استعادة الافتراضي</span>
            </button>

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
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-[#F4EFE6] dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase font-mono border-b border-stone-200 dark:border-slate-800 text-[11px]">
              <tr>
                <th className="p-3">الاسم العربي</th>
                <th className="p-3">الاسم الإنجليزي والرمز</th>
                <th className="p-3">المستوى الهرمي</th>
                <th className="p-3">الأب التصنيفي</th>
                <th className="p-3">الكلمات المفتاحية</th>
                <th className="p-3">الاستخدام</th>
                <th className="p-3">الحالة</th>
                <th className="p-3 text-left">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 dark:divide-slate-800/60">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    لا توجد تصنيفات مطابقة للبحث أو التصفية المحددة.
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => {
                  const parentItem = item.parentId
                    ? allItems.find((p) => p.id === item.parentId)
                    : null;

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-[#FAF8F4] dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="p-3 font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 dark:bg-emerald-400" />
                          <span>{item.nameAr}</span>
                        </div>
                        {item.descriptionAr && (
                          <div className="text-[10px] text-slate-600 dark:text-slate-400 font-normal truncate max-w-xs mt-0.5">
                            {item.descriptionAr}
                          </div>
                        )}
                      </td>

                      <td className="p-3 font-mono text-slate-600 dark:text-slate-400">
                        <div>{item.nameEn}</div>
                        <div className="text-[10px] text-slate-500">{item.slug}</div>
                      </td>

                      <td className="p-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                            item.level === 1
                              ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-500/30'
                              : item.level === 2
                              ? 'bg-cyan-100 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/30'
                              : 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-500/30'
                          }`}
                        >
                          مستوى {item.level}
                        </span>
                      </td>

                      <td className="p-3 text-slate-600 dark:text-slate-400">
                        {parentItem ? (
                          <span className="text-emerald-700 dark:text-emerald-400 font-mono">
                            {parentItem.nameAr}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic">جذر (أم تصنيفية)</span>
                        )}
                      </td>

                      <td className="p-3">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(item.keywords || []).slice(0, 3).map((kw, i) => (
                            <span
                              key={i}
                              className="bg-[#FAF8F4] dark:bg-slate-950 text-slate-600 dark:text-slate-400 text-[10px] px-1.5 py-0.5 rounded border border-stone-200 dark:border-slate-800"
                            >
                              {kw}
                            </span>
                          ))}
                          {(item.keywords || []).length > 3 && (
                            <span className="text-[10px] text-slate-500">
                              +{(item.keywords || []).length - 3}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3 font-mono font-bold text-amber-700 dark:text-amber-400">
                        {item.usageCount || 0}
                      </td>

                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => toggleCategoryActive(item.id)}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                            item.isActive
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/30'
                              : 'bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-500/30'
                          }`}
                        >
                          {item.isActive ? (
                            <>
                              <Eye className="w-3 h-3" />
                              <span>نشط</span>
                            </>
                          ) : (
                            <>
                              <EyeOff className="w-3 h-3" />
                              <span>معطل</span>
                            </>
                          )}
                        </button>
                      </td>

                      <td className="p-3 text-left">
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(item)}
                            className="p-1 text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-[#F4EFE6] dark:hover:bg-slate-800 rounded transition cursor-pointer"
                            title="تعديل التصنيف"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. نافذة الإضافة / التعديل */}
      {isAddingNew && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
              <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{editingItem ? 'تعديل تصنيف صانع محتوى' : 'إضافة تصنيف جديد'}</span>
              </h4>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">الاسم بالعربية *</label>
                <input
                  type="text"
                  required
                  value={formData.nameAr}
                  onChange={(e) => setFormData({ ...formData, nameAr: e.target.value })}
                  placeholder="مثال: صانع الطهي والمطبخ"
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">الاسم بالإنجليزية</label>
                <input
                  type="text"
                  value={formData.nameEn}
                  onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
                  placeholder="مثال: Culinary & Gastronomy Creator"
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">المستوى الهرمي</label>
                  <select
                    value={formData.level}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        level: Number(e.target.value) as 1 | 2 | 3,
                        parentId: '',
                      })
                    }
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value={1} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">المستوى 1 (أم تصنيفية)</option>
                    <option value={2} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">المستوى 2 (فئة فرعية)</option>
                    <option value={3} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">المستوى 3 (تخصص دقيق)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">الرمز المعرّف (Slug)</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="culinary-art"
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {formData.level > 1 && (
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 mb-1">
                    الأب التصنيفي (Parent Category) *
                  </label>
                  <select
                    required
                    value={formData.parentId}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                    className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="" className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">-- اختر الأب التصنيفي --</option>
                    {potentialParents.map((p) => (
                      <option key={p.id} value={p.id} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">
                        {p.nameAr} ({p.nameEn})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">الوصف المختصر</label>
                <textarea
                  rows={2}
                  value={formData.descriptionAr}
                  onChange={(e) => setFormData({ ...formData, descriptionAr: e.target.value })}
                  placeholder="وصف طبيعة صانع المحتوى في هذا المجال..."
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">
                  الكلمات المفتاحية (مفصولة بفاصلة)
                </label>
                <input
                  type="text"
                  value={formData.keywordsInput}
                  onChange={(e) => setFormData({ ...formData, keywordsInput: e.target.value })}
                  placeholder="طبخ، وصفات، شيف، مطاعم، حلويات"
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 mb-1">
                  الألقاب والمرادفات الشائعة (مفصولة بفاصلة)
                </label>
                <input
                  type="text"
                  value={formData.aliasesInput}
                  onChange={(e) => setFormData({ ...formData, aliasesInput: e.target.value })}
                  placeholder="طاهي، اكلاتي، مذاق، فود بلوجر"
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="px-4 py-2 rounded-xl text-slate-950 font-bold bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold cursor-pointer"
                >
                  {editingItem ? 'حفظ التعديلات' : 'إضافة التصنيف'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
