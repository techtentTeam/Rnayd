import React, { useMemo } from 'react';
import { Scale, Sparkles, CheckCircle2 } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedCovenantArticles,
} from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

interface CovenantArticlesListProps {
  lang?: Language;
  isAr?: boolean;
  acceptedArticles: Record<string, boolean>;
  onToggleArticle: (id: string) => void;
}

export const CovenantArticlesList: React.FC<CovenantArticlesListProps> = ({
  lang,
  isAr,
  acceptedArticles,
  onToggleArticle,
}) => {
  const effectiveLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(effectiveLang);
  const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);
  const articles = useMemo(() => getLocalizedCovenantArticles(effectiveLang), [effectiveLang]);
  const acceptedCount = Object.values(acceptedArticles).filter(Boolean).length;

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            {o.covArticlesHeading}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/30 px-2.5 py-1 rounded-lg">
            {formatI18nTemplate(o.covAcceptedCountTpl, {
              accepted: acceptedCount,
              total: articles.length,
            })}
          </span>
          <HelpTooltip id="cqm-covenant-articles-btn" helpKey="covenantArticles" lang={effectiveLang} accent="amber" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {articles.map((art) => {
          const isAccepted = !!acceptedArticles[art.id];
          return (
            <div
              key={art.id}
              onClick={() => onToggleArticle(art.id)}
              className={`group cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-200 ${
                isAccepted
                  ? 'bg-white dark:bg-slate-900/90 border-blue-400 dark:border-blue-500/40 shadow-lg shadow-blue-900/10 dark:shadow-blue-950/30 hover:border-blue-500 dark:hover:border-blue-400'
                  : 'bg-[#F4EFE6]/70 dark:bg-slate-950/60 border-stone-200 dark:border-slate-800/80 opacity-85 hover:opacity-100 hover:border-stone-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-amber-700 dark:text-amber-400 font-mono">
                      {art.num}
                    </span>
                    <span className="text-xs font-bold text-slate-400 dark:text-slate-400">•</span>
                    <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-200 transition-colors">
                      {art.title}
                    </h3>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-400/30">
                      {art.badge}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {art.body}
                  </p>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF8F4] dark:bg-slate-950/80 border border-stone-200 dark:border-slate-800 text-[11px] font-bold text-amber-800 dark:text-amber-300/90">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{art.coreRule}</span>
                  </div>
                </div>

                <div className="pt-1 shrink-0">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center border-2 transition-all ${
                      isAccepted
                        ? 'bg-blue-600 border-blue-500 dark:border-blue-400 text-white shadow-md shadow-blue-500/20 dark:shadow-blue-500/30'
                        : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-transparent'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
