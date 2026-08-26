import React from 'react';
import {
  Search,
  ChevronLeft,
  Check,
  Plus,
  X,
  Sparkles,
  Layers,
  Tag,
  RotateCcw,
  Compass,
  ArrowRight,
} from 'lucide-react';
import {
  ContentCreatorCategoryItem,
  TaxonomySearchResult,
  CategoryPathItem,
} from '../../types';

interface CreatorTaxonomySelectorProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchResults: TaxonomySearchResult[];
  currentLevel: 1 | 2 | 3;
  currentParentItem: ContentCreatorCategoryItem | null;
  currentSubItem: ContentCreatorCategoryItem | null;
  rootCategories: ContentCreatorCategoryItem[];
  subCategories: ContentCreatorCategoryItem[];
  specializations: ContentCreatorCategoryItem[];
  primaryCategory: ContentCreatorCategoryItem | null;
  primaryPathArabic: string;
  secondaryCategories: {
    item: ContentCreatorCategoryItem;
    path: CategoryPathItem[];
    pathAr: string;
  }[];
  isAddingSecondary: boolean;
  maxSecondaryAllowed: number;
  onSelectRoot: (id: string) => void;
  onSelectSub: (id: string) => void;
  onGoBack: () => void;
  onResetNavigation: () => void;
  onSelectCategoryItem: (item: ContentCreatorCategoryItem) => void;
  onSelectSearchResult: (result: TaxonomySearchResult) => void;
  onRemoveSecondary: (id: string) => void;
  onStartAddSecondary: () => void;
  onCancelAddSecondary: () => void;
  compact?: boolean;
  title?: string;
  subtitle?: string;
}

