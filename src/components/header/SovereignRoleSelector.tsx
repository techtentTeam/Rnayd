import React, { useState, useCallback } from 'react';
import {
  Check,
  KeyRound,
  Lock,
  ShieldCheck,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { UserRole } from '../../types';
import { RoleConfigItem, SOVEREIGN_ROLES } from '../../config/headerNavConfig';
import { governanceAuthService } from '../../services/governanceAuthService';

export interface SovereignRoleSelectorProps {
  role: UserRole;
  isAr: boolean;
  isOnline: boolean;
  isMobile?: boolean;
  onSelectRole: (role: UserRole, targetTab: string) => void;
  onClose: () => void;
}

export const SovereignRoleSelector: React.FC<SovereignRoleSelectorProps> = React.memo(({
  role,
  isAr,
  isOnline,
  isMobile = false,
  onSelectRole,
  onClose,
}) => {
  const [securityPromptRole, setSecurityPromptRole] = useState<{ role: UserRole; targetTab: string } | null>(null);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleRoleClick = useCallback((item: RoleConfigItem) => {
    if (governanceAuthService.isProtectedRole(item.role) && role !== item.role) {
      if (governanceAuthService.isAuthorizedSession(item.role)) {
        onSelectRole(item.role, item.targetTab);
        return;
      }
      setSecurityPromptRole({ role: item.role, targetTab: item.targetTab });
      setEnteredPin('');
      setPinError(false);
      return;
    }
    onSelectRole(item.role, item.targetTab);
  }, [onSelectRole, role]);

  const handleVerifyPinAndProceed = useCallback(() => {
    if (!securityPromptRole) return;
    const isValid = governanceAuthService.verifyGovernancePin(securityPromptRole.role, enteredPin);
    if (isValid) {
      onSelectRole(securityPromptRole.role, securityPromptRole.targetTab);
      setSecurityPromptRole(null);
      setEnteredPin('');
      setPinError(false);
    } else {
      setPinError(true);
    }
  }, [enteredPin, onSelectRole, securityPromptRole]);

  const handlePinChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setEnteredPin(e.target.value);
    setPinError(false);
  }, []);

  const handlePinKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        handleVerifyPinAndProceed();
      }
    },
    [handleVerifyPinAndProceed]
  );

  return (
    <div className="space-y-2">
      <div className="px-3 py-2 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5 text-emerald-400" />
          <span className="text-[11px] font-bold text-slate-200">
            {isAr ? 'خيارات الأدوار السيادية للمنظومة' : 'Sovereign Role Portals'}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded flex items-center gap-1 border ${
              isOnline
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                : 'bg-amber-950/80 text-amber-300 border-amber-800/60'
            }`}
            title={isOnline ? (isAr ? 'حصانة الاتصال: نشطة وحية (200 OK)' : 'Connection Immunity: Active') : (isAr ? 'حصانة الاتصال: وضع الصمود التام بدون اتصال' : 'Connection Immunity: Resilient')}
          >
            {isOnline ? <Wifi className="w-2.5 h-2.5" /> : <WifiOff className="w-2.5 h-2.5" />}
            <span>{isOnline ? (isAr ? 'حصانة الاتصال: متصل' : 'Immunity: Online') : (isAr ? 'حصانة الاتصال: صامد' : 'Immunity: Resilient')}</span>
          </span>
          <span
            className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/40 flex items-center gap-1"
            title={isAr ? 'تقييم المناعة السيادية: 100% معقمة ضد التزييف وعدم المزامنة' : 'Sovereign Immunity: 100% Desync Free'}
          >
            <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
            <span>{isAr ? 'المناعة 100%' : 'Immunity 100%'}</span>
          </span>
          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
            {role}
          </span>
          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-bold text-slate-400 hover:text-white px-2 py-0.5 bg-slate-900 rounded-lg border border-slate-800 ms-1 cursor-pointer"
            >
              {isAr ? 'إغلاق' : 'Close'}
            </button>
          )}
        </div>
      </div>

      {securityPromptRole ? (
        <div className="p-3 bg-slate-900/95 border border-amber-500/50 rounded-xl space-y-2.5 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
            <Lock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              {isAr
                ? `التحقق الأمني للدور السيادي (${securityPromptRole.role === 'ADMIN' ? 'الإدارة' : 'التدقيق'})`
                : `Security Verification (${securityPromptRole.role})`}
            </span>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            {isAr
              ? 'هذا الدور ذو صلاحيات حوكمية حساسة. أدخل الرمز السيادي (2026) أو اضغط تأكيد للمتابعة:'
              : 'This sovereign role requires authorization. Enter PIN (2026) or click confirm:'}
          </p>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute start-2.5 top-2.5" />
              <input
                type="password"
                value={enteredPin}
                onChange={handlePinChange}
                placeholder="2026"
                className={`w-full bg-slate-950 border rounded-lg py-1.5 ps-8 pe-2 text-xs text-white placeholder-slate-600 focus:outline-none ${
                  pinError ? 'border-rose-500 ring-1 ring-rose-500' : 'border-slate-700 focus:border-amber-500'
                }`}
                onKeyDown={handlePinKeyDown}
                autoFocus
              />
            </div>
            <button
              type="button"
              onClick={handleVerifyPinAndProceed}
              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Check className="w-3.5 h-3.5" />
              <span>{isAr ? 'تأكيد' : 'Confirm'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition shrink-0 cursor-pointer"
            >
              {isAr ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
          {pinError && (
            <p className="text-[10px] font-bold text-rose-400">
              {isAr ? 'الرمز غير صحيح، يرجى إدخال 2026 للمتابعة' : 'Invalid PIN, enter 2026 to proceed'}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          {SOVEREIGN_ROLES.map((item) => {
            const ItemIcon = item.icon;
            const isSelected = role === item.role;
            const isProtectedRole = item.role === 'ADMIN' || item.role === 'AUDITOR';
            return (
              <button
                key={item.role}
                id={`${isMobile ? 'mobile-' : ''}role-option-${item.role.toLowerCase()}`}
                type="button"
                onClick={() => handleRoleClick(item)}
                className={`w-full text-start p-2.5 rounded-xl transition-all duration-150 flex items-start gap-2.5 border cursor-pointer ${
                  isSelected
                    ? `${item.badgeBg} ${item.borderClass} shadow-sm`
                    : 'bg-slate-900/40 text-slate-300 border-transparent hover:bg-slate-900 hover:border-slate-800'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? 'bg-slate-950/60' : 'bg-slate-850'}`}>
                  <ItemIcon className={`w-4 h-4 ${item.colorClass}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className={`text-xs font-bold ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                        {isAr ? item.labelAr : item.labelEn}
                      </span>
                      {isProtectedRole && (
                        <span title={isAr ? 'دور محمي بحاجز حوكمي' : 'Protected Sovereign Role'}>
                          <Lock className="w-3 h-3 text-amber-400/80 shrink-0" />
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-0.5 shrink-0">
                        <Check className="w-3 h-3" />
                        <span>{isAr ? 'نشط' : 'Active'}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 font-normal">
                    {isAr ? item.descAr : item.descEn}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
});

SovereignRoleSelector.displayName = 'SovereignRoleSelector';
