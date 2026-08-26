import React from 'react';
import {
  Crown,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  HelpCircle,
} from 'lucide-react';
import { SupporterProfileData } from '../supporterMockData';

interface SupporterActiveCockpitProps {
  isAr: boolean;
  supporterProfile: SupporterProfileData;
  onLogout: () => void;
  onOpenConceptGuide?: () => void;
}

export const SupporterActiveCockpit: React.FC<SupporterActiveCockpitProps> = ({
  isAr,
  supporterProfile,
  onLogout,
  onOpenConceptGuide,
}) => {
  return (
    <div
      className="bg-gradient-to-r from-amber-950/40 via-slate-900 to-amber-950/30 border-2 border-amber-500/50 rounded-2xl md:rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden text-right"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
            <Crown className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-white">
                {isAr ? 'قمرة الداعم الإنساني (حساب كفيل نشط)' : 'Active Supporter Cockpit'}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-amber-400" />
                <span>{isAr ? 'مصادق بالكامل' : 'Fully Verified'}</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1">
              {isAr
                ? `مرحباً بك: ${supporterProfile.name} | ${supporterProfile.titleRole}`
                : `Welcome: ${supporterProfile.name} | ${supporterProfile.titleRole}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          {onOpenConceptGuide && (
            <button
              type="button"
              onClick={onOpenConceptGuide}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold transition border border-amber-500/30 flex items-center gap-1.5 cursor-pointer min-h-[44px]"
            >
              <HelpCircle className="w-4 h-4 text-amber-400" />
              <span>{isAr ? 'دليل الصلاحيات' : 'Role Guide'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="px-4 py-2.5 rounded-xl bg-rose-950/50 hover:bg-rose-900/60 text-rose-300 border border-rose-500/40 text-xs font-bold transition flex items-center gap-2 cursor-pointer min-h-[44px]"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span>{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-amber-500/20 flex items-center justify-between text-[11px] text-slate-400 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
          <span>
            {isAr
              ? `عدد القنوات المكفولة: ${supporterProfile.sponsoredPublisherIds.length} قنوات إغاثية | الدولة: ${supporterProfile.country || 'فلسطين'} | التصنيف: ${supporterProfile.supporterCategory || 'شخصية عامة'}`
              : `Sponsored Channels: ${supporterProfile.sponsoredPublisherIds.length} | Country: ${supporterProfile.country || 'Palestine'}`}
          </span>
        </div>
        <span className="font-mono text-slate-500">
          [الأمر السيادي: قمرة الحساب المحمي بالكامل - NA-SOV-2026-0808-008]
        </span>
      </div>
    </div>
  );
};
