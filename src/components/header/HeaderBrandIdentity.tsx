import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';

export interface HeaderBrandIdentityProps {
  platformName: string;
  lang?: Language;
  isAr?: boolean;
  onNavigateHome: () => void;
}

/**
 * Header Brand & Sovereign Identity Badge
 * [CMD-2026-0927-HEADER-DECOMPOSITION-138]
 * Single Responsibility: Presentational brand logo, name, and reference badge.
 */
export const HeaderBrandIdentity: React.FC<HeaderBrandIdentityProps> = React.memo(({
  platformName,
  lang,
  isAr,
  onNavigateHome,
}) => {
  const activeLang = resolveUiLang(lang, isAr);
  const t = translations[activeLang];

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={platformName}
      onClick={onNavigateHome}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onNavigateHome();
        }
      }}
      className="flex items-center gap-2 sm:gap-3 cursor-pointer group min-w-0 shrink"
    >
      <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-500 to-amber-500 flex items-center justify-center text-white shadow-md shadow-emerald-600/20 dark:shadow-emerald-950/50 border border-emerald-400/50 group-hover:scale-105 transition-transform duration-300 shrink-0">
        <ShieldCheck className="w-4 h-4 sm:w-6 sm:h-6 text-white drop-shadow-sm" />
        <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-amber-400 rounded-full border-2 border-white dark:border-slate-950" />
      </div>
      <div className="space-y-0.5 min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <h1 className="text-sm sm:text-lg font-black tracking-wide truncate bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 dark:from-yellow-400 dark:to-cyan-400 bg-clip-text text-transparent">
            {platformName}
          </h1>
          <span className="hidden xs:inline-block text-[9px] sm:text-[10px] font-mono font-bold px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/90 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/80 shrink-0">
            REF
          </span>
        </div>
        <p className="text-[10px] sm:text-[11px] text-slate-600 dark:text-slate-400 font-medium truncate max-w-[130px] sm:max-w-none hidden xs:block">
          {t.headerBrandTagline}
        </p>
      </div>
    </div>
  );
});

HeaderBrandIdentity.displayName = 'HeaderBrandIdentity';
