/**
 * Humanitarian Taxonomy Explorer Tab (18 Roots with WHO & UN cluster system references)
 * Protocol 18, 19, 88 & Single Responsibility Principle (SRP)
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import type { Language } from '../../types';
import { HumanitarianCategory } from '../../modules/humanitarian-taxonomy/types';
import {
  formatTaxonomyText,
  getLocalizedHumanitarianCat,
  getTaxonomyUi,
  resolveTaxonomyLang,
} from '../../lib/i18n/taxonomy';
import { renderHumanitarianCategoryIcon } from './HumanitarianCategoryIcon';

export interface HumanitarianTaxonomyExplorerTabProps {
  lang?: Language;
  allCategories: HumanitarianCategory[];
}

export const HumanitarianTaxonomyExplorerTab: React.FC<HumanitarianTaxonomyExplorerTabProps> = React.memo(({
  lang,
  allCategories,
}) => {
  const effectiveLang = resolveTaxonomyLang(lang);
  const ui = getTaxonomyUi(effectiveLang);

  return (
    <div className="bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800/90 rounded-2xl p-5 sm:p-6 space-y-6 shadow-md dark:shadow-xl">
      <div className="space-y-2">
        <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
          <span>{ui.explorerTitle}</span>
        </h4>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {ui.explorerSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {allCategories.map((cat) => {
          const loc = getLocalizedHumanitarianCat(cat, effectiveLang);
          const orderNum = cat.order < 10 ? `0${cat.order}` : String(cat.order);

          return (
            <div
              key={cat.id}
              className="bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800/80 rounded-xl p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="p-2 rounded-lg border shrink-0"
                    style={{
                      backgroundColor: `${cat.accentColor}25`,
                      borderColor: `${cat.accentColor}50`,
                      color: cat.accentColor,
                    }}
                  >
                    {renderHumanitarianCategoryIcon(cat.iconName, 'w-5 h-5')}
                  </div>
                  <div>
                    <span className="text-xs font-mono text-slate-500">
                      {formatTaxonomyText(ui.humRootNum, { num: orderNum })} • {cat.code}
                    </span>
                    <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">{loc.name}</h5>
                    {effectiveLang !== 'en' && (
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 font-sans">
                        {cat.nameEnglish}
                      </span>
                    )}
                  </div>
                </div>

                <span className="px-2 py-0.5 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-stone-300 dark:border-slate-700 rounded text-[10px] shrink-0">
                  {cat.standardReference}
                </span>
              </div>

              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-[#F4EFE6] dark:bg-slate-900/40 p-2.5 rounded-lg">
                {loc.desc}
              </p>

              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block">
                  {ui.explorerSubDomainsHeading}
                </span>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-[10px] text-slate-600 dark:text-slate-400">
                  {loc.subDomains.map((sub, idx) => (
                    <li key={idx} className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 dark:bg-emerald-500 shrink-0"></span>
                      <span>{sub}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});
