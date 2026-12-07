import React from 'react';
import { CheckCircle2, Crown, HelpCircle, LogOut, ShieldCheck } from 'lucide-react';
import { Language } from '../../../types';
import { isRTL } from '../../../lib/i18n';
import { getBundle3bSupporter } from '../../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';
import { SupporterProfileData } from '../supporterMockData';

interface SupporterActiveCockpitProps {
  isAr: boolean;
  lang?: Language;
  supporterProfile: SupporterProfileData;
  onLogout: () => void;
  onOpenConceptGuide?: () => void;
}

export const SupporterActiveCockpit: React.FC<SupporterActiveCockpitProps> = ({
  isAr,
  lang,
  supporterProfile,
  onLogout,
  onOpenConceptGuide,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const s = getBundle3bSupporter(resolvedLang);

  return (
    <div
      className="bg-gradient-to-r from-amber-50 via-white to-amber-50/70 dark:from-amber-950/40 dark:via-slate-900 dark:to-amber-950/30 border-2 border-amber-300 dark:border-amber-500/50 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-md dark:shadow-xl relative overflow-hidden text-start"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-400 shrink-0">
            <Crown className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {s.ckTitle}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>{s.ckVerifiedBadge}</span>
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
              {formatI18nTemplate(s.ckWelcomeTpl, {
                name: supporterProfile.name,
                role: supporterProfile.titleRole,
              })}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {onOpenConceptGuide && (
            <button
              type="button"
              onClick={onOpenConceptGuide}
              className="px-3.5 py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-amber-800 dark:text-amber-300 text-xs font-bold transition border border-amber-300 dark:border-amber-500/30 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{s.ckRoleGuideBtn}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/40 text-xs font-bold transition flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <LogOut className="w-4 h-4 text-rose-600 dark:text-rose-400" />
            <span>{s.ckSignOutBtn}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-amber-200 dark:border-amber-500/20 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>
            {formatI18nTemplate(s.ckFooterSummaryTpl, {
              count: supporterProfile.sponsoredPublisherIds.length,
              country: supporterProfile.country || s.tlDefaultLocation,
              category: supporterProfile.supporterCategory || s.clCatPublicFigure,
            })}
          </span>
        </div>
        <span className="font-mono text-slate-500">
          {s.ckFooterOrderTag}
        </span>
      </div>
    </div>
  );
};
