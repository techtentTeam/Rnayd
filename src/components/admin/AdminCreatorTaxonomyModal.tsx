import React from 'react';
import { Compass } from 'lucide-react';
import { ContentCreatorCategoryItem } from '../../types';

export interface CreatorTaxonomyFormData {
  nameAr: string;
  nameEn: string;
  level: 1 | 2 | 3;
  parentId: string;
  slug: string;
  descriptionAr: string;
  keywordsInput: string;
  aliasesInput: string;
  sortOrder: number;
}

interface AdminCreatorTaxonomyModalProps {
  isOpen: boolean;
  editingItem: ContentCreatorCategoryItem | null;
  formData: CreatorTaxonomyFormData;
  potentialParents: ContentCreatorCategoryItem[];
  onClose: () => void;
  onChange: (next: CreatorTaxonomyFormData) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AdminCreatorTaxonomyModal: React.FC<AdminCreatorTaxonomyModalProps> = ({
  isOpen,
  editingItem,
  formData,
  potentialParents,
  onClose,
  onChange,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Compass className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{editingItem ? 'تعديل تصنيف صانع محتوى' : 'إضافة تصنيف جديد'}</span>
          </h4>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 mb-1">الاسم بالعربية *</label>
            <input
              type="text"
              required
              value={formData.nameAr}
              onChange={(e) => onChange({ ...formData, nameAr: e.target.value })}
              placeholder="مثال: صانع الطهي والمطبخ"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 mb-1">الاسم بالإنجليزية</label>
            <input
              type="text"
              value={formData.nameEn}
              onChange={(e) => onChange({ ...formData, nameEn: e.target.value })}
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
                  onChange({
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
                onChange={(e) => onChange({ ...formData, slug: e.target.value })}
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
                onChange={(e) => onChange({ ...formData, parentId: e.target.value })}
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
              onChange={(e) => onChange({ ...formData, descriptionAr: e.target.value })}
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
              onChange={(e) => onChange({ ...formData, keywordsInput: e.target.value })}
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
              onChange={(e) => onChange({ ...formData, aliasesInput: e.target.value })}
              placeholder="طاهي، اكلاتي، مذاق، فود بلوجر"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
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
  );
};