export const CreatorTaxonomySelector: React.FC<CreatorTaxonomySelectorProps> = ({
  searchQuery,
  onSearchChange,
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
  maxSecondaryAllowed,
  onSelectRoot,
  onSelectSub,
  onGoBack,
  onResetNavigation,
  onSelectCategoryItem,
  onSelectSearchResult,
  onRemoveSecondary,
  onStartAddSecondary,
  onCancelAddSecondary,
  compact = false,
  title = 'تصنيف مجال وهوية صانع المحتوى',
  subtitle = 'حدد الأم التصنيفية والفئة والتخصص الفردي بدقة عبر البحث الذكي أو التصفح الهرمي',
}) => {
  const isSearching = searchQuery.trim().length > 0;

  return (
    <div
      id="creator-taxonomy-selector-container"
      className={`bg-slate-900/95 border border-emerald-500/20 rounded-2xl ${
        compact ? 'p-3 sm:p-4' : 'p-5 sm:p-6'
      } text-right text-slate-100 shadow-xl space-y-4 transition-all duration-200`}
      dir="rtl"
    >
      {/* 1. ترويسة المكون */}
      {!compact && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Compass className="w-5 h-5 text-emerald-400" />
              <span>{title}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 px-2.5 py-1 rounded-lg font-mono">
              صناع المحتوى الأفراد فقط
            </span>
          </div>
        </div>
      )}

      {/* 2. بطاقة التصنيف المختار (الأساسي والثانوي) */}
      {(primaryCategory || secondaryCategories.length > 0) && (
        <div
          id="creator-selected-taxonomy-summary"
          className="bg-slate-950/70 border border-slate-800 rounded-xl p-3 sm:p-3.5 space-y-2.5"
        >
          {primaryCategory && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 rounded">
                  التصنيف الأساسي
                </span>
                <span className="text-sm font-bold text-white">
                  {primaryCategory.nameAr}
                </span>
                {primaryPathArabic && (
                  <span className="text-xs text-slate-400 font-mono">
                    ({primaryPathArabic})
                  </span>
                )}
              </div>
              <button
                type="button"
                id="btn-edit-primary-taxonomy"
                onClick={() => onResetNavigation()}
                className="text-xs text-emerald-400 hover:text-emerald-300 underline flex items-center gap-1 self-start sm:self-auto cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>تغيير التصنيف الأساسي</span>
              </button>
            </div>
          )}

          {/* التصنيفات الإضافية الاختيارية */}
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800/60 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs text-slate-400 flex items-center gap-1">
                <Tag className="w-3 h-3 text-slate-400" />
                <span>تصنيفات إضافية ({secondaryCategories.length}/{maxSecondaryAllowed}):</span>
              </span>
              {secondaryCategories.map((sec) => (
                <span
                  key={sec.item.id}
                  className="inline-flex items-center gap-1 bg-slate-800/90 border border-slate-700 text-slate-200 text-xs px-2 py-1 rounded-md"
                >
                  <span>{sec.item.nameAr}</span>
                  <button
                    type="button"
                    onClick={() => onRemoveSecondary(sec.item.id)}
                    className="text-slate-400 hover:text-rose-400 transition-colors p-0.5"
                    title="إزالة التصنيف الإضافي"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            {secondaryCategories.length < maxSecondaryAllowed && !isAddingSecondary && (
              <button
                type="button"
                id="btn-add-secondary-taxonomy"
                onClick={onStartAddSecondary}
                className="text-xs bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-300 hover:text-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>إضافة تخصص ثانوي</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* 3. شريط البحث النصي الذكي */}
      <div className="relative">
        <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-400">
          <Search className="w-4 h-4 text-emerald-400" />
        </div>
        <input
          type="text"
          id="input-creator-taxonomy-search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={
            currentParentItem
              ? `🔎 ابحث داخل ${currentParentItem.nameAr} أو اكتب أي كلمة مفتاحية...`
              : '🔎 اكتب مجالاً، تخصصاً، أو كلمة مفتاحية (مثال: برمجة، طبخ، سفر، تصوير، بودكاست)...'
          }
          className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl pr-10 pl-9 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 4. عرض النتائج: إما نتائج البحث الذكي أو التصفح الهرمي المتدرج */}
      {isSearching ? (
        /* نتائج البحث الذكي مع المسارات الهرمية */
        <div id="creator-taxonomy-search-results" className="space-y-2 max-h-72 overflow-y-auto pr-1">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span>
              نتائج البحث عن: <strong className="text-emerald-300">"{searchQuery}"</strong>
            </span>
            <span>{searchResults.length} نتيجة مقترحة</span>
          </div>

          {searchResults.length === 0 ? (
            <div className="text-center py-8 text-slate-400 space-y-2">
              <p className="text-sm">لم نجد تصنيفاً يطابق بحثك بدقة.</p>
              <p className="text-xs text-slate-500">
                جرب كتابة كلمات أوسع أو تصفح الأمهات التصنيفية أدناه.
              </p>
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-xs text-emerald-400 underline mt-2 inline-block cursor-pointer"
              >
                العودة للتصفح الهرمي
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2">
              {searchResults.map((res) => {
                const isSelectedPrimary = primaryCategory?.id === res.item.id;
                const isSelectedSecondary = secondaryCategories.some(
                  (s) => s.item.id === res.item.id
                );

                return (
                  <div
                    key={res.item.id}
                    onClick={() => onSelectSearchResult(res)}
                    className={`group p-3 rounded-xl border transition-all cursor-pointer text-right flex items-center justify-between gap-3 ${
                      isSelectedPrimary
                        ? 'bg-emerald-950/50 border-emerald-500 text-white'
                        : isSelectedSecondary
                        ? 'bg-slate-800/80 border-cyan-500/40 text-slate-200'
                        : 'bg-slate-950/60 hover:bg-slate-800/90 border-slate-800 hover:border-emerald-500/50 text-slate-200'
                    }`}
                  >
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                          {res.item.nameAr}
                        </span>
                        <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-mono">
                          المستوى {res.item.level}
                        </span>
                        {isSelectedPrimary && (
                          <span className="text-[10px] bg-emerald-900 text-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                            الأساسي
                          </span>
                        )}
                        {isSelectedSecondary && (
                          <span className="text-[10px] bg-cyan-950 text-cyan-200 px-1.5 py-0.5 rounded font-semibold">
                            إضافي
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-emerald-400/90 font-mono truncate">
                        {res.pathAr}
                      </p>
                      {res.item.descriptionAr && (
                        <p className="text-[11px] text-slate-400 line-clamp-1">
                          {res.item.descriptionAr}
                        </p>
                      )}
                    </div>

                    <div className="flex-shrink-0 text-slate-400 group-hover:text-emerald-400 transition-colors">
                      {isSelectedPrimary || isSelectedSecondary ? (
                        <Check className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <ChevronLeft className="w-5 h-5" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* التصفح الهرمي المتدرج (مبدأ عدم إرباك المستخدم) */
        <div id="creator-taxonomy-progressive-container" className="space-y-3">
          {/* شريط المسار والرجوع */}
          <div className="flex items-center justify-between text-xs bg-slate-950/80 border border-slate-800 px-3 py-2 rounded-xl">
            <div className="flex items-center gap-1.5 overflow-x-auto whitespace-nowrap text-slate-300 font-mono">
              <span
                onClick={onResetNavigation}
                className="hover:text-emerald-400 cursor-pointer flex items-center gap-1 font-sans"
              >
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>الأمهات الـ 19</span>
              </span>

              {currentParentItem && (
                <>
                  <span className="text-slate-600 font-sans">←</span>
                  <span
                    onClick={() => onSelectRoot(currentParentItem.id)}
                    className={`cursor-pointer ${
                      currentLevel === 2
                        ? 'text-emerald-400 font-bold'
                        : 'hover:text-emerald-400'
                    }`}
                  >
                    {currentParentItem.nameAr}
                  </span>
                </>
              )}

              {currentSubItem && (
                <>
                  <span className="text-slate-600 font-sans">←</span>
                  <span className="text-emerald-400 font-bold">
                    {currentSubItem.nameAr}
                  </span>
                </>
              )}
            </div>

            {currentLevel > 1 && (
              <button
                type="button"
                onClick={onGoBack}
                className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer pr-2"
              >
                <ArrowRight className="w-3.5 h-3.5" />
                <span>رجوع للخلف</span>
              </button>
            )}
          </div>

          {/* المستوى 1: الأمهات التصنيفية الـ 19 */}
          {currentLevel === 1 && (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 px-1 flex items-center justify-between">
                <span>اختر الأم التصنيفية الأقرب لهوية محتواك:</span>
                <span className="text-[11px] font-mono text-slate-500">19 أم معتمدة</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                {rootCategories.map((root) => {
                  const isSelected = primaryCategory?.id === root.id;

                  return (
                    <div
                      key={root.id}
                      onClick={() => onSelectRoot(root.id)}
                      className={`group p-3 rounded-xl border transition-all cursor-pointer text-right flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? 'bg-emerald-950/60 border-emerald-500 text-white'
                          : 'bg-slate-950/60 hover:bg-slate-800/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                          {root.nameAr}
                        </span>
                        <ChevronLeft className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors flex-shrink-0 mt-0.5" />
                      </div>

                      {root.descriptionAr && (
                        <p className="text-[11px] text-slate-400 line-clamp-2">
                          {root.descriptionAr}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1 border-t border-slate-800/60">
                        <span>{root.nameEn}</span>
                        <span className="text-emerald-400/80 group-hover:underline">
                          استعراض الفئات ←
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* المستوى 2: الفئات الفرعية التابعة للأم */}
          {currentLevel === 2 && currentParentItem && (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 px-1">
                الفئات الفرعية التابعة لـ{' '}
                <strong className="text-emerald-400">{currentParentItem.nameAr}</strong>:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                {subCategories.map((sub) => {
                  const isSelected = primaryCategory?.id === sub.id;

                  return (
                    <div
                      key={sub.id}
                      onClick={() => onSelectCategoryItem(sub)}
                      className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-right flex flex-col justify-between space-y-2 ${
                        isSelected
                          ? 'bg-emerald-950/60 border-emerald-500 text-white'
                          : 'bg-slate-950/60 hover:bg-slate-800/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                          {sub.nameAr}
                        </span>
                        <ChevronLeft className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
                      </div>

                      {sub.descriptionAr && (
                        <p className="text-xs text-slate-400">
                          {sub.descriptionAr}
                        </p>
                      )}

                      <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono pt-1">
                        <span>{sub.nameEn}</span>
                        <span className="text-emerald-400/80 group-hover:underline">
                          التخصصات الدقيقة ←
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* المستوى 3: التخصصات الدقيقة */}
          {currentLevel === 3 && currentSubItem && (
            <div className="space-y-2">
              <div className="text-xs text-slate-400 px-1">
                التخصصات الدقيقة التابعة لـ{' '}
                <strong className="text-emerald-400">{currentSubItem.nameAr}</strong>:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
                {specializations.map((spec) => {
                  const isSelectedPrimary = primaryCategory?.id === spec.id;
                  const isSelectedSecondary = secondaryCategories.some(
                    (s) => s.item.id === spec.id
                  );

                  return (
                    <div
                      key={spec.id}
                      onClick={() => onSelectCategoryItem(spec)}
                      className={`group p-3.5 rounded-xl border transition-all cursor-pointer text-right flex items-center justify-between gap-3 ${
                        isSelectedPrimary
                          ? 'bg-emerald-950/60 border-emerald-500 text-white'
                          : isSelectedSecondary
                          ? 'bg-slate-800 border-cyan-500 text-slate-200'
                          : 'bg-slate-950/60 hover:bg-slate-800/90 border-slate-800 hover:border-emerald-500/40 text-slate-200'
                      }`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white group-hover:text-emerald-300 transition-colors">
                            {spec.nameAr}
                          </span>
                          {isSelectedPrimary && (
                            <span className="text-[10px] bg-emerald-900 text-emerald-200 px-1.5 py-0.5 rounded font-semibold">
                              الأساسي
                            </span>
                          )}
                          {isSelectedSecondary && (
                            <span className="text-[10px] bg-cyan-950 text-cyan-200 px-1.5 py-0.5 rounded font-semibold">
                              إضافي
                            </span>
                          )}
                        </div>
                        {spec.descriptionAr && (
                          <p className="text-xs text-slate-400">
                            {spec.descriptionAr}
                          </p>
                        )}
                        <p className="text-[11px] text-slate-500 font-mono">
                          {spec.nameEn}
                        </p>
                      </div>

                      <div className="flex-shrink-0 text-slate-400 group-hover:text-emerald-400">
                        {isSelectedPrimary || isSelectedSecondary ? (
                          <Check className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Check className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* زر إلغاء إضافة تصنيف ثانوي إذا كان مفعلاً */}
      {isAddingSecondary && (
        <div className="flex items-center justify-between bg-slate-950/90 border border-amber-500/30 p-2.5 rounded-xl text-xs">
          <span className="text-amber-300 font-medium">
            أنت الآن في وضع إضافة تخصص ثانوي إضافي...
          </span>
          <button
            type="button"
            onClick={onCancelAddSecondary}
            className="text-slate-400 hover:text-white underline cursor-pointer"
          >
            إلغاء
          </button>
        </div>
      )}
    </div>
  );
};
