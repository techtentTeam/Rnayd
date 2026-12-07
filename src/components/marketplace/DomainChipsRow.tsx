import React from 'react';
import type { IndividualContentDomain, Language, VolunteerWorkDomain } from '../../types';
import {
  getLocalizedCreatorDomainLabel,
  getLocalizedVolunteerDomainLabel,
} from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';

export interface DomainChipsRowProps {
  label: string;
  icon: string;
  colorTone: 'emerald' | 'sky';
  domainType: 'volunteer' | 'creator';
  domains: readonly { code: string; icon: string }[];
  selectedCode: string;
  counts: Record<string, number>;
  lang: Language;
  onSelect?: (code: any) => void;
}

export const DomainChipsRow: React.FC<DomainChipsRowProps> = React.memo(({
  label,
  icon,
  colorTone,
  domainType,
  domains,
  selectedCode,
  counts,
  lang,
  onSelect,
}) => {
  const isEmerald = colorTone === 'emerald';
  const labelColor = isEmerald
    ? 'text-emerald-700 dark:text-emerald-400/90'
    : 'text-sky-700 dark:text-sky-400/90';
  const selectedStyle = isEmerald
    ? 'bg-emerald-50 text-emerald-800 border-emerald-500 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500 shadow-sm font-bold'
    : 'bg-sky-50 text-sky-800 border-sky-500 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500 shadow-sm font-bold';

  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <span className={`text-[11px] font-bold ${labelColor} shrink-0 flex items-center gap-1`}>
        <span>{icon}</span>
        <span>{label}</span>
      </span>
      {domains.map((domain) => {
        const isSelected = selectedCode === domain.code;
        const count = counts[domain.code] || 0;
        const domainLabel =
          domainType === 'volunteer'
            ? getLocalizedVolunteerDomainLabel(domain.code as VolunteerWorkDomain, lang)
            : getLocalizedCreatorDomainLabel(domain.code as IndividualContentDomain, lang);

        return (
          <button
            key={domain.code}
            type="button"
            onClick={() => onSelect?.(isSelected ? 'ALL' : domain.code)}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition border ${
              isSelected
                ? selectedStyle
                : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 dark:bg-slate-950/70 dark:text-slate-400 dark:hover:text-slate-200 dark:border-slate-800'
            }`}
          >
            <span>{domain.icon}</span>
            <span>{domainLabel}</span>
            {count > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-stone-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
});

DomainChipsRow.displayName = 'DomainChipsRow';
