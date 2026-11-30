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
          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/50 border border-slate-700 hover:border-rose-500/40 text-slate-300 hover:text-rose-200 text-[11px] font-bold flex items-center gap-1.5 transition cursor-pointer"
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
      className="p-3 rounded-xl bg-slate-900/90 border border-teal-500/30 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold text-teal-300 flex items-center gap-1.5">
          <KeyRound className="w-3.5 h-3.5 text-teal-400" />
          <span>{labels.auditorMfaTitle}</span>
        </span>
        {mfaStep === 'MFA' && (
          <button
            type="button"
            onClick={onResetStep}
            className="text-[11px] text-slate-400 hover:text-white underline cursor-pointer"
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
            className="w-full bg-slate-950 border border-slate-700 rounded-lg ps-3 pe-10 py-2 text-xs text-white font-mono focus:outline-none focus:border-teal-400"
            required
          />
          <button
            type="button"
            onClick={() => setShowPin((p) => !p)}
            aria-label={showPin ? labels.auditorHidePinAria : labels.auditorShowPinAria}
            className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[36px] min-w-[36px] flex items-center justify-center text-slate-400 hover:text-teal-300 cursor-pointer"
          >
            {showPin ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          <label className="text-[11px] text-slate-300 font-medium flex items-center gap-1.5">
            <Lock className="w-3 h-3 text-cyan-400" />
            <span>{labels.auditorMfaCodeLabel}</span>
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={mfaCode}
            onChange={(e) => onMfaCodeChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            className="w-full bg-slate-950 border border-cyan-500/50 rounded-lg px-3 py-2 text-sm text-center tracking-[0.35em] text-white font-mono focus:outline-none focus:border-cyan-400"
            required
          />
          {import.meta.env.DEV && mfaDevPreview && (
            <div className="text-[11px] font-mono text-amber-300 bg-amber-950/40 border border-amber-500/30 rounded-lg px-2.5 py-1.5 flex items-center justify-between">
              <span>{labels.auditorMfaDevPreviewLabel}</span>
              <strong className="tracking-widest">{mfaDevPreview}</strong>
            </div>
          )}
        </div>
      )}

      {authError && (
        <p role="alert" className="text-[11px] text-rose-300 font-bold">
          {authError}
        </p>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full py-2 px-3 rounded-lg bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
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
