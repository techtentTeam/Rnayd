import React from 'react';
import { Zap } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';

interface MarketplaceConceptBannerProps {
  lang: Language;
}

export const MarketplaceConceptBanner: React.FC<MarketplaceConceptBannerProps> = ({ lang }) => {
  const t = translations[lang];

  return (
    <div className="bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400"></div>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20">
            <Zap className="w-3.5 h-3.5" />
            <span>{t.fairEngineTitle}</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
            {t.publishersDirectoryTitle}
          </h2>
          <p className="text-slate-400 text-xs md:text-sm max-w-3xl leading-relaxed">
            {t.fairEngineDesc}
          </p>
        </div>
      </div>
    </div>
  );
};
