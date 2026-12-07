import React, { useState, useCallback } from 'react';
import { Check, Share2, Sparkles, UserPlus, Users } from 'lucide-react';
import { Language } from '../../types';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterReferralCardProps {
  isAr: boolean;
  lang?: Language;
  onNominateClick: () => void;
}

export const SupporterReferralCard: React.FC<SupporterReferralCardProps> = React.memo(({
  isAr,
  lang,
  onNominateClick,
}) => {
  const [copied, setCopied] = useState(false);
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  const platformUrl = typeof window !== 'undefined' ? window.origin : 'https://noor-alamani.app';

  const handleShare = useCallback(async () => {
    const shareData = {
      title: s.rfShareTitle,
      text: s.rfShareText,
      url: platformUrl,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(platformUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }
    }
  }, [s.rfShareTitle, s.rfShareText, platformUrl]);

  return (
    <div className="w-full bg-white dark:bg-slate-900/90 border border-amber-200 dark:border-amber-500/30 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-sm dark:shadow-2xl relative overflow-hidden">
      {/* Background glow effect */}
      <div className="absolute -top-24 -end-24 w-48 h-48 bg-amber-400/15 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative z-10">
        {/* Header & Humanitarian Role Description */}
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0 shadow-inner">
            <Users className="w-6 h-6 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
              <span>{s.rfHeading}</span>
              <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            </h3>
            <p className="text-xs text-amber-800 dark:text-amber-300/90 font-medium leading-relaxed max-w-xl">
              {s.rfDesc}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={onNominateClick}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-[#FAF8F4] hover:bg-amber-50 dark:bg-slate-950 dark:hover:bg-slate-800 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/40 text-xs font-bold px-4 py-3 rounded-xl transition shadow-sm dark:shadow-md active:scale-95 cursor-pointer min-h-[44px] touch-manipulation"
          >
            <UserPlus className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>{s.rfNominateBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold px-5 py-3 rounded-xl transition shadow-lg active:scale-95 cursor-pointer min-h-[44px] touch-manipulation"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-white dark:text-slate-950 shrink-0" />
                <span>{s.rfCopiedBtn}</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-white dark:text-slate-950 shrink-0" />
                <span>{s.rfShareBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
});

SupporterReferralCard.displayName = 'SupporterReferralCard';
