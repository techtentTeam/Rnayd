import React from 'react';
import { Lock, LogIn, Mail } from 'lucide-react';


interface SupporterLoginFormProps {
  isAr: boolean;
  loginEmail: string;
  loginCode: string;
  isSubmitting: boolean;
  onEmailChange: (val: string) => void;
  onCodeChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SupporterLoginForm: React.FC<SupporterLoginFormProps> = ({
  isAr,
  loginEmail,
  loginCode,
  isSubmitting,
  onEmailChange,
  onCodeChange,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-lg mx-auto py-2">
      <div className="text-center space-y-1 mb-4">
        <h4 className="text-sm font-black text-amber-300">
          {isAr ? 'تسجيل الدخول إلى قمرة الداعم والكفيل' : 'Sign In to Supporter Cockpit'}
        </h4>
        <p className="text-xs text-slate-400">
          {isAr ? 'أدخل البريد الإلكتروني المعتمد للدخول المباشر' : 'Enter your registered email for direct access'}
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
          <Mail className="w-3.5 h-3.5 text-amber-400" />
          <span>{isAr ? 'البريد الإلكتروني المسجل' : 'Registered Email Address'}</span>
        </label>
        <input
          type="email"
          required
          value={loginEmail}
          onChange={(e) => onEmailChange(e.target.value)}
          placeholder="supporter@sovereign.org"
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-amber-400" />
          <span>{isAr ? 'رمز التوثيق السيادي (اختياري)' : 'Sovereign Passcode (Optional)'}</span>
        </label>
        <input
          type="password"
          value={loginCode}
          onChange={(e) => onCodeChange(e.target.value)}
          placeholder="••••••••"
          className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg min-h-[44px] mt-4"
      >
        <LogIn className="w-4 h-4" />
        <span>
          {isSubmitting
            ? isAr
              ? 'جاري التحقق...'
              : 'Verifying Credentials...'
            : isAr
            ? 'دخول قمرة الداعم الأن'
            : 'Enter Supporter Cockpit Now'}
        </span>
      </button>
    </form>
  );
};
