import React from 'react';
import { Scale, Sparkles, CheckCircle2 } from 'lucide-react';
import { COVENANT_ARTICLES } from './covenantData';
import { HelpTooltip } from '../common/HelpTooltip';

interface CovenantArticlesListProps {
  isAr: boolean;
  acceptedArticles: Record<string, boolean>;
  onToggleArticle: (id: string) => void;
}

export const CovenantArticlesList: React.FC<CovenantArticlesListProps> = ({
  isAr,
  acceptedArticles,
  onToggleArticle,
}) => {
  const acceptedCount = Object.values(acceptedArticles).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Scale className="w-5 h-5 text-amber-400" />
          <h2 className="text-base sm:text-lg font-black text-white">
            {isAr ? 'بنود ومواد ميثاق الكفالة السيادي (إلزامية القبول)' : 'Sovereign Covenant Articles (Mandatory)'}
          </h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono font-bold text-blue-300 bg-blue-950/60 border border-blue-500/30 px-2.5 py-1 rounded-lg">
            {acceptedCount} / {COVENANT_ARTICLES.length} {isAr ? 'مقبولة' : 'Accepted'}
          </span>
          <HelpTooltip id="cqm-covenant-articles-btn" helpKey="covenantArticles" accent="amber" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {COVENANT_ARTICLES.map((art) => {
          const isAccepted = !!acceptedArticles[art.id];
          return (
            <div
              key={art.id}
              onClick={() => onToggleArticle(art.id)}
              className={`group cursor-pointer rounded-2xl p-4 sm:p-5 border transition-all duration-200 ${
                isAccepted
                  ? 'bg-slate-900/90 border-blue-500/40 shadow-lg shadow-blue-950/30 hover:border-blue-400'
                  : 'bg-slate-950/60 border-slate-800/80 opacity-75 hover:opacity-100 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-amber-400 font-mono">
                      {isAr ? art.numAr : art.numEn}
                    </span>
                    <span className="text-xs font-bold text-slate-400">•</span>
                    <h3 className="text-sm sm:text-base font-black text-white group-hover:text-blue-200 transition-colors">
                      {isAr ? art.titleAr : art.titleEn}
                    </h3>
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-300 border border-blue-400/30">
                      {isAr ? art.badgeAr : art.badgeEn}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {isAr ? art.bodyAr : art.bodyEn}
                  </p>

                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] font-bold text-amber-300/90">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    <span>{isAr ? art.coreRuleAr : art.coreRuleEn}</span>
                  </div>
                </div>

                <div className="pt-1 shrink-0">
                  <div
                    className={`w-7 h-7 rounded-xl flex items-center justify-center border-2 transition-all ${
                      isAccepted
                        ? 'bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/30'
                        : 'border-slate-700 bg-slate-900 text-transparent'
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
