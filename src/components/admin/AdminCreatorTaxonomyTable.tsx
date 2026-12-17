import React from 'react';
import { Edit2, Eye, EyeOff } from 'lucide-react';
import { ContentCreatorCategoryItem } from '../../types';

interface AdminCreatorTaxonomyTableProps {
  allItems: ContentCreatorCategoryItem[];
  filteredItems: ContentCreatorCategoryItem[];
  onToggleActive: (id: string) => void;
  onEditItem: (item: ContentCreatorCategoryItem) => void;
}

export const AdminCreatorTaxonomyTable: React.FC<AdminCreatorTaxonomyTableProps> = ({
  allItems,
  filteredItems,
  onToggleActive,
  onEditItem,
}) => {
  return (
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
                        onClick={() => onToggleActive(item.id)}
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
                          onClick={() => onEditItem(item)}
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
  );
};
