import React from 'react';
import { Crown, UserCheck, Wrench, X } from 'lucide-react';


interface PublisherOwnerDevModalProps {
  isAr: boolean;
  onClose: () => void;
  onSelectPersona: (role: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT') => void;
}

export const PublisherOwnerDevModal: React.FC<PublisherOwnerDevModalProps> = ({
  isAr,
  onClose,
  onSelectPersona,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 max-w-md w-full space-y-5 shadow-2xl text-slate-200 relative overflow-hidden">
        {/* Top Amber Accent Bar */}
        <div className="absolute top-0 right-0 left-0 h-1.5 bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-950 border border-amber-500/40 text-amber-400">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white flex items-center gap-2">
                <span>{isAr ? 'نافذة دخول مالك المشروع (تطوير)' : 'Project Owner Dev Bypass Portal'}</span>
                <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded font-mono">
                  DEV
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {isAr ? 'تسهيل الوصول الفوري لغايات الاختيارات والتطوير الميداني' : 'Instant bypass access for developer testing & evaluation'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/80 p-3 rounded-xl border border-slate-800">
          {isAr
            ? 'مرحباً بك يا مالك المنظومة! يمكنك اختيار الهوية المطلوبة للدخول المباشر واختبار اللوحة والوظائف دون تعقيدات تسجيل الدخول:'
            : 'Welcome Project Owner! Choose an instant dev persona below to test portal capabilities without login barriers:'}
        </p>

        {/* Persona Preset Buttons */}
        <div className="space-y-2.5">
          {/* Option 1: Full Owner Lead */}
          <button
            type="button"
            onClick={() => onSelectPersona('OWNER')}
            className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/90 to-slate-950 border border-amber-500/50 hover:border-amber-400 text-right transition cursor-pointer group flex items-start gap-3 shadow-lg"
          >
            <div className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold shrink-0 mt-0.5 group-hover:scale-105 transition">
              <Crown className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-amber-300">
                  {isAr ? 'مالك المنظومة (المشرف العام السيادي)' : 'System Owner (Lead Sovereign Admin)'}
                </h4>
                <span className="text-[10px] text-amber-400 font-mono font-bold">100% ACCESS</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">
                {isAr ? 'صلاحيات إشرافية كاملة مع كود توثيق أقصى واختبار شامل.' : 'Full supervisory permissions, maximum trust & audit capability.'}
              </p>
            </div>
          </button>

          {/* Option 2: Verified Golden Lead Channel */}
          <button
            type="button"
            onClick={() => onSelectPersona('VERIFIED_LEAD')}
            className="w-full p-3.5 rounded-2xl bg-slate-950 border border-emerald-500/40 hover:border-emerald-400 text-right transition cursor-pointer group flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-bold shrink-0 mt-0.5">
              <UserCheck className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-emerald-300">
                  {isAr ? 'ناشر رئيسي موثق (شبكة مراسلي غزة)' : 'Verified Lead Publisher (Gaza Reporters)'}
                </h4>
                <span className="text-[10px] text-emerald-400 font-mono">VERIFIED</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {isAr ? 'قناة إعلامية كبرى موثقة لاختبار تجربة الناشر القائم.' : 'Active verified channel to test established publisher flow.'}
              </p>
            </div>
          </button>

          {/* Option 3: Gaza Pilot Publisher (Pending) */}
          <button
            type="button"
            onClick={() => onSelectPersona('GAZA_PILOT')}
            className="w-full p-3.5 rounded-2xl bg-slate-950 border border-cyan-500/30 hover:border-cyan-400 text-right transition cursor-pointer group flex items-start gap-3"
          >
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/30 text-cyan-400 font-bold shrink-0 mt-0.5">
              <Wrench className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-cyan-300">
                  {isAr ? 'مبادرة مستجدة قيد التوثيق (صُنّاع الأمل - خان يونس)' : 'New Pilot Publisher (Hope Makers)'}
                </h4>
                <span className="text-[10px] text-amber-400 font-mono">PENDING</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {isAr ? 'ناشر جديد لاختبار مسارات الحوكمة ومحرك العدالة.' : 'New channel to evaluate pending verification flow & FairEngine.'}
              </p>
            </div>
          </button>
        </div>

        {/* Note about future removal */}
        <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 text-[10px] text-slate-400 font-mono text-center">
          {isAr
            ? 'ملاحظة حوكمة: هذا المكون للتسهيل والتطوير الميداني وسيتم إلغاؤه عند الجاهزية التامة.'
            : 'Governance Note: Dev bypass modal active for owner testing. Will be disabled before standalone deployment.'}
        </div>
      </div>
    </div>
  );
};
