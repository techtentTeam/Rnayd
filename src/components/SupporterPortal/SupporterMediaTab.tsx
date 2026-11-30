import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle2, FileCheck, Globe, Lock, Radio, ShieldCheck, Video } from 'lucide-react';
import { SupporterProfileData } from './supporterMockData';
import { SupporterAction } from '../../types';
import { HelpTooltip } from '../common/HelpTooltip';

interface SupporterMediaTabProps {
  isAr: boolean;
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
      title: isAr ? 'تم تحديث وتوثيق كافة البيانات بنجاح' : 'Sovereign Credentials Updated',
      message: isAr
        ? `تم حفظ وتوثيق كافة حقول الملف الشخصي لـ (${savedProfile.name})، والقناة (${savedProfile.publicChannelName || 'غير مسبوقة'})، والنطاق الميداني (${savedProfile.targetTerritory}) بنجاح.`
        : `Updated and persisted all supporter/creator credentials for ${savedProfile.name} successfully.`,
      sealHash: `NA-SCHEMA-${Date.now().toString(36).toUpperCase()}`,
      type: 'archive',
    });
  };

  const fieldClass = (key: string, extra = '') =>
    `w-full bg-slate-900 text-white text-base md:text-xs rounded-xl px-3 py-2.5 border focus:border-amber-500 outline-none min-h-[44px] touch-manipulation ${
      fieldErrors[key] ? 'border-rose-500' : 'border-slate-800'
    } ${extra}`;

  const renderFieldError = (key: string, id: string) =>
    fieldErrors[key] ? (
      <p id={id} className="text-[11px] text-rose-400 font-bold mt-1">
        {fieldErrors[key]}
      </p>
    ) : null;

  return (
    <section className="bg-slate-900/95 border border-slate-800 rounded-xl sm:rounded-2xl p-3.5 sm:p-4 lg:p-5 space-y-4 shadow-xl">
      <div className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3.5">
        <div className="flex items-start gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 mt-0.5">
            <Video className="w-4 h-4 text-amber-400" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr
                  ? 'بيانات هويّة المنتسب وتوصيف صانع المحتوى [أمر سيادي 062]'
                  : 'Supporter Credentials & Creator Meta [Order 062]'}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white leading-tight mt-0.5">
              {isAr
                ? 'إدارة بيانات الإشهار والتوثيق لصنّاع المحتوى والداعمين'
                : 'Sponsor & Creator Onboarding Data Schema'}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5">
              {isAr
                ? 'حدّث حقول الهوية الشخصية، بيانات المنبر الإعلامي، والنطاق الجغرافي المستهدف بالكفالة.'
                : 'Maintain official identity fields, channel metadata, and target humanitarian territory.'}
            </p>
          </div>
        </div>
        <HelpTooltip id="cqm-sup-media-schema-btn" helpKey="supMediaSchema" accent="amber" />
      </div>

      {formError && (
        <div
          role="alert"
          className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center gap-2"
        >
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        {/* Column 1: Supporter Credentials & Auth */}
        <div className="space-y-3.5 bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-amber-400 font-bold text-xs">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{isAr ? '1. الهوية والاعتماد الشخصي' : '1. Personal Credentials'}</span>
          </div>

          <div>
            <label htmlFor="sup-media-name" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'الاسم الكامل / الكيان المؤسسي:' : 'Full Name / Entity Name:'}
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
            <label htmlFor="sup-media-email" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'البريد الإلكتروني الرسمي:' : 'Official Email Address:'}
            </label>
            <input
              id="sup-media-email"
              type="email"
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
            <label htmlFor="sup-media-title" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'الصفة / المسمى الاعتباري:' : 'Title / Identity Role:'}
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
            <label className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'حالة التوثيق الرقمي:' : 'Verification Status:'}
            </label>
            <div className="bg-slate-900 px-3 py-2.5 rounded-xl border border-slate-800 text-xs font-bold text-emerald-400 flex items-center justify-between">
              <span>
                {draft.verifiedTier || (isAr ? 'كفيل معتمد - المستوى الماسي' : 'Platinum Verified Sponsor')}
              </span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
        </div>

        {/* Column 2: Creator & Channel Meta */}
        <div className="space-y-3.5 bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-slate-800">
          <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-amber-400 font-bold text-xs">
            <Radio className="w-4 h-4 shrink-0" />
            <span>{isAr ? '2. بيانات صانع المحتوى والقناة' : '2. Creator & Channel Meta'}</span>
          </div>

          <div>
            <label htmlFor="sup-media-channel" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'اسم القناة / المنبر الرسمي:' : 'Public Channel Name:'}
            </label>
            <input
              id="sup-media-channel"
              type="text"
              value={draft.publicChannelName || ''}
              onChange={(e) => updateField('publicChannelName', e.target.value)}
              placeholder={isAr ? 'مثال: منبر الكفالة الميدانية' : 'e.g. Field Voice'}
              aria-invalid={Boolean(fieldErrors.publicChannelName)}
              aria-describedby={fieldErrors.publicChannelName ? 'sup-media-channel-err' : undefined}
              className={fieldClass('publicChannelName')}
            />
            {renderFieldError('publicChannelName', 'sup-media-channel-err')}
          </div>

          <div>
            <label htmlFor="sup-media-platform" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'المنصة التشغيلية الأساسية:' : 'Primary Platform:'}
            </label>
            <select
              id="sup-media-platform"
              value={draft.platform || 'YouTube'}
              onChange={(e) => updateField('platform', e.target.value)}
              className={fieldClass('platform', 'cursor-pointer')}
            >
              <option value="YouTube">YouTube (يوتيوب)</option>
              <option value="TikTok">TikTok (تيك توك)</option>
              <option value="X">𝕏 X / Twitter (إكس)</option>
              <option value="Telegram">Telegram (تلغرام)</option>
              <option value="Instagram">Instagram (إنستغرام)</option>
              <option value="Facebook">Facebook (فيسبوك)</option>
            </select>
          </div>

          <div>
            <label htmlFor="sup-media-category" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'تصنيف المحتوى السائد:' : 'Content Category:'}
            </label>
            <select
              id="sup-media-category"
              value={draft.contentCategory || 'محتوى إنساني وإغاثي'}
              onChange={(e) => updateField('contentCategory', e.target.value)}
              className={fieldClass('contentCategory', 'cursor-pointer')}
            >
              <option value="محتوى إنساني وإغاثي">
                {isAr ? '❤️ محتوى إنساني وإغاثي' : 'Humanitarian & Relief'}
              </option>
              <option value="صحفي ميداني">
                {isAr ? '🎥 صحفي ميداني وثائقي' : 'Field Reporting'}
              </option>
              <option value="تفاعلي وتوعوي">
                {isAr ? '📢 تفاعلي وتوعوي' : 'Interactive & Educational'}
              </option>
              <option value="ثقافي ومجتمعي">
                {isAr ? '🌱 ثقافي ومجتمعي' : 'Cultural & Community'}
              </option>
            </select>
          </div>

          <div>
            <label htmlFor="sup-media-video" className="block text-xs font-bold text-slate-300 mb-1">
              {isAr ? 'رابط المقطع التعريفي المعتمد (Intro Video URL):' : 'Intro Video URL:'}
            </label>
            <input
              id="sup-media-video"
              type="url"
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
        <div className="space-y-3.5 bg-slate-950/80 p-3.5 sm:p-4 rounded-xl border border-slate-800 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 border-b border-slate-800/80 pb-2 text-amber-400 font-bold text-xs">
              <Globe className="w-4 h-4 shrink-0" />
              <span>
                {isAr ? '3. الانتماء الإقليمي والنطاق المستهدف' : '3. Regional & Territory Affiliation'}
              </span>
            </div>

            <div>
              <label htmlFor="sup-media-region" className="block text-xs font-bold text-slate-300 mb-1">
                {isAr ? 'الإقليم الجغرافي الرئيسي:' : 'Main Geographic Region:'}
              </label>
              <select
                id="sup-media-region"
                value={draft.mainRegion || 'الشرق الأوسط'}
                onChange={(e) => updateField('mainRegion', e.target.value)}
                className={fieldClass('mainRegion', 'cursor-pointer')}
              >
                <option value="الشرق الأوسط">{isAr ? '🌍 الشرق الأوسط' : 'Middle East'}</option>
                <option value="شمال إفريقيا">{isAr ? '🌍 شمال إفريقيا' : 'North Africa'}</option>
                <option value="جنوب شرق آسيا">{isAr ? '🌏 جنوب شرق آسيا' : 'South East Asia'}</option>
                <option value="أوروبا">{isAr ? '🌍 أوروبا' : 'Europe'}</option>
                <option value="أمريكا الشمالية">{isAr ? '🌎 أمريكا الشمالية' : 'North America'}</option>
                <option value="إقليم مفتوح">{isAr ? '🌐 إقليم إنساني مفتوح' : 'Global Open'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="sup-media-territory" className="block text-xs font-bold text-slate-300 mb-1">
                {isAr ? 'النطاق الجغرافي المستهدف بالكفالة:' : 'Target Territory Scope:'}
              </label>
              <select
                id="sup-media-territory"
                value={draft.targetTerritory || 'قطاع غزة والقدس الشريف'}
                onChange={(e) => updateField('targetTerritory', e.target.value)}
                className={fieldClass('targetTerritory', 'cursor-pointer')}
              >
                <option value="قطاع غزة والقدس الشريف">
                  {isAr ? '🇵🇸 قطاع غزة والقدس الشريف' : 'Gaza Strip & Al-Quds'}
                </option>
                <option value="الضفة الغربية">{isAr ? '🇵🇸 الضفة الغربية' : 'West Bank'}</option>
                <option value="السودان">{isAr ? '🇸🇩 السودان' : 'Sudan'}</option>
                <option value="اليمن">{isAr ? '🇾🇪 اليمن' : 'Yemen'}</option>
                <option value="نطاق ميداني مفتوح">
                  {isAr ? '🏳️ نطاق إنساني ميداني مفتوح' : 'Open Field Territory'}
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="sup-media-statement" className="block text-xs font-bold text-slate-300 mb-1">
                {isAr ? 'بيان الكفالة والإشهار الإنساني:' : 'Humanitarian Statement:'}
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

          <div className="pt-3 border-t border-slate-800">
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-extrabold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-lg hover:shadow-amber-500/20 active:scale-95 transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px] whitespace-nowrap touch-manipulation border border-amber-300/50"
            >
              <FileCheck className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'حفظ وتوثيق البيانات السيادية' : 'Save Sovereign Credentials'}</span>
            </button>
          </div>
        </div>
      </form>
    </section>
  );
};
