import React from 'react';
import { Globe, Share2, Tag, UserCheck } from 'lucide-react';
import { Language } from '../../../types';
import { getJasmineSupportedCountries } from '../../../lib/geoData';
import { getBundle3bSupporter, getClassifierOptions } from '../../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

interface JasmineClassifiersGroupProps {
  isAr: boolean;
  lang?: Language;
  country: string;
  supporterCategory: string;
  contentCategory: string;
  platform: string;
  onCountryChange: (val: string) => void;
  onSupporterCategoryChange: (val: string) => void;
  onContentCategoryChange: (val: string) => void;
  onPlatformChange: (val: string) => void;
}

export const JasmineClassifiersGroup: React.FC<JasmineClassifiersGroupProps> = ({
  isAr,
  lang,
  country,
  supporterCategory,
  contentCategory,
  platform,
  onCountryChange,
  onSupporterCategoryChange,
  onContentCategoryChange,
  onPlatformChange,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  const supportedCountries = React.useMemo(
    () => getJasmineSupportedCountries(resolvedLang, true),
    [resolvedLang]
  );

  const classifierOptions = React.useMemo(
    () => getClassifierOptions(resolvedLang, s),
    [resolvedLang, s]
  );

  return (
    <div className="p-4 rounded-2xl bg-[#FAF8F4] dark:bg-slate-950/80 border border-amber-200 dark:border-amber-500/30 space-y-3.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{s.clTitle}</span>
        </h4>
        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/20">
          {s.clBadge}
        </span>
      </div>
      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
        {s.clDesc}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Classifier 1: Country / Territory */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{s.clCountryLabel}</span>
          </label>
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 cursor-pointer min-h-[42px]"
          >
            {supportedCountries.map((c) => (
              <option key={c.code} value={c.code} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Classifier 2: Supporter Category */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1">
            <UserCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
            <span>{s.clCategoryLabel}</span>
          </label>
          <select
            value={supporterCategory}
            onChange={(e) => onSupporterCategoryChange(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 cursor-pointer min-h-[42px]"
          >
            {classifierOptions.supporterCategories.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Classifier 3: Content Domain / Field */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-cyan-700 dark:text-cyan-300 flex items-center gap-1">
            <Tag className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <span>{s.clDomainLabel}</span>
          </label>
          <select
            value={contentCategory}
            onChange={(e) => onContentCategoryChange(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 cursor-pointer min-h-[42px]"
          >
            {classifierOptions.contentCategories.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Classifier 4: Primary Platform */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <Share2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{s.clPlatformLabel}</span>
          </label>
          <select
            value={platform}
            onChange={(e) => onPlatformChange(e.target.value)}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 cursor-pointer min-h-[42px]"
          >
            {classifierOptions.platforms.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
