import React from 'react';
import {
  Award,
  LayoutDashboard,
  LogIn,
  Plus,
  ShieldCheck,
  Snowflake,
  TrendingUp,
  UserCheck,
} from 'lucide-react';
import { eventBus } from '../../services/eventBus';

export interface SupporterCockpitHeaderProps {
  isAr: boolean;
  supporterProfile: {
    id?: string;
    name?: string;
    role?: string;
    joinedAt?: string;
    isGuest?: boolean;
  };
  totalSupportedCount: number;
  activeCount: number;
  frozenCount: number;
  dalalCandidatesCount: number;
  raedaSuccessCount: number;
  onNavigateToDirectory: () => void;
  onNavigateToSponsorship: () => void;
  onFilterDalal: () => void;
  onFilterRaeda: () => void;
}

export const SupporterCockpitHeader: React.FC<SupporterCockpitHeaderProps> = React.memo(({
  isAr,
  supporterProfile,
  totalSupportedCount,
  activeCount,
  frozenCount,
  dalalCandidatesCount,
  raedaSuccessCount,
  onNavigateToDirectory,
  onNavigateToSponsorship,
  onFilterDalal,
  onFilterRaeda,
}) => {
  const isGuest = Boolean(supporterProfile?.isGuest);

  const handleNavigateToAuth = React.useCallback(() => {
    eventBus.publish('SECTOR_TAB_CHANGED', { to: 'contentSupporterRegister' });
  }, []);

  return (
    <div className="mb-6 bg-slate-900 border border-slate-800 rounded-3xl p-5 md:p-6 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500" />
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
            <LayoutDashboard className="w-7 h-7" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-base sm:text-lg font-black text-white">
                {supporterProfile.name || (isAr ? 'حساب الداعم الإنساني' : 'Humanitarian Supporter Account')}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {isAr ? 'لوحة تحكم القنوات المختارة' : 'Selected Channels Cockpit'}
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
              {isAr
                ? 'شاشة حسابك المباشرة لإدارة ومتابعة القنوات التي اخترت دعمها من شاشة المنصة الرئيسية، للوصول السريع إليها، وتجميد الدعم أو إضافة قنوات جديدة.'
                : 'Your supporter dashboard to manage and access the channels you selected from the main platform, freeze/unfreeze support, and add more channels.'}
            </p>
          </div>
        </div>

        {/* Action Buttons: Auth Bridge, Add Channel, Sponsorship Link */}
        <div className="flex items-center gap-2.5 shrink-0 flex-wrap sm:flex-nowrap">
          {/* Sovereign Auth Bridge Button */}
          <button
            type="button"
            onClick={handleNavigateToAuth}
            className={`w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-2xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
              isGuest
                ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40'
                : 'bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-200 border border-emerald-500/40'
            }`}
            title={
              isGuest
                ? (isAr ? 'فتح حساب داعم جديد أو تسجيل الدخول لحفظ قنواتك' : 'Register or login to save your channels')
                : (isAr ? 'إدارة حساب الداعم المسجل' : 'Manage registered supporter account')
            }
          >
            {isGuest ? (
              <>
                <LogIn className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{isAr ? 'تسجيل الدخول / فتح حساب' : 'Login / Register'}</span>
              </>
            ) : (
              <>
                <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{isAr ? 'حساب معتمد' : 'Verified Account'}</span>
              </>
            )}
          </button>

          {/* Add Channel */}
          <button
            type="button"
            onClick={onNavigateToDirectory}
            className="w-full sm:w-auto px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs sm:text-sm font-black transition-all shadow-lg shadow-emerald-950/40 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>{isAr ? 'إضافة قناة من المنصة' : 'Add Channel'}</span>
          </button>

          {/* Cross-Sector Sponsorship */}
          <button
            type="button"
            onClick={onNavigateToSponsorship}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-blue-300 hover:text-blue-200 border border-blue-500/30 hover:border-blue-500/50 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
            title={isAr ? 'الانتقال لقطاع المتبني والكفيل (للمشاهير والمؤسسات وميثاق الشرف)' : 'Switch to Sponsorship & Adoption Sector'}
          >
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
            <span>{isAr ? 'قطاع الكفالة' : 'Sponsorship'}</span>
          </button>
        </div>
      </div>

      {/* Compact Account Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mt-5 pt-5 border-t border-slate-800/80">
        <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 flex flex-col items-center sm:items-start">
          <span className="text-[11px] text-slate-400 font-bold mb-0.5">{isAr ? 'إجمالي قنوات حسابك' : 'Total Supported'}</span>
          <span className="text-xl sm:text-2xl font-black text-white">{totalSupportedCount}</span>
        </div>

        <div className="bg-slate-950/70 border border-emerald-500/20 rounded-2xl p-3 flex flex-col items-center sm:items-start">
          <span className="text-[11px] text-emerald-400 font-bold mb-0.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            {isAr ? 'دعم نشط حالياً' : 'Active Support'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-emerald-300">{activeCount}</span>
        </div>

        <div className="bg-slate-950/70 border border-blue-500/20 rounded-2xl p-3 flex flex-col items-center sm:items-start">
          <span className="text-[11px] text-blue-400 font-bold mb-0.5 flex items-center gap-1">
            <Snowflake className="w-3 h-3 text-blue-400" />
            {isAr ? 'مجمّد مؤقتاً' : 'Temporarily Frozen'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-blue-300">{frozenCount}</span>
        </div>

        <div
          onClick={onFilterDalal}
          className="bg-slate-950/70 border border-amber-500/20 hover:border-amber-500/50 rounded-2xl p-3 flex flex-col items-center sm:items-start cursor-pointer transition active:scale-95"
          title={isAr ? 'انقر لتصفية القنوات المرشحة لدلال' : 'Click to filter Dalal candidates'}
        >
          <span className="text-[11px] text-amber-400 font-bold mb-0.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-amber-400" />
            {isAr ? 'مرشحة لدلال' : 'Dalal Candidates'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-amber-300">{dalalCandidatesCount}</span>
        </div>

        <div
          onClick={onFilterRaeda}
          className="bg-slate-950/70 border border-indigo-500/20 hover:border-indigo-500/50 rounded-2xl p-3 flex flex-col items-center sm:items-start cursor-pointer transition active:scale-95 col-span-2 sm:col-span-1"
          title={isAr ? 'انقر لتصفية قنوات قصص النجاح في رائدة' : 'Click to filter Raeda success stories'}
        >
          <span className="text-[11px] text-indigo-400 font-bold mb-0.5 flex items-center gap-1">
            <Award className="w-3 h-3 text-indigo-400" />
            {isAr ? 'أرشيف رائدة' : 'Raeda Archive'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-indigo-300">{raedaSuccessCount}</span>
        </div>
      </div>
    </div>
  );
});

SupporterCockpitHeader.displayName = 'SupporterCockpitHeader';
