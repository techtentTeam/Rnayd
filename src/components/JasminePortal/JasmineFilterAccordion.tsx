import React from 'react';
import { ChevronDown, Filter, Globe, Search, Share2, Tag, UserCheck, XCircle } from 'lucide-react';
import type { Language } from '../../types';
import type { TranslationSchema } from '../../lib/i18n';
import { formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import {
  getJasmineCategoryOptions,
  getJasminePlatformOptions,
  getJasmineSupporterTypeOptions,
  type Bundle3bJasmineSchema,
} from '../../lib/i18n/bundles/bundle3b';
import { CognitiveHelpButton, type CognitiveHelpLabels } from '../common/CognitiveHelpButton';

interface JasmineFilterAccordionProps {
  lang: Language;
  rtl: boolean;
  t: TranslationSchema;
  j: Bundle3bJasmineSchema;
  cqmLabels: CognitiveHelpLabels;
  isOpen: boolean;
  onToggleOpen: () => void;
  hasActiveFilters: boolean;
  activeFiltersCount: number;
  onResetFilters: () => void;
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  selectedCountry: string;
  onCountryChange: (val: string) => void;
  selectedCategory: string;
  onCategoryChange: (val: string) => void;
  selectedSupporterType: string;
  onSupporterTypeChange: (val: string) => void;
  selectedPlatform: string;
  onPlatformChange: (val: string) => void;
  supportedCountries: { code: string; label: string }[];
}

export const JasmineFilterAccordion: React.FC<JasmineFilterAccordionProps> = React.memo(({
  lang,
  rtl,
  t,
  j,
  cqmLabels,
  isOpen,
  onToggleOpen,
  hasActiveFilters,
  activeFiltersCount,
  onResetFilters,
  searchQuery,
  onSearchQueryChange,
  selectedCountry,
  onCountryChange,
  selectedCategory,
  onCategoryChange,
  selectedSupporterType,
  onSupporterTypeChange,
  selectedPlatform,
  onPlatformChange,
  supportedCountries,
}) => {
  const categoryOptions = React.useMemo(() => getJasmineCategoryOptions(j), [j]);
  const supporterTypeOptions = React.useMemo(() => getJasmineSupporterTypeOptions(j), [j]);
  const platformOptions = React.useMemo(() => getJasminePlatformOptions(lang, false), [lang]);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-amber-300/80 dark:border-amber-500/30 hover:border-amber-400 dark:hover:border-amber-500/50 rounded-2xl shadow-md backdrop-blur-md overflow-hidden transition-all duration-300">
      <div
        id="jasmine-filter-accordion-header"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-controls="jasmine-filter-accordion-panel"
        onClick={onToggleOpen}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggleOpen();
          }
        }}
        className="flex items-center justify-between p-4 cursor-pointer bg-white dark:bg-slate-900/90 hover:bg-amber-50/40 dark:hover:bg-slate-800/60 active:scale-[0.99] transition select-none min-h-[52px]"
      >
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs md:text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{j.svFilterTitle}</span>
              {hasActiveFilters && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[10px] font-extrabold border border-amber-300 dark:border-amber-500/40 shadow-sm animate-pulse">
                  {formatI18nTemplate(j.svActiveFiltersTpl, { count: activeFiltersCount })}
                </span>
              )}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="flex items-center gap-1 text-[11px] font-bold text-rose-700 dark:text-rose-400 hover:text-rose-900 dark:hover:text-rose-300 bg-rose-50 dark:bg-rose-500/10 active:scale-95 px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-500/20 transition cursor-pointer min-h-[36px]"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>{j.svResetShort}</span>
            </button>
          )}

          <CognitiveHelpButton
            id="cqm-jasmine-filter-btn"
            accent="amber"
            isRtl={rtl}
            title={t.cqmJasmineFilterTitle}
            purpose={t.cqmJasmineFilterPurpose}
            controls={t.cqmJasmineFilterControls}
            instructions={t.cqmJasmineFilterInstructions}
            labels={cqmLabels}
          />

          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="jasmine-filter-accordion-panel"
            onClick={onToggleOpen}
            className="p-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 active:scale-95 transition flex items-center justify-center gap-1 cursor-pointer min-h-[44px] min-w-[44px]"
            title={isOpen ? j.svCollapseFilters : j.svExpandFilters}
          >
            <ChevronDown className={`w-4 h-4 text-slate-950 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      <div
        id="jasmine-filter-accordion-panel"
        role="region"
        aria-labelledby="jasmine-filter-accordion-header"
        className={`grid transition-all duration-300 ease-in-out border-stone-200 dark:border-slate-800/80 bg-[#FAF8F4] dark:bg-slate-950/60 ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100 p-4 pt-2 border-t'
            : 'grid-rows-[0fr] opacity-0 p-0 overflow-hidden border-t-0'
        }`}
      >
        <div className="overflow-hidden space-y-3">
          <div className="relative pt-1">
            <label htmlFor="jasmine-search-input" className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1 font-bold flex items-center gap-1">
              <Search className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>{j.svSearchLabel}</span>
            </label>
            <div className="relative">
              <input
                id="jasmine-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchQueryChange(e.target.value)}
                placeholder={j.svSearchPlaceholder}
                className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 text-xs sm:text-sm rounded-xl ps-9 pe-3 py-2.5 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-500/50 focus:border-amber-500 outline-none transition min-h-[44px] shadow-xs"
              />
              <Search className="w-4 h-4 absolute top-3.5 start-3 text-slate-400 dark:text-slate-500 pointer-events-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
            <div>
              <label htmlFor="jasmine-country-select" className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1 font-bold flex items-center gap-1">
                <Globe className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{j.svCountryLabel}</span>
              </label>
              <select
                id="jasmine-country-select"
                value={selectedCountry}
                onChange={(e) => onCountryChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2.5 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-500/50 focus:border-amber-500 outline-none cursor-pointer font-medium transition min-h-[44px] shadow-xs"
              >
                <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.svAllCountries}</option>
                {supportedCountries.map((c) => (
                  <option key={c.code} value={c.code} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jasmine-category-select" className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1 font-bold flex items-center gap-1">
                <Tag className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
                <span>{j.svDomainLabel}</span>
              </label>
              <select
                id="jasmine-category-select"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2.5 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-500/50 focus:border-amber-500 outline-none cursor-pointer font-medium transition min-h-[44px] shadow-xs"
              >
                <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.svAllDomains}</option>
                {categoryOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jasmine-type-select" className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1 font-bold flex items-center gap-1">
                <UserCheck className="w-3 h-3 text-purple-600 dark:text-purple-400" />
                <span>{j.svTypeLabel}</span>
              </label>
              <select
                id="jasmine-type-select"
                value={selectedSupporterType}
                onChange={(e) => onSupporterTypeChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2.5 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-500/50 focus:border-amber-500 outline-none cursor-pointer font-medium transition min-h-[44px] shadow-xs"
              >
                <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.svAllTypes}</option>
                {supporterTypeOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="jasmine-platform-select" className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1 font-bold flex items-center gap-1">
                <Share2 className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>{j.svPlatformLabel}</span>
              </label>
              <select
                id="jasmine-platform-select"
                value={selectedPlatform}
                onChange={(e) => onPlatformChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-200 text-xs sm:text-sm rounded-xl px-3 py-2.5 border border-stone-300 dark:border-emerald-500/20 hover:border-emerald-500/50 focus:border-amber-500 outline-none cursor-pointer font-medium transition min-h-[44px] shadow-xs"
              >
                <option value="ALL" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.svAllPlatforms}</option>
                {platformOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

JasmineFilterAccordion.displayName = 'JasmineFilterAccordion';
