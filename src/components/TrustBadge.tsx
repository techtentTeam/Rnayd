import React from 'react';
import { AlertTriangle, Award, CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import { Language } from '../types';
import { formatI18nTemplate, resolveUiLang } from '../lib/i18n/bundles/bundle3a';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';

export interface TrustBadgeProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  lang?: Language;
  hasPendingReports?: boolean;
  openReportsCount?: number;
}

/**
 * TrustBadge (شارة الثقة والحوكمة)
 * Pure Presentational / Dumb UI component displaying publisher trust and fairness tier
 * with an optional warning indicator for pending reports in the Verification Queue.
 * (NA-DUMB-UI-CONSTRAINT-001 Compliant)
 */
export const TrustBadge: React.FC<TrustBadgeProps> = React.memo(({
  score,
  size = 'sm',
  showText = true,
  lang = 'ar',
  hasPendingReports = false,
  openReportsCount = 0,
}) => {
  const resolvedLang = resolveUiLang(lang);
  const c = getBundle3cCore(resolvedLang);
  const showWarning = hasPendingReports || openReportsCount > 0;

  let colorStyle = '';
  let label = '';
  let IconComponent = ShieldCheck;

  if (score >= 85) {
    colorStyle = 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30';
    label = c.tbHighTrust;
    IconComponent = ShieldCheck;
  } else if (score >= 70) {
    colorStyle = 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/30';
    label = c.tbVerifiedFair;
    IconComponent = Award;
  } else if (score >= 50) {
    colorStyle = 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30';
    label = c.tbModerate;
    IconComponent = CheckCircle2;
  } else {
    colorStyle = 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-400 dark:border-rose-500/30';
    label = c.tbUnderReview;
    IconComponent = ShieldAlert;
  }

  const iconSizes = { sm: 'w-3 h-3', md: 'w-3.5 h-3.5', lg: 'w-4 h-4' };
  const textSizes = { sm: 'text-[10px]', md: 'text-[11px]', lg: 'text-xs' };
  const paddingSizes = {
    sm: 'px-1.5 py-0.5 gap-1',
    md: 'px-2 py-0.5 gap-1',
    lg: 'px-2.5 py-1 gap-1.5',
  };

  const pendingCountDisplay = openReportsCount > 0 ? String(openReportsCount) : c.tbPendingFallback;

  return (
    <span className="inline-flex items-center gap-1 shrink-0">
      <span
        className={`inline-flex items-center rounded-full border font-bold ${colorStyle} ${paddingSizes[size]} shrink-0`}
        title={formatI18nTemplate(c.tbFairScoreTitleTpl, { score })}
      >
        <IconComponent className={iconSizes[size]} />
        {showText && (
          <span className={`${textSizes[size]} font-mono leading-none`}>
            {label} ({score}%)
          </span>
        )}
      </span>

      {showWarning && (
        <span
          className={`inline-flex items-center gap-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 font-bold ${paddingSizes[size]} animate-pulse`}
          title={formatI18nTemplate(c.tbPendingReportsTitleTpl, { count: pendingCountDisplay })}
        >
          <AlertTriangle className={`${iconSizes[size]} text-amber-600 dark:text-amber-400`} />
          <span className={`${textSizes[size]} font-mono leading-none`}>
            {openReportsCount > 0 ? openReportsCount : ''}
          </span>
        </span>
      )}
    </span>
  );
});

TrustBadge.displayName = 'TrustBadge';
