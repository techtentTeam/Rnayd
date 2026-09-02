import React from 'react';
import { CheckCircle2, Crown, Lock, LogIn, User } from 'lucide-react';

import { SupporterProfileData } from './supporterMockData';
import { useSupporterRegistration } from '../../hooks/useSupporterRegistration';
import { SupporterActiveCockpit } from './auth/SupporterActiveCockpit';
import { SupporterLoginForm } from './auth/SupporterLoginForm';
import { SupporterRegisterForm } from './auth/SupporterRegisterForm';

/*
  =============================================================================
  [الأمر السيادي - مكون بوابة فتح ودخول حساب الداعم]
  SupporterRegistrationEntry Component (Refactored Modular Presentational Shell)
  
  يمثل هذا المكون بوابة المصادقة والحراسة المطلقة (Strict Auth Guard) المخصصة
  حصراً لمن يرغبون في فتح أو دخول حساب داعم/كفيل نشط على منصة نور الأماني.
  تم تفكيكه معمارياً وفق أعلى معايير الفصل النظيف (Dumb UI + Custom Hook).
  =============================================================================
*/

interface SupporterRegistrationEntryProps {
  isAr: boolean;
  isLoggedIn: boolean;
  supporterProfile: SupporterProfileData;
  onLoginSuccess: () => void;
  onLogout: () => void;
  onUpdateProfile?: (updated: Partial<SupporterProfileData>) => void;
  onOpenConceptGuide?: () => void;
}

export const SupporterRegistrationEntry: React.FC<SupporterRegistrationEntryProps> = ({
  isAr,
  isLoggedIn,
  supporterProfile,
  onLoginSuccess,
  onLogout,
  onUpdateProfile,
  onOpenConceptGuide,
}) => {
  const {
    authMode,
    switchAuthMode,
    formData,
    handleUpdateFormField,
    loginEmail,
    setLoginEmail,
    loginCode,
    setLoginCode,
    saveDraftStatus,
    validationError,
    isSubmitting,
    handleSaveDraftLater,
    handleRegisterSubmit,
    handleLoginSubmit,
  } = useSupporterRegistration({
    isAr,
    supporterProfile,
    onLoginSuccess,
    onUpdateProfile,
  });

  // SCENARIO A: USER IS ALREADY AUTHENTICATED / LOGGED IN
  if (isLoggedIn) {
    return (
      <SupporterActiveCockpit
        isAr={isAr}
        supporterProfile={supporterProfile}
        onLogout={onLogout}
        onOpenConceptGuide={onOpenConceptGuide}
      />
    );
  }

  // SCENARIO B: UNAUTHENTICATED USER (STRICT AUTH GATEWAY)
  return (
    <div
      className="bg-slate-900 border-2 border-amber-500/40 rounded-2xl md:rounded-3xl shadow-2xl overflow-hidden text-right transition-all"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 p-5 md:p-6 border-b border-amber-500/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 shrink-0">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg md:text-xl font-black text-white">
                  {isAr ? 'بوابة فتح ودخول حساب الداعم (كفيل)' : 'Supporter Account Gateway'}
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {isAr ? 'حساب كفيل مقفل' : 'Private Sponsor Account'}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                {isAr
                  ? 'هذه القمرة مخصصة حصرياً لمن يحملون حساب داعم/كفيل. يرجى تسجيل الدخول أو فتح حساب جديد لتفعيل صلاحيات الكفالة المعنوية وتوجيه القنوات.'
                  : 'Tailored strictly for Supporter Account holders. Please sign in or register to unlock sponsorship and guidance features.'}
              </p>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800 self-start md:self-auto shrink-0">
            <button
              type="button"
              onClick={() => switchAuthMode('REGISTER')}
              className={`px-3.5 py-2 rounded-lg text-xs font-black transition cursor-pointer min-h-[38px] flex items-center gap-1.5 ${
                authMode === 'REGISTER'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>{isAr ? 'فتح حساب داعم جديد' : 'Register New Account'}</span>
            </button>

            <button
              type="button"
              onClick={() => switchAuthMode('LOGIN')}
              className={`px-3.5 py-2 rounded-lg text-xs font-black transition cursor-pointer min-h-[38px] flex items-center gap-1.5 ${
                authMode === 'LOGIN'
                  ? 'bg-amber-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>{isAr ? 'تسجيل الدخول لحساب قائم' : 'Sign In Existing'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="p-5 md:p-7 space-y-6">
        {/* Validation or Draft Status Messages */}
        {validationError && (
          <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center gap-2 animate-shake">
            <Lock className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {saveDraftStatus && (
          <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveDraftStatus}</span>
          </div>
        )}

        {/* Form rendering based on active mode */}
        {authMode === 'REGISTER' ? (
          <SupporterRegisterForm
            isAr={isAr}
            formData={formData}
            isSubmitting={isSubmitting}
            onUpdateField={handleUpdateFormField}
            onSaveDraft={handleSaveDraftLater}
            onSubmit={handleRegisterSubmit}
          />
        ) : (
          <SupporterLoginForm
            isAr={isAr}
            loginEmail={loginEmail}
            loginCode={loginCode}
            isSubmitting={isSubmitting}
            onEmailChange={setLoginEmail}
            onCodeChange={setLoginCode}
            onSubmit={handleLoginSubmit}
          />
        )}
      </div>

      {/* Sovereign Footer Note */}
      <div className="p-3.5 bg-slate-950 border-t border-slate-800 text-[11px] text-slate-500 font-mono flex items-center justify-between">
        <span>[معيار الحراسة المطلقة - NA-AUTH-GUARD-001]</span>
        <span>{isAr ? 'منصة نور الأماني - قطاع الداعمين' : 'Noor Al-Amani Platform'}</span>
      </div>
    </div>
  );
};
