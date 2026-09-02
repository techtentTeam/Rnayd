import React from 'react';
import { Crown, LogIn, ShieldCheck, UserPlus } from 'lucide-react';


interface PublisherHeaderEntryCardProps {
  isAr: boolean;
  authMode: 'OVERVIEW' | 'LOGIN' | 'REGISTER';
  onOpenOwnerDevModal: () => void;
  onToggleLogin: () => void;
  onOpenRegister: () => void;
}

export const PublisherHeaderEntryCard: React.FC<PublisherHeaderEntryCardProps> = ({
  isAr,
  authMode,
  onOpenOwnerDevModal,
  onToggleLogin,
  onOpenRegister,
}) => {
  return (
    <div
      id="publisher-portal-entry-card"
      className="bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-2xl p-6 shadow-2xl transition-all duration-300 relative overflow-hidden"
    >
      {/* Top Decorative Banner */}
      <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-500 opacity-80" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Header Section & Text Explanation */}
        <div className="space-y-2 max-w-3xl">
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide leading-snug">
            {isAr ? 'بوابة صُنّاع الأمل' : 'Hope Makers Portal'}
          </h2>
          <p className="text-xs sm:text-sm font-medium text-slate-300 leading-relaxed">
            {isAr
              ? 'مسار الدعم الإنساني لتمكين الأفراد والمبادرات والمجتمعات المتضررة.'
              : 'Humanitarian support path to empower individuals, initiatives, and affected communities.'}
          </p>
        </div>

        {/* Action Buttons Group (تسجيل الدخول، فتح حساب جديد، ودخول مالك المشروع للتطوير) */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0 bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800">
          {/* Dev Owner Login Button (دخول مالك المشروع للتطوير) */}
          <button
            type="button"
            onClick={onOpenOwnerDevModal}
            className="px-4 py-3 rounded-xl text-xs font-black bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 hover:border-cyan-400 transition shadow-[0_0_10px_rgba(34,211,238,0.3)] flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
            title={isAr ? 'فتح نافذة الدخول الفوري لمالك المشروع للتسهيل والتطوير' : 'Dev Owner Quick Login'}
          >
            <Crown className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
            <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">
              {isAr ? 'دخول مالك المشروع (تطوير)' : 'Owner Dev Login'}
            </span>
            <span className="text-[9px] bg-slate-950 text-cyan-400 px-1.5 py-0.5 rounded font-mono border border-cyan-500/50 shadow-[0_0_5px_rgba(34,211,238,0.3)]">
              DEV
            </span>
          </button>

          {/* Login Button (تسجيل الدخول لحساب قائم) */}
          <button
            type="button"
            onClick={onToggleLogin}
            className={`px-4 py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95 ${
              authMode === 'LOGIN'
                ? 'bg-slate-800 text-emerald-300 border border-emerald-500/50 shadow-inner'
                : 'bg-slate-900 text-slate-200 border border-slate-800 hover:text-emerald-300 hover:border-emerald-500/30'
            }`}
          >
            <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{isAr ? 'تسجيل الدخول' : 'Login'}</span>
          </button>

          {/* Register Button (فتح حساب ناشر جديد) */}
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-4 py-3 rounded-xl text-xs font-extrabold bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-yellow-400 transition shadow-lg flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
          >
            <UserPlus className="w-4 h-4 text-cyan-400 shrink-0 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
            <span>{isAr ? 'فتح حساب جديد' : 'Register'}</span>
          </button>
        </div>
      </div>

      {/* Specialized Guidance Banner: If a weak/vulnerable publisher applies (شرح ما يحدث في حال تقدم الناشر الضعيف) */}
      <div className="mt-5 pt-4 border-t border-slate-800/80 bg-slate-950/90 rounded-xl p-4 space-y-2 border border-emerald-500/20">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
          <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            {isAr
              ? 'دليل مظلة الحوكمة: ماذا لو كنت ناشراً مستجداً، ضعيف الوصول، أو قناة صغيرة تحتاج لتمكين ودعم؟'
              : 'Governance Directive: Support for New or Low-Visibility Field Channels'}
          </span>
        </div>
        <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
          {isAr ? (
            <>
              تلتزم منصة نور الأماني بالحياد الأخلاقي المطلق وحماية الأصوات الميدانية المستقلة. في حال تقدم <strong>ناشر ضعيف المتابعين</strong> أو <strong>قناة حديثة النشأة</strong> تعرضت للحجب أو ضعف التفاعل:
              <br />
              • <strong className="text-emerald-300">أسبقية محرك العدالة (FairEngine)</strong>: يمنح النظام القنوات الصغيرة والضعيفة أسبقية الظهور في خوارزميات التدوير لمنحها انتشاراً متكافئاً مع القنوات الكبرى.
              <br />
              • <strong className="text-amber-300">الربط التلقائي بالكفلاء</strong>: يتم ربط قناتك مباشرة بكفلاء معنويين وموجهين لتوفير الحماية والحصانة المعنوية وتوجيه الجمهور لقناتك.
              <br />
              • <strong className="text-cyan-300">مجانية التوثيق الكاملة</strong>: التوثيق والرعاية مجانيان بنسبة 100% ولا يُطلب من الناشر أي مبالغ مالية إطلاقاً.
            </>
          ) : (
            'The FairEngine algorithm automatically prioritizes vulnerable and low-visibility channels, giving them top indexing priority and direct linking to moral sponsors at zero cost.'
          )}
        </p>
      </div>
    </div>
  );
};
