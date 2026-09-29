import React from 'react';
import { Crown, ArrowRight, ArrowLeft, ShieldCheck, Award } from 'lucide-react';

interface CovenantHeaderProps {
  isAr: boolean;
  onBackToSupporterPortal?: () => void;
  onBackToHome?: () => void;
}

export const CovenantHeader: React.FC<CovenantHeaderProps> = ({
  isAr,
  onBackToSupporterPortal,
  onBackToHome,
}) => {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 border-2 border-blue-500/40 p-5 sm:p-7 shadow-2xl shadow-blue-950/50">
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-700 to-slate-950 border-2 border-blue-400/50 flex items-center justify-center text-amber-300 shadow-xl shadow-blue-900/60 shrink-0">
            <Crown className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-400/40">
                [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                {isAr ? 'قطاع المتبني والكفيل • منصة سيادية مستقلة' : 'Adoption & Sponsorship Sector • Autonomous Gate'}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-wide">
              {isAr ? 'ميثاق الشرف والسيادة لقطاع المتبني والكفيل' : 'Sovereign Celebrity & Sponsor Covenant'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isAr
                ? 'بوابة الكفالة والتبني المؤسسي للمؤثرين والمشاهير الراغبين في تبني قنوات المحتوى الإنساني الميداني، والتوجيه الفني دون المساس بسيادتها أو جمع أموال نقدية.'
                : 'The institutional adoption and sponsorship covenant for influencers and public figures championing field humanitarian content creators.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto shrink-0">
          {onBackToSupporterPortal && (
            <button
              type="button"
              onClick={onBackToSupporterPortal}
              className="flex-1 md:flex-initial px-3.5 py-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
            >
              {isAr ? <ArrowRight className="w-4 h-4" /> : <ArrowLeft className="w-4 h-4" />}
              <span>{isAr ? 'العودة لقطاع الكفيل' : 'Back to Sector'}</span>
            </button>
          )}
          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              className="px-3.5 py-2.5 rounded-xl bg-blue-950/60 hover:bg-blue-900/60 text-blue-300 border border-blue-500/40 text-xs font-bold transition flex items-center justify-center cursor-pointer active:scale-95"
              title={isAr ? 'الرئيسية' : 'Home'}
            >
              <span>{isAr ? 'الرئيسية' : 'Home'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-blue-500/20 grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="flex items-start gap-2 bg-blue-950/40 border border-blue-500/30 rounded-xl p-3">
          <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-blue-300 block font-bold">
              {isAr ? 'استقلال قطاع المتبني والكفيل (Sponsorship Sector)' : 'Sponsorship Sector Independence'}
            </strong>
            <span className="text-slate-300 text-[11px]">
              {isAr
                ? 'مخصص للتبني الرسمي، إرسال التوجيهات الميدانية الأحادية، وإصدار شهادات الكفالة السيادية المحمية.'
                : 'Dedicated to official adoption, one-way field guidance, and sovereign certificates.'}
            </span>
          </div>
        </div>

        <div className="flex items-start gap-2 bg-slate-950/60 border border-slate-800 rounded-xl p-3">
          <Award className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <strong className="text-emerald-400 block font-bold">
              {isAr ? 'بوابة الداعم الإنساني الفردي (Supporter Gate)' : 'Individual Supporter Gate'}
            </strong>
            <span className="text-slate-400 text-[11px]">
              {isAr
                ? 'جناح مستقل منفصل تماماً مخصص للمشاهدة اليومية السريعة والتبرع بالوقت في المنصات الأصلية دون التزامات تبني.'
                : 'Completely separated gate for individual time donation and direct viewing without sponsorship pledges.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
