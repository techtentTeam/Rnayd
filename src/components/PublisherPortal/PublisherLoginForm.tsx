import React from 'react';
import { CheckCircle2, Crown, Info, Lock, LogIn, Mail } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';

interface PublisherLoginFormProps {
  isAr: boolean;
  lang?: Language;
  loginIdentifier: string;
  loginAccessCode: string;
  loginError: string | null;
  loginSuccessMsg: string | null;
  onLoginIdentifierChange: (val: string) => void;
  onLoginAccessCodeChange: (val: string) => void;
  onClose: () => void;
  onOwnerQuickLogin: (role?: 'OWNER' | 'VERIFIED_LEAD' | 'GAZA_PILOT') => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const PublisherLoginForm: React.FC<PublisherLoginFormProps> = ({
  isAr,
  lang = 'ar',
  loginIdentifier,
  loginAccessCode,
  loginError,
  loginSuccessMsg,
  onLoginIdentifierChange,
  onLoginAccessCodeChange,
  onClose,
  onOwnerQuickLogin,
  onSubmit,
}) => {
  const t = translations[lang] || translations.ar;

  return (
    <div className="bg-slate-900 border border-emerald-500/30 rounded-2xl p-6 space-y-4 shadow-2xl animate-fade-in">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <LogIn className="w-4 h-4 text-emerald-400" />
          <span>{t.publisherLoginTitle || (isAr ? 'تسجيل الدخول لحساب ناشر ميداني قائم' : 'Publisher Account Login')}</span>
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-slate-400 hover:text-white cursor-pointer"
        >
          ✕ {t.closeBtn || (isAr ? 'إغلاق' : 'Close')}
        </button>
      </div>

      {loginSuccessMsg && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500/40 text-emerald-200 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{loginSuccessMsg}</span>
        </div>
      )}

      {loginError && (
        <div className="p-3 bg-rose-950/80 border border-rose-500/40 text-rose-200 rounded-xl text-xs flex items-center gap-2">
          <Info className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{loginError}</span>
        </div>
      )}

      {/* Owner Dev Quick Bypass Box */}
      <div className="p-3 bg-gradient-to-r from-amber-950/80 via-slate-900 to-amber-950/80 border border-amber-500/40 rounded-xl space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="font-extrabold text-amber-300 flex items-center gap-1.5">
            <Crown className="w-4 h-4 text-amber-400" />
            {t.devBypassTitle || (isAr ? 'تجاوز سريع لمالك المشروع (غايات التطوير)' : 'Project Owner Dev Bypass')}
          </span>
          <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded font-mono">
            DEV MODE
          </span>
        </div>
        <p className="text-[11px] text-slate-300 leading-relaxed">
          {t.devBypassDesc || (isAr
            ? 'يمكنك التجاوز الفوري والدخول كمالك المنظومة بضغطة واحدة دون تعقيدات كلمة السر أو رموز التوثيق:'
            : 'Instantly bypass authentication and enter as System Owner for rapid testing:')}
        </p>
        <button
          type="button"
          onClick={() => onOwnerQuickLogin('OWNER')}
          className="w-full py-2 rounded-lg bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-black text-xs transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <Crown className="w-4 h-4 text-slate-950" />
          <span>{t.instantOwnerLoginBtn || (isAr ? 'دخول فوري كمالك المنظومة (Project Owner)' : 'Instant Owner Login')}</span>
        </button>
      </div>

      <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {t.loginIdentifierLabel || (isAr ? 'البريد الإلكتروني أو اسم القناة المسجلة' : 'Registered Email or Channel Name')} *
          </label>
          <div className="relative">
            <Mail className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-3 w-4 h-4 text-slate-400`} />
            <input
              type="text"
              required
              value={loginIdentifier}
              onChange={(e) => onLoginIdentifierChange(e.target.value)}
              placeholder={t.loginIdentifierPlaceholder || (isAr ? 'مثال: contact@gaza-relief.org أو اسم القناة' : 'e.g. contact@gaza-relief.org')}
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500`}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            {t.loginAccessCodeLabel || (isAr ? 'رمز التوثيق / السر التأكيدي (اختياري)' : 'Access Code / Verification Token (Optional)')}
          </label>
          <div className="relative">
            <Lock className={`absolute ${isAr ? 'right-3.5' : 'left-3.5'} top-3 w-4 h-4 text-slate-400`} />
            <input
              type="password"
              value={loginAccessCode}
              onChange={(e) => onLoginAccessCodeChange(e.target.value)}
              placeholder={t.loginAccessCodePlaceholder || '••••••••'}
              className={`w-full bg-slate-950 border border-slate-800 rounded-xl ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'} py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono`}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs transition shadow-md flex items-center gap-2 cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>{t.confirmLoginBtn || (isAr ? 'تأكيد تسجيل الدخول' : 'Confirm Login')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            {t.cancelBtn || (isAr ? 'إلغاء' : 'Cancel')}
          </button>
        </div>
      </form>
    </div>
  );
};
