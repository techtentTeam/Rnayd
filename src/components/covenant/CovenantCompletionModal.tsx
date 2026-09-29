import React from 'react';
import { Crown } from 'lucide-react';

interface CovenantCompletionModalProps {
  isAr: boolean;
  signatureHash: string;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  onClose: () => void;
  onEnterSector?: () => void;
}

export const CovenantCompletionModal: React.FC<CovenantCompletionModalProps> = ({
  isAr,
  signatureHash,
  sponsorType,
  onClose,
  onEnterSector,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border-2 border-blue-500 rounded-3xl p-6 sm:p-8 max-w-lg w-full text-center space-y-5 shadow-2xl shadow-blue-950/80 animate-in zoom-in-95 duration-200">
        <div className="w-16 h-16 rounded-full bg-blue-500/20 border-2 border-blue-400 text-amber-400 mx-auto flex items-center justify-center shadow-lg">
          <Crown className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <span className="text-[11px] font-bold text-blue-300 uppercase tracking-widest">
            {isAr ? 'توثيق سيادي معتمد' : 'Verified Sovereign Covenant'}
          </span>
          <h3 className="text-xl font-black text-white">
            {isAr ? 'تم اعتماد ميثاق الكفيل وتوثيقه بنجاح' : 'Covenant Successfully Sealed & Verified'}
          </h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr
              ? 'أهلاً بك في قطاع المتبني والكفيل. أصبحت صلاحياتك جاهزة لإدارة الكفالات، إرسال التوجيهات الميدانية، واستعراض الخزانة السيادية.'
              : 'Welcome to the Adoption & Sponsorship Sector. Your credentials are now active to guide channels and inspect sovereign records.'}
          </p>
        </div>

        <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 text-xs font-mono text-slate-400 space-y-1 text-right">
          <div className="flex justify-between">
            <span className="text-slate-500">{isAr ? 'الرقم المرجعي:' : 'Hash:'}</span>
            <span className="text-blue-400 font-bold">{signatureHash}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">{isAr ? 'نمط الكفالة:' : 'Mode:'}</span>
            <span className="text-amber-400">
              {sponsorType === 'PHANTOM_SOVEREIGN'
                ? isAr
                  ? 'تخفي سيادي'
                  : 'Phantom'
                : isAr
                ? 'مؤثر علني'
                : 'Public'}
            </span>
          </div>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (onEnterSector) onEnterSector();
            }}
            className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl text-xs transition shadow-lg cursor-pointer"
          >
            {isAr ? 'الدخول فوراً إلى قطاع المتبني والكفيل' : 'Enter Sponsorship Sector'}
          </button>
        </div>
      </div>
    </div>
  );
};
