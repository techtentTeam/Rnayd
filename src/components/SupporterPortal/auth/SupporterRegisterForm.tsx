import React from 'react';
import { Award, Crown, Eye, EyeOff, Globe, Lock, Mail, Save, ShieldCheck, User } from 'lucide-react';
import { Language } from '../../../types';
import { translations } from '../../../lib/i18n';
import { resolveUiLang } from '../../../lib/i18n/bundles/bundle3a';

import { SupporterRegistrationFormData } from '../../../hooks/useSupporterRegistration';
import { JasmineClassifiersGroup } from './JasmineClassifiersGroup';

interface SupporterRegisterFormProps {
  isAr: boolean;
  lang?: Language;
  formData: SupporterRegistrationFormData;
  showPassword?: boolean;
  isSubmitting: boolean;
  onUpdateField: <K extends keyof SupporterRegistrationFormData>(
    field: K,
    value: SupporterRegistrationFormData[K]
  ) => void;
  onToggleShowPassword?: () => void;
  onSaveDraft: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SupporterRegisterForm: React.FC<SupporterRegisterFormProps> = ({
  isAr,
  lang,
  formData,
  showPassword = false,
  isSubmitting,
  onUpdateField,
  onToggleShowPassword,
  onSaveDraft,
  onSubmit,
}) => {
  const effectiveLang: Language = resolveUiLang(lang, isAr);
  const t = translations[effectiveLang] || translations.en;
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* SECTION 1: BASIC ACCOUNT CREDENTIALS */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-amber-800 dark:text-amber-300 border-b border-stone-200 dark:border-slate-800 pb-2">
          {t.supRegSection1}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Field 1: Name / Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.supRegNameLabel}</span>
            </label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => onUpdateField('fullName', e.target.value)}
              placeholder={t.supRegNamePlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
            />
          </div>

          {/* Field 2: Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.supRegEmailLabel}</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => onUpdateField('email', e.target.value)}
              placeholder="supporter@sovereign.org"
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
              dir="ltr"
            />
          </div>

          {/* Field 2b: Password (min 8 chars) */}
          <div className="space-y-1.5 md:col-span-2">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.supRegPasswordLabel}</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) => onUpdateField('password', e.target.value)}
                placeholder="********"
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl ps-3.5 pe-11 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
                dir="ltr"
              />
              {onToggleShowPassword && (
                <button
                  type="button"
                  onClick={onToggleShowPassword}
                  aria-label={showPassword ? t.csAuthHidePassword : t.csAuthShowPassword}
                  className="absolute top-1/2 -translate-y-1/2 end-1 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>

          {/* Field 3: Title / Role */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.supRegTitleLabel}</span>
            </label>
            <input
              type="text"
              value={formData.titleRole}
              onChange={(e) => onUpdateField('titleRole', e.target.value)}
              placeholder={t.supRegTitlePlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
            />
          </div>

          {/* Field 4: Public Channel Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{t.supRegChannelLabel}</span>
            </label>
            <input
              type="text"
              value={formData.publicChannelName}
              onChange={(e) => onUpdateField('publicChannelName', e.target.value)}
              placeholder={t.supRegChannelPlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 transition min-h-[44px]"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: FOUR ESSENTIAL CLASSIFIERS (Jasmine Classifiers) */}
      <JasmineClassifiersGroup
        isAr={isAr}
        lang={effectiveLang}
        country={formData.country}
        supporterCategory={formData.supporterCategory}
        contentCategory={formData.contentCategory}
        platform={formData.platform}
        onCountryChange={(val) => onUpdateField('country', val)}
        onSupporterCategoryChange={(val) => onUpdateField('supporterCategory', val)}
        onContentCategoryChange={(val) => onUpdateField('contentCategory', val)}
        onPlatformChange={(val) => onUpdateField('platform', val)}
      />

      {/* SECTION 3: MANDATES & AGREEMENTS CHECKBOXES */}
      <div className="p-4 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 space-y-3">
        <h4 className="text-xs font-black text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{t.supRegSection3}</span>
        </h4>

        {/* Checkbox 1: 2 channels commitment */}
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={formData.agreedToTwoChannelsSponsorship}
            onChange={(e) => onUpdateField('agreedToTwoChannelsSponsorship', e.target.checked)}
            className="mt-0.5 accent-amber-500 w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-xs text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-700 dark:text-amber-400">{t.supRegReq1Bold} </strong>
            {t.supRegReq1Desc}
          </span>
        </label>

        {/* Checkbox 2: Non-monetary charter */}
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={formData.agreedToNonMonetaryCharter}
            onChange={(e) => onUpdateField('agreedToNonMonetaryCharter', e.target.checked)}
            className="mt-0.5 accent-amber-500 w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-xs text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-700 dark:text-amber-400">{t.supRegReq2Bold} </strong>
            {t.supRegReq2Desc}
          </span>
        </label>

        {/* Checkbox 3: Ghost Mode option */}
        <label className="flex items-start gap-3 cursor-pointer group pt-1">
          <input
            type="checkbox"
            checked={formData.isGhostMode}
            onChange={(e) => onUpdateField('isGhostMode', e.target.checked)}
            className="mt-0.5 accent-amber-500 w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-xs text-slate-700 dark:text-slate-300 group-hover:text-slate-950 dark:group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-700 dark:text-amber-400">{t.supRegGhostBold} </strong>
            {t.supRegGhostDesc}
          </span>
        </label>
      </div>

      {/* Action Buttons: Save Draft vs Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onSaveDraft}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
        >
          <Save className="w-4 h-4 text-slate-950" />
          <span>{t.supRegSaveDraftBtn}</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] border border-[#7030A0] dark:border-[#8A44BE] font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-lg dark:shadow-[0_0_12px_rgba(112,48,160,0.4)] min-h-[44px]"
        >
          <Crown className="w-4 h-4 text-amber-200 animate-pulse" />
          <span className="text-white">
            {isSubmitting ? t.supRegSubmittingBtn : t.supRegSubmitBtn}
          </span>
        </button>
      </div>
    </form>
  );
};
