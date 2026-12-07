import React from 'react';
import { AlertCircle, Check, Globe, Mail, User, UserCog, X } from 'lucide-react';
import type { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import { buildCsRegionOptions } from '../../lib/contentSupporterHelpers';
import type { ContentSupporterQuickEditInput } from '../../lib/profileSchemas';

interface ContentSupporterQuickEditModalProps {
  isOpen: boolean;
  lang?: Language;
  isAr: boolean;
  draft: ContentSupporterQuickEditInput;
  fieldErrors: Record<string, string>;
  formError: string | null;
  onUpdateField: <K extends keyof ContentSupporterQuickEditInput>(
    field: K,
    value: ContentSupporterQuickEditInput[K]
  ) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}

/**
 * Pure Dumb UI Quick-Edit Modal for Content Supporters (Protocol 18)
 */
export const ContentSupporterQuickEditModal: React.FC<ContentSupporterQuickEditModalProps> = React.memo(({
  isOpen,
  lang,
  isAr,
  draft,
  fieldErrors,
  formError,
  onUpdateField,
  onSubmit,
  onClose,
}) => {
  const resolvedLang: Language = resolveUiLang(lang, isAr);
  const t = translations[resolvedLang] || translations.en;
  const rtl = isRTL(resolvedLang);
  const regionOptions = React.useMemo(() => buildCsRegionOptions(t), [t]);

  if (!isOpen) return null;

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cs-quick-edit-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md animate-fade-in"
    >
      <div className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="bg-[#FAF8F4] dark:bg-slate-950 px-5 py-3.5 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
              <UserCog className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 id="cs-quick-edit-title" className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">
                {t.csQuickEditTitle}
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                {t.csQuickEditSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.csQuickEditCloseAria}
            className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} noValidate className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="cs-edit-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.csQuickEditNameLabel}
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                id="cs-edit-name"
                type="text"
                value={draft.name}
                onChange={(e) => onUpdateField('name', e.target.value)}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'cs-edit-name-err' : undefined}
                placeholder={t.csAuthFullNamePlaceholder}
                className={`w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 text-sm rounded-xl ps-10 pe-3 py-2.5 border focus:border-emerald-500 outline-none min-h-[44px] ${
                  fieldErrors.name ? 'border-rose-500' : 'border-stone-300 dark:border-slate-800'
                }`}
                required
              />
            </div>
            {fieldErrors.name && (
              <p id="cs-edit-name-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-bold mt-1">
                {fieldErrors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cs-edit-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.csQuickEditEmailLabel}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <input
                id="cs-edit-email"
                type="email"
                dir="ltr"
                value={draft.email}
                onChange={(e) => onUpdateField('email', e.target.value)}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'cs-edit-email-err' : undefined}
                placeholder="supporter@example.org"
                className={`w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 text-sm rounded-xl ps-10 pe-3 py-2.5 border focus:border-emerald-500 outline-none min-h-[44px] font-mono ${
                  fieldErrors.email ? 'border-rose-500' : 'border-stone-300 dark:border-slate-800'
                }`}
                required
              />
            </div>
            {fieldErrors.email && (
              <p id="cs-edit-email-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-bold mt-1">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cs-edit-title" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.csQuickEditTitleLabel}
            </label>
            <input
              id="cs-edit-title"
              type="text"
              value={draft.titleRole || ''}
              onChange={(e) => onUpdateField('titleRole', e.target.value)}
              aria-invalid={Boolean(fieldErrors.titleRole)}
              aria-describedby={fieldErrors.titleRole ? 'cs-edit-title-err' : undefined}
              placeholder={t.csQuickEditTitlePlaceholder}
              className={`w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 text-sm rounded-xl px-3.5 py-2.5 border focus:border-emerald-500 outline-none min-h-[44px] ${
                fieldErrors.titleRole ? 'border-rose-500' : 'border-stone-300 dark:border-slate-800'
              }`}
            />
            {fieldErrors.titleRole && (
              <p id="cs-edit-title-err" className="text-[11px] text-rose-600 dark:text-rose-400 font-bold mt-1">
                {fieldErrors.titleRole}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cs-edit-region" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {t.csQuickEditRegionLabel}
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
              <select
                id="cs-edit-region"
                value={draft.mainRegion || 'الشرق الأوسط'}
                onChange={(e) => onUpdateField('mainRegion', e.target.value)}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 text-slate-900 dark:text-white text-sm rounded-xl ps-10 pe-3 py-2.5 border border-stone-300 dark:border-slate-800 focus:border-emerald-500 outline-none min-h-[44px] cursor-pointer"
              >
                {regionOptions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200 dark:border-slate-800 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold transition cursor-pointer min-h-[44px]"
            >
              {t.csQuickEditCancel}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white text-xs font-black transition shadow-lg shadow-[#7030A0]/25 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
            >
              <Check className="w-4 h-4" />
              <span>{t.csQuickEditSave}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

ContentSupporterQuickEditModal.displayName = 'ContentSupporterQuickEditModal';
