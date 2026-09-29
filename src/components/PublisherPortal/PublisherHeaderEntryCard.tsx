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

        {/* Action Buttons Group (إعادة ضبط التراتب الهرمي السيادي: إجراء أولي فتح حساب، إجراء ثانوي تسجيل دخول، إجراء فرعي متواضع للمطور) */}
        <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0 bg-slate-950/80 p-2.5 rounded-2xl border border-slate-800">
          {/* 1. Primary CTA: Register Button (الإجراء الأولي البارز: فتح حساب جديد - أبيض على زمردي) */}
          <button
            type="button"
            onClick={onOpenRegister}
            className="px-5 py-3 rounded-xl text-xs font-black bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border border-emerald-400/50 shadow-lg shadow-emerald-950/60 ring-1 ring-emerald-400/30 transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95"
            title={isAr ? 'فتح حساب ناشر ميداني جديد في المنظومة' : 'Register New Field Publisher'}
          >
            <UserPlus className="w-4 h-4 text-white shrink-0" />
            <span>{isAr ? 'فتح حساب جديد' : 'Register'}</span>
          </button>

          {/* 2. Secondary CTA: Login Button (الإجراء الثانوي: تسجيل الدخول لحساب قائم) */}
          <button
            type="button"
            onClick={onToggleLogin}
            className={`px-4 py-3 rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer touch-manipulation min-h-[44px] active:scale-95 ${
              authMode === 'LOGIN'
                ? 'bg-slate-800 text-emerald-300 border border-emerald-500/50 shadow-inner'
                : 'bg-slate-900 text-slate-200 border border-slate-700/80 hover:text-white hover:border-emerald-500/40 hover:bg-slate-850'
            }`}
            title={isAr ? 'تسجيل الدخول لحساب ناشر مسجل مسبقاً' : 'Login to existing account'}
          >
            <LogIn className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{isAr ? 'تسجيل الدخول' : 'Login'}</span>
          </button>

          {/* 3. Tertiary CTA: Dev Owner Login (إجراء فرعي متواضع مرحلي لغايات التطوير والاختبار) */}
          <button
            type="button"
            onClick={onOpenOwnerDevModal}
            className="px-3 py-2 rounded-xl text-[11px] font-medium bg-slate-950/90 hover:bg-slate-900 border border-slate-800/80 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation min-h-[38px] active:scale-95"
            title={isAr ? 'أداة اختبار وتطوير مرحلية ومؤقتة لمالك المشروع' : 'Temporary Dev Testing Tool'}
          >
            <Crown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span>{isAr ? 'دخول المطور (مؤقت)' : 'Dev Testing'}</span>
            <span className="text-[9px] bg-slate-900 text-slate-400 px-1 py-0.5 rounded font-mono border border-slate-800">
              DEV
            </span>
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
