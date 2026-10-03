import React from 'react';
import { Check, ExternalLink, Plus, TrendingUp } from 'lucide-react';
import { Language, Publisher } from '../../../types';
import { translations } from '../../../lib/i18n';

interface OpportunityFooterActionsProps {
  publisher: Publisher;
  lang: Language;
  isSupported?: boolean;
  onOpen: () => void;
  onSupport: () => void;
}

export const OpportunityFooterActions: React.FC<OpportunityFooterActionsProps> = React.memo(({
  publisher,
  lang,
  isSupported,
  onOpen,
  onSupport,
}) => {
  const t = translations[lang];
  const isCollective = publisher.entityType === 'COLLECTIVE_VOLUNTEER_INITIATIVE';

  return (
    <div className="space-y-3 pt-3 border-t border-slate-800/80">
      {/* Metrics Row */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/50">
        <div>
          <span className="text-slate-500 block text-[10px]">{t.totalOutboundVisits}</span>
          <span className="font-bold text-white text-xs">
            {publisher.totalVisitsFromPlatform.toLocaleString()}
          </span>
        </div>

        <div className="text-left">
          <span className="text-slate-500 block text-[10px]">{t.fairOpportunityScore}</span>
          <button
            type="button"
            className="flex items-center gap-1 group/score cursor-default"
            title={t.fairOpportunityScore}
          >
            <span className="font-extrabold text-emerald-400 text-xs">
              {publisher.fairScore}/100
            </span>
            <TrendingUp className="w-3 h-3 text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Action Buttons (Strict min-h-[44px] Touch Target & Grid Alignment) */}
      <div className="flex gap-2 items-stretch">
        <button
          type="button"
          onClick={onOpen}
          className={`flex-1 min-h-[44px] px-3 flex items-center justify-center gap-2 text-white text-xs font-bold py-2.5 rounded-xl shadow-md transition cursor-pointer active:scale-[0.98] ${
            isCollective
              ? 'bg-gradient-to-r from-amber-600 via-emerald-600 to-teal-600 hover:from-amber-500 hover:to-teal-500 group-hover:shadow-amber-950/50'
              : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 group-hover:shadow-emerald-950/50'
          }`}
        >
          <span>
            {isCollective
              ? lang === 'ar'
                ? 'تبني المبادرة والتواصل الميداني'
                : 'Adopt Initiative & Connect'
              : t.openChannelLink}
          </span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
        </button>

        <button
          type="button"
          onClick={onSupport}
          aria-label={
            isSupported
              ? lang === 'ar'
                ? `إلغاء إضافة قناة ${publisher.name} من حسابك`
                : `Remove channel ${publisher.name} from your account`
              : lang === 'ar'
              ? `إضافة قناة ${publisher.name} إلى حسابك في بوابة الداعم الإنساني`
              : `Add channel ${publisher.name} to your supporter account`
          }
          className={`min-h-[44px] px-3 flex-[0.42] flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 rounded-xl border transition shadow-md cursor-pointer active:scale-[0.98] ${
            isSupported
              ? 'bg-emerald-950/80 hover:bg-rose-950/80 hover:border-rose-500/50 hover:text-rose-300 text-emerald-300 border-emerald-500/60 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
              : 'bg-slate-800 hover:bg-slate-700 text-emerald-400 border-emerald-500/30 group-hover:shadow-emerald-950/20'
          }`}
          title={
            isSupported
              ? lang === 'ar'
                ? 'مُضافة لحسابك في بوابة الداعم (انقر للإلغاء)'
                : 'In your supporter account (Click to remove)'
              : lang === 'ar'
              ? 'إضافة القناة إلى حسابك في بوابة الداعم الإنساني'
              : 'Add to your supporter account'
          }
        >
          {isSupported ? (
            <>
              <Check className="w-4 h-4 shrink-0 text-emerald-300" />
              <span className="inline">
                {lang === 'ar' ? 'في حسابك' : 'In Account'}
              </span>
            </>
          ) : (
            <>
              <Plus className="w-4 h-4 shrink-0" />
              <span className="inline">
                {lang === 'ar' ? 'دعم القناة' : 'Support'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
});

OpportunityFooterActions.displayName = 'OpportunityFooterActions';
