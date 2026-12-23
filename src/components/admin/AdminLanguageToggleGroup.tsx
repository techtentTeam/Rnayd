import React from 'react';
import {
  LANGUAGE_LABEL_AR_MAP,
  SUPPORTED_LANGUAGE_DIRECTORY,
  normalizeCanonicalLanguages,
} from '../../../shared/adminFilterEngine';
import type { Language } from '../../../shared/types';

interface AdminLanguageToggleGroupProps {
  label: string;
  selectedLanguages: Language[];
  onChange: (next: Language[]) => void;
  suggestedLanguages?: Language[];
  compact?: boolean;
  labelClassName?: string;
}

export const AdminLanguageToggleGroup: React.FC<AdminLanguageToggleGroupProps> = React.memo(({
  label,
  selectedLanguages,
  onChange,
  suggestedLanguages = [],
  compact = false,
  labelClassName = 'text-xs font-medium text-slate-700 dark:text-slate-300',
}) => {
  const canonicalSelected = normalizeCanonicalLanguages(selectedLanguages);
  const canonicalSuggested = normalizeCanonicalLanguages(suggestedLanguages);
  const hasMissingSuggestions = canonicalSuggested.some((code) => !canonicalSelected.includes(code));

  const handleToggle = (code: Language) => {
    if (canonicalSelected.includes(code)) {
      if (canonicalSelected.length <= 1) return;
      onChange(normalizeCanonicalLanguages(canonicalSelected.filter((l) => l !== code)));
      return;
    }
    onChange(normalizeCanonicalLanguages([...canonicalSelected, code]));
  };

  const handleApplySuggestions = () => {
    if (canonicalSuggested.length === 0) return;
    onChange(normalizeCanonicalLanguages([...canonicalSelected, ...canonicalSuggested]));
  };

  return (
    <div className={compact ? 'space-y-1' : 'space-y-1.5'}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className={labelClassName}>{label}</div>
        {canonicalSuggested.length > 0 && hasMissingSuggestions && (
          <button
            type="button"
            onClick={handleApplySuggestions}
            className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            إضافة لغات الأقاليم المقترحة (
            {canonicalSuggested
              .filter((code) => !canonicalSelected.includes(code))
              .map((code) => LANGUAGE_LABEL_AR_MAP.get(code) || code)
              .join(' · ')}
            )
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={label}>
        {SUPPORTED_LANGUAGE_DIRECTORY.map((l) => {
          const selected = canonicalSelected.includes(l.code);
          const isLastSelected = selected && canonicalSelected.length <= 1;
          const isSuggested = !selected && canonicalSuggested.includes(l.code);
          return (
            <button
              key={l.code}
              type="button"
              aria-pressed={selected}
              disabled={isLastSelected}
              title={
                isLastSelected
                  ? 'يجب الإبقاء على لغة واحدة على الأقل.'
                  : isSuggested
                    ? 'لغة مقترحة وفق الأقاليم المختارة'
                    : l.nativeName
              }
              onClick={() => handleToggle(l.code)}
              className={`${
                compact ? 'px-2 py-0.5 rounded text-[11px]' : 'px-2.5 py-1 rounded-lg text-xs'
              } border transition ${
                selected
                  ? isLastSelected
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 opacity-85 cursor-not-allowed'
                    : 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-950 cursor-pointer'
                  : isSuggested
                    ? 'bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 cursor-pointer'
                    : compact
                      ? 'border-neutral-200 dark:border-neutral-700 text-slate-600 dark:text-slate-300 cursor-pointer'
                      : 'bg-neutral-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-neutral-200 dark:border-neutral-800 cursor-pointer'
              }`}
            >
              {l.labelAr}
            </button>
          );
        })}
      </div>
    </div>
  );
});

AdminLanguageToggleGroup.displayName = 'AdminLanguageToggleGroup';
