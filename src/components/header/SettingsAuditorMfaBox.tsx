import React, { useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, LogOut, ShieldCheck } from 'lucide-react';
import { AppSettingsLabels } from '../../lib/appSettingsLabels';

interface SettingsAuditorMfaBoxProps {
  labels: AppSettingsLabels;
  isGovernanceVerified: boolean;
  pin: string;
  onPinChange: (val: string) => void;
  mfaStep: 'PIN' | 'MFA';
  mfaCode: string;
  onMfaCodeChange: (val: string) => void;
  mfaDevPreview: string | null;
  authError: string | null;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onResetStep: () => void;
  onLogout: () => void;
}

/**
 * Pure Dumb UI Box for Auditor MFA Verification inside Settings Role Wing
 */
export const SettingsAuditorMfaBox: React.FC<SettingsAuditorMfaBoxProps> = React.memo(({
  labels,
  isGovernanceVerified,
  pin,
  onPinChange,
  mfaStep,
  mfaCode,
  onMfaCodeChange,
  mfaDevPreview,
  authError,
  isSubmitting,
  onSubmit,
  onResetStep,
  onLogout,
}) => {
  const [showPin, setShowPin] = useState(false);

  if (isGovernanceVerified) {
    return (
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onLogout}
          className="px-3 py-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{labels.auditorMfaLogoutBtn}</span>
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="p-3 rounded-xl bg-white dark:bg-slate-900/90 border border-teal-200 dark:border-teal-500/30 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-teal-800 dark:text-teal-300 flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
          <span>{labels.auditorMfaTitle}</span>
        </span>
        {mfaStep === 'MFA' && (
          <button
            type="button"
            onClick={onResetStep}
            className="text-[11px] text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white underline cursor-pointer"
          >
            {labels.auditorMfaResetBtn}
          </button>
        )}
      </div>

      {mfaStep === 'PIN' ? (
        <div className="relative">
          <input
            type={showPin ? 'text' : 'password'}
            autoComplete="current-password"
            value={pin}
            onChange={(e) => onPinChange(e.target.value)}
            placeholder={labels.auditorPinPlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 rounded-lg ps-3 pe-10 py-2 text-xs text-slate-900 dark:text-white font-mono focus:outline-none focus:border-teal-600 dark:focus:border-teal-400"
            required
          />
          <button
            type="button"
            onClick={() => setShowPin((p) => !p)}
            aria-label={showPin ? labels.auditorHidePinAria : labels.auditorShowPinAria}
            className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-500 hover:text-teal-700 dark:text-slate-400 dark:hover:text-teal-300 cursor-pointer"
          >
            {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="text-[11px] text-slate-700 dark:text-slate-300 font-medium flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-cyan-600 dark:text-cyan-400" />
            <span>{labels.auditorMfaCodeLabel}</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={mfaCode}
            onChange={(e) => onMfaCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-cyan-400 dark:border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-center tracking-[0.35em] text-slate-900 dark:text-white font-mono focus:outline-none focus:border-cyan-600 dark:focus:border-cyan-400"
            required
          />
          {import.meta.env.DEV && mfaDevPreview && (
            <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-500/30 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
              <span>{labels.auditorMfaDevPreviewLabel}</span>
              <strong className="tracking-widest">{mfaDevPreview}</strong>
            </div>
          )}
        </div>
      )}

      {authError && (
        <p role="alert" className="text-[11px] text-rose-700 dark:text-rose-300 font-bold">
          {authError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-2 px-3 rounded-lg bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
      >
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>
          {mfaStep === 'MFA' ? labels.auditorMfaSubmitCode : labels.auditorMfaSubmitPin}
        </span>
      </button>
    </form>
  );
});

SettingsAuditorMfaBox.displayName = 'SettingsAuditorMfaBox';
