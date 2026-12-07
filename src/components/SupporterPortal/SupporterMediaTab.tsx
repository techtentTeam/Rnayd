import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, FileCheck, Globe, Lock, Radio, ShieldCheck, Video } from 'lucide-react';
import { SupporterProfileData } from './supporterMockData';
import { Language, SupporterAction } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';
import { getBundle3bSupporter, getSupporterMediaSelectOptions } from '../../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a';

interface SupporterMediaTabProps {
  isAr: boolean;
  lang?: Language;
  supporterProfile: SupporterProfileData;
  setSupporterProfile: React.Dispatch<React.SetStateAction<SupporterProfileData>>;
  onSaveMediaProfile?: (draft: SupporterProfileData) => {
    success: boolean;
    profile?: SupporterProfileData;
  };
  fieldErrors?: Record<string, string>;
  formError?: string | null;
  onClearErrors?: () => void;
  onRecordAction?: (action: SupporterAction) => void;
  setVaultNoticeModal: (modal: any) => void;
}

export const SupporterMediaTab: React.FC<SupporterMediaTabProps> = ({
  isAr,
  lang,
  supporterProfile,
  setSupporterProfile,
  onSaveMediaProfile,
  fieldErrors = {},
  formError = null,
  onClearErrors,
  onRecordAction,
  setVaultNoticeModal,
}) => {
  const [draft, setDraft] = useState<SupporterProfileData>(supporterProfile);
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);
  const selectOptions = React.useMemo(
    () => getSupporterMediaSelectOptions(resolvedLang, s),
    [resolvedLang, s]
  );

  useEffect(() => {
    setDraft(supporterProfile);
  }, [supporterProfile]);

  const updateField = <K extends keyof SupporterProfileData>(
    key: K,
    value: SupporterProfileData[K]
  ) => {
    if (onClearErrors && (fieldErrors[key as string] || formError)) {
      onClearErrors();
    }
    setDraft((prev) => {
      const next = {
        ...prev,
        [key]: value,
        ...(key === 'introVideoUrl' ? { videoUrl: String(value || '') } : {}),
      };
      if (!onSaveMediaProfile) {
        setSupporterProfile(next);
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let savedProfile = draft;

    if (onSaveMediaProfile) {
      const result = onSaveMediaProfile(draft);
      if (!result.success) {
        return;
      }
      if (result.profile) {
        savedProfile = result.profile;
      }
    } else {
      setSupporterProfile(draft);
    }

    if (onRecordAction) {
      onRecordAction({
        id: `act-prof-${Date.now()}`,
        publisherId: savedProfile.id,
        publisherName: savedProfile.name,
        platform: (savedProfile.platform as any) || 'YouTube',
        timestamp: new Date().toISOString(),
      });
    }

    setVaultNoticeModal({
      title: s.mdNoticeTitle,
      message: formatI18nTemplate(s.mdNoticeMsgTpl, {
        name: savedProfile.name,
        channel: savedProfile.publicChannelName || s.mdUnnamedChannel,
        territory: savedProfile.targetTerritory,
      }),
      sealHash: `NA-SCHEMA-${Date.now().toString(36).toUpperCase()}`,
      type: 'archive',
    });
  };

  const fieldClass = (key: string, extra = '') =>
    `w-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 text-base md:text-xs rounded-xl px-3 py-2.5 border focus:border-amber-500 outline-none min-h-[44px] touch-manipulation ${
      fieldErrors[key] ? 'border-rose-500' : 'border-stone-300 dark:border-slate-800'
    } ${extra}`;

  const renderFieldError = (key: string, id: string) =>
    fieldErrors[key] ? (
      <p id={id} className="text-[11px] text-rose-600 dark:text-rose-400 font-bold mt-1">
        {fieldErrors[key]}
      </p>
    ) : null;

  return (
    <section className="bg-white dark:bg-slate-900/95 border border-stone-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 space-y-4 shadow-sm dark:shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-3.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 shrink-0 mt-0.5">
            <Video className="w-4 h-4 text-amber-700 dark:text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-700 dark:text-amber-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{s.mdEyebrow}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight mt-0.5">
              {s.mdTitle}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              {s.mdDesc}
            </p>
          </div>
        </div>
        <HelpTooltip id="cqm-sup-media-schema-btn" helpKey="supMediaSchema" lang={resolvedLang} accent="amber" />
      </div>

      {formError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-500/50 text-rose-700 dark:text-rose-200 text-xs font-bold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Column 1: Supporter Credentials & Auth */}
        <div className="space-y-3.5 bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-stone-200 dark:border-slate-800">
          <div className="flex items-center gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{s.mdCol1Title}</span>
          </div>

          <div>
            <label htmlFor="sup-media-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdNameLabel}
            </label>
            <input
              id="sup-media-name"
              type="text"
              value={draft.name}
              onChange={(e) => updateField('name', e.target.value)}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'sup-media-name-err' : undefined}
              className={fieldClass('name')}
              required
            />
            {renderFieldError('name', 'sup-media-name-err')}
          </div>

          <div>
            <label htmlFor="sup-media-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdEmailLabel}
            </label>
            <input
              id="sup-media-email"
              type="email"
              dir="ltr"
              value={draft.email || ''}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="sponsor@sovereign-humanitarian.org"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'sup-media-email-err' : undefined}
              className={fieldClass('email', 'font-mono')}
              required
            />
            {renderFieldError('email', 'sup-media-email-err')}
          </div>

          <div>
            <label htmlFor="sup-media-title" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdTitleRoleLabel}
            </label>
            <input
              id="sup-media-title"
              type="text"
              value={draft.titleRole}
              onChange={(e) => updateField('titleRole', e.target.value)}
              aria-invalid={Boolean(fieldErrors.titleRole)}
              aria-describedby={fieldErrors.titleRole ? 'sup-media-title-err' : undefined}
              className={fieldClass('titleRole')}
            />
            {renderFieldError('titleRole', 'sup-media-title-err')}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdVerifLabel}
            </label>
            <div className="bg-emerald-50 dark:bg-slate-900 px-3 py-2.5 rounded-xl border border-emerald-200 dark:border-slate-800 text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
              <span>{draft.verifiedTier || s.mdDefaultTier}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Column 2: Creator & Channel Meta */}
        <div className="space-y-3.5 bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-stone-200 dark:border-slate-800">
          <div className="flex items-center gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
            <Radio className="w-4 h-4 shrink-0" />
            <span>{s.mdCol2Title}</span>
          </div>

          <div>
            <label htmlFor="sup-media-channel" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdChannelLabel}
            </label>
            <input
              id="sup-media-channel"
              type="text"
              value={draft.publicChannelName || ''}
              onChange={(e) => updateField('publicChannelName', e.target.value)}
              placeholder={s.mdChannelPlaceholder}
              aria-invalid={Boolean(fieldErrors.publicChannelName)}
              aria-describedby={fieldErrors.publicChannelName ? 'sup-media-channel-err' : undefined}
              className={fieldClass('publicChannelName')}
            />
            {renderFieldError('publicChannelName', 'sup-media-channel-err')}
          </div>

          <div>
            <label htmlFor="sup-media-platform" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdPlatformLabel}
            </label>
            <select
              id="sup-media-platform"
              value={draft.platform || 'YouTube'}
              onChange={(e) => updateField('platform', e.target.value)}
              className={fieldClass('platform', 'cursor-pointer')}
            >
              {selectOptions.platforms.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sup-media-category" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdCategoryLabel}
            </label>
            <select
              id="sup-media-category"
              value={draft.contentCategory || 'محتوى إنساني وإغاثي'}
              onChange={(e) => updateField('contentCategory', e.target.value)}
              className={fieldClass('contentCategory', 'cursor-pointer')}
            >
              {selectOptions.contentCategories.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sup-media-video" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {s.mdVideoLabel}
            </label>
            <input
              id="sup-media-video"
              type="url"
              dir="ltr"
              value={draft.introVideoUrl || draft.videoUrl || ''}
              onChange={(e) => updateField('introVideoUrl', e.target.value)}
              placeholder="https://youtube.com/watch?v=..."
              aria-invalid={Boolean(fieldErrors.introVideoUrl)}
              aria-describedby={fieldErrors.introVideoUrl ? 'sup-media-video-err' : undefined}
              className={fieldClass('introVideoUrl', 'font-mono')}
            />
            {renderFieldError('introVideoUrl', 'sup-media-video-err')}
          </div>
        </div>

        {/* Column 3: Regional Scope & Statement */}
        <div className="space-y-3.5 bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-stone-200 dark:border-slate-800 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
              <Globe className="w-4 h-4 shrink-0" />
              <span>{s.mdCol3Title}</span>
            </div>

            <div>
              <label htmlFor="sup-media-region" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {s.mdRegionLabel}
              </label>
              <select
                id="sup-media-region"
                value={draft.mainRegion || 'الشرق الأوسط'}
                onChange={(e) => updateField('mainRegion', e.target.value)}
                className={fieldClass('mainRegion', 'cursor-pointer')}
              >
                {selectOptions.regions.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sup-media-territory" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {s.mdTerritoryLabel}
              </label>
              <select
                id="sup-media-territory"
                value={draft.targetTerritory || 'قطاع غزة والقدس الشريف'}
                onChange={(e) => updateField('targetTerritory', e.target.value)}
                className={fieldClass('targetTerritory', 'cursor-pointer')}
              >
                {selectOptions.territories.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="sup-media-statement" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                {s.mdStatementLabel}
              </label>
              <textarea
                id="sup-media-statement"
                rows={3}
                value={draft.statement}
                onChange={(e) => updateField('statement', e.target.value)}
                aria-invalid={Boolean(fieldErrors.statement)}
                aria-describedby={fieldErrors.statement ? 'sup-media-statement-err' : undefined}
                className={fieldClass('statement', 'p-3 min-h-[84px]')}
              />
              {renderFieldError('statement', 'sup-media-statement-err')}
            </div>
          </div>

          <div className="pt-3 border-t border-stone-200 dark:border-slate-800">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-white dark:text-slate-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-lg hover:shadow-amber-500/20 active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap touch-manipulation border border-amber-400 dark:border-amber-300/50"
            >
              <FileCheck className="w-4 h-4 shrink-0" />
              <span>{s.mdSaveBtn}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
