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
  slate: 'border-slate-700/80 hover:border-slate-500 text-slate-200 hover:text-white',
  emerald: 'border-emerald-500/35 hover:border-emerald-400/70 text-emerald-300 hover:text-emerald-200',
  amber: 'border-amber-500/35 hover:border-amber-400/70 text-amber-300 hover:text-amber-200',
  blue: 'border-blue-500/35 hover:border-blue-400/70 text-blue-300 hover:text-blue-200',
  rose: 'border-rose-500/35 hover:border-rose-400/70 text-rose-300 hover:text-rose-200',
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
      className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-950/90 hover:bg-slate-800 border transition-all cursor-pointer min-h-[40px] touch-manipulation active:scale-95 ${ACCENT_CLASSES[accent]} ${className}`}
    >
      <Home className="w-3.5 h-3.5 shrink-0" />
      <span>{t.authReturnToHomeBtn}</span>
      <DirArrow className="w-3.5 h-3.5 shrink-0 opacity-80" />
    </button>
  );
});

AuthReturnHomeButton.displayName = 'AuthReturnHomeButton';
