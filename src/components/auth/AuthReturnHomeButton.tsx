import React from 'react';
import { ArrowLeft, ArrowRight, Home } from 'lucide-react';
import { Language } from '../../types';
import { isRTL, translations } from '../../lib/i18n';

interface AuthReturnHomeButtonProps {
  lang: Language;
  onBackToHome?: () => void;
  accent?: 'slate' | 'emerald' | 'amber' | 'blue' | 'rose';
  className?: string;
}

const ACCENT_CLASSES: Record<NonNullable<AuthReturnHomeButtonProps['accent']>, string> = {
  slate: 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950',
  emerald: 'bg-white dark:bg-slate-950/90 hover:bg-emerald-50 dark:hover:bg-slate-800 border-emerald-300 dark:border-emerald-500/35 hover:border-emerald-400 dark:hover:border-emerald-400/70 text-emerald-700 dark:text-emerald-300 hover:text-emerald-800 dark:hover:text-emerald-200',
  amber: 'bg-white dark:bg-slate-950/90 hover:bg-amber-50 dark:hover:bg-slate-800 border-amber-300 dark:border-amber-500/35 hover:border-amber-400 dark:hover:border-amber-400/70 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200',
  blue: 'bg-white dark:bg-slate-950/90 hover:bg-blue-50 dark:hover:bg-slate-800 border-blue-300 dark:border-blue-500/35 hover:border-blue-400 dark:hover:border-blue-400/70 text-blue-700 dark:text-blue-300 hover:text-blue-800 dark:hover:text-blue-200',
  rose: 'bg-white dark:bg-slate-950/90 hover:bg-rose-50 dark:hover:bg-slate-800 border-rose-300 dark:border-rose-500/35 hover:border-rose-400 dark:hover:border-rose-400/70 text-rose-700 dark:text-rose-300 hover:text-rose-800 dark:hover:text-rose-200',
};

export const AuthReturnHomeButton: React.FC<AuthReturnHomeButtonProps> = React.memo(({
  lang,
  onBackToHome,
  accent = 'slate',
  className = '',
}) => {
  if (!onBackToHome) return null;

  const t = translations[lang] || translations.en;
  const rtl = isRTL(lang);
  const DirArrow = rtl ? ArrowRight : ArrowLeft;

  return (
    <button
      type="button"
      onClick={onBackToHome}
      data-testid="auth-return-home-btn"
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer min-h-[40px] touch-manipulation active:scale-95 ${ACCENT_CLASSES[accent]} ${className}`}
    >
      <Home className="w-3.5 h-3.5 shrink-0" />
      <span>{t.authReturnToHomeBtn}</span>
      <DirArrow className="w-3.5 h-3.5 shrink-0 opacity-80" />
    </button>
  );
});

AuthReturnHomeButton.displayName = 'AuthReturnHomeButton';
