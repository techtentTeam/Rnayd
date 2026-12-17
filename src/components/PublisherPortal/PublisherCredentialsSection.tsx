import React, { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { Language } from '../../types';
import { translations } from '../../lib/i18n';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';

interface PublisherCredentialsSectionProps {
  isAr: boolean;
  lang?: Language;
  isNewAccount: boolean;
  lockedEmail?: boolean;
  lockedPhone?: boolean;
  sessionContact?: { email?: string; phone?: string };
  phoneInput: string;
  emailInput: string;
  formData: PublisherFormData;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
}

export const PublisherCredentialsSection: React.FC<PublisherCredentialsSectionProps> = ({
  isAr,
  lang,
  isNewAccount,
  lockedEmail = false,
  lockedPhone = false,
  sessionContact,
  phoneInput,
  emailInput,
  formData,
  onUpdateField,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const pDict = getPublisherDictionary(effectiveLang, isAr);
  const [showPwd, setShowPwd] = useState(false);
  const displayedPhone = lockedPhone ? sessionContact?.phone || formData.phone : formData.phone;
  const displayedEmail = lockedEmail ? sessionContact?.email || formData.email : formData.email;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {phoneInput}
          </label>
          <input
            type="text"
            readOnly={lockedPhone}
            aria-readonly={lockedPhone ? 'true' : undefined}
            value={displayedPhone}
            onChange={(e) => {
              if (!lockedPhone) onUpdateField('phone', e.target.value);
            }}
            placeholder="+970 599 000 000"
            className={`w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none ${
              lockedPhone
                ? 'bg-[#F4EFE6] border-stone-200 text-slate-500 dark:bg-slate-900/70 dark:border-slate-800/70 dark:text-slate-400 cursor-not-allowed'
                : 'bg-[#FAF8F4] border-stone-200 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950 dark:border-slate-800 dark:text-white focus:border-emerald-500'
            }`}
            dir="ltr"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
            {emailInput} {isNewAccount ? '*' : ''}
          </label>
          <input
            type="email"
            required={isNewAccount}
            readOnly={lockedEmail}
            aria-readonly={lockedEmail ? 'true' : undefined}
            value={displayedEmail}
            onChange={(e) => {
              if (!lockedEmail) onUpdateField('email', e.target.value);
            }}
            placeholder="contact@gaza-relief.org"
            className={`w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none ${
              lockedEmail
                ? 'bg-[#F4EFE6] border-stone-200 text-slate-500 dark:bg-slate-900/70 dark:border-slate-800/70 dark:text-slate-400 cursor-not-allowed'
                : 'bg-[#FAF8F4] border-stone-200 text-slate-900 placeholder:text-slate-400 dark:bg-slate-950 dark:border-slate-800 dark:text-white focus:border-emerald-500'
            }`}
            dir="ltr"
          />
        </div>
      </div>

      {isNewAccount && (
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{pDict.accountPasswordLabel}</span>
          </label>
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              required
              autoComplete="new-password"
              value={formData.accountPassword || ''}
              onChange={(e) => onUpdateField('accountPassword', e.target.value)}
              placeholder="********"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl ps-3.5 pe-11 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-emerald-500 min-h-[42px]"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowPwd((p) => !p)}
              aria-label={showPwd ? t.csAuthHidePassword : t.csAuthShowPassword}
              className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[40px] min-w-[40px] flex items-center justify-center text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 cursor-pointer"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
