import React from 'react';
import {
  User,
  Mail,
  Award,
  Globe,
  ShieldCheck,
  Save,
  Crown,
} from 'lucide-react';
import { SupporterRegistrationFormData } from '../../../hooks/useSupporterRegistration';
import { JasmineClassifiersGroup } from './JasmineClassifiersGroup';

interface SupporterRegisterFormProps {
  isAr: boolean;
  formData: SupporterRegistrationFormData;
  isSubmitting: boolean;
  onUpdateField: <K extends keyof SupporterRegistrationFormData>(
    field: K,
    value: SupporterRegistrationFormData[K]
  ) => void;
  onSaveDraft: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SupporterRegisterForm: React.FC<SupporterRegisterFormProps> = ({
  isAr,
  formData,
  isSubmitting,
  onUpdateField,
  onSaveDraft,
  onSubmit,
}) => {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* SECTION 1: BASIC ACCOUNT CREDENTIALS */}
      <div className="space-y-3">
        <h4 className="text-xs font-black text-amber-300 border-b border-slate-800 pb-2">
          {isAr ? '1. البيانات الأساسية للداعم:' : '1. Basic Supporter Info:'}
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Field 1: Name / Title */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? 'الاسم الكامل أو الصفة الإنسانية (مطلوب)' : 'Full Name or Humanitarian Title *'}</span>
            </label>
            <input
              type="text"
              required
              value={formData.fullName}
              onChange={(e) => onUpdateField('fullName', e.target.value)}
              placeholder={isAr ? 'مثال: د. سلمان الكواري - كفيل إنساني' : 'e.g., Dr. Salman Al-Kuwari'}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
            />
          </div>

          {/* Field 2: Email */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? 'البريد الإلكتروني المعتمد (مطلوب)' : 'Verified Email Address *'}</span>
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => onUpdateField('email', e.target.value)}
              placeholder="supporter@sovereign.org"
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
            />
          </div>

          {/* Field 3: Title / Role */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? 'اللقب الوظيفي / المسمى المعتمد' : 'Title / Designation'}</span>
            </label>
            <input
              type="text"
              value={formData.titleRole}
              onChange={(e) => onUpdateField('titleRole', e.target.value)}
              placeholder={isAr ? 'مثال: سفير إنساني / كفيل مؤسسي' : 'Humanitarian Ambassador'}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
            />
          </div>

          {/* Field 4: Public Channel Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAr ? 'اسم المنبر / القناة العامة للإشهار' : 'Public Sponsorship Channel Name'}</span>
            </label>
            <input
              type="text"
              value={formData.publicChannelName}
              onChange={(e) => onUpdateField('publicChannelName', e.target.value)}
              placeholder={isAr ? 'مثال: منبر الكفالة الإنسانية الموحد' : 'Unified Sponsorship Voice'}
              className="w-full bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition min-h-[44px]"
            />
          </div>
        </div>
      </div>

      {/* SECTION 2: FOUR ESSENTIAL CLASSIFIERS (Jasmine Classifiers) */}
      <JasmineClassifiersGroup
        isAr={isAr}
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
      <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
        <h4 className="text-xs font-black text-amber-300 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span>{isAr ? '3. الشروط السيادية لفتح حساب الداعم (الكفيل)' : '3. Sovereign Account Requirements'}</span>
        </h4>

        {/* Checkbox 1: 2 channels commitment */}
        <label className="flex items-start gap-3 cursor-pointer group">
          <input
            type="checkbox"
            checked={formData.agreedToTwoChannelsSponsorship}
            onChange={(e) => onUpdateField('agreedToTwoChannelsSponsorship', e.target.checked)}
            className="mt-0.5 accent-amber-500 w-4 h-4 rounded cursor-pointer"
          />
          <span className="text-xs text-slate-300 group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-400">{isAr ? 'شرط تبنّي القنوات:' : 'Sponsorship Requirement:'} </strong>
            {isAr
              ? 'أقر بالتزامي بتبنّي قناتين ميدانيتين إغاثيتين على الأقل إعلامياً ومعنوياً لضمان استحقاق قمرة الكفيل.'
              : 'I commit to sponsoring at least two field humanitarian channels to qualify for sponsor status.'}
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
          <span className="text-xs text-slate-300 group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-400">{isAr ? 'ميثاق عدم جمع التبرعات المالية:' : 'Non-Monetary Charter:'} </strong>
            {isAr
              ? 'أقر بأن جميع أنشطة الكفالة على المنصة غير مالية ومخصصة للتوجيه والإسناد المعنوي فقط.'
              : 'I acknowledge that all platform sponsorship activity is non-monetary and guidance-focused.'}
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
          <span className="text-xs text-slate-300 group-hover:text-white transition leading-relaxed">
            <strong className="text-amber-400">{isAr ? 'تفعيل وضع الشبح الصامت (Ghost Mode):' : 'Enable Ghost Mode:'} </strong>
            {isAr
              ? 'إخفاء اسمي وهويتي عن الجمهور العام وإبقاء توجيهاتي سرية صامتة.'
              : 'Keep my name and identity concealed from public view.'}
          </span>
        </label>
      </div>

      {/* Action Buttons: Save Draft vs Submit */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={onSaveDraft}
          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer min-h-[44px]"
        >
          <Save className="w-4 h-4 text-amber-400" />
          <span>{isAr ? 'حفظ ومتابعة لاحقاً' : 'Save & Continue Later'}</span>
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/50 hover:border-cyan-400 font-black text-xs transition flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.3)] min-h-[44px]"
        >
          <Crown className="w-4 h-4 text-cyan-400 animate-pulse drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
          <span className="text-yellow-400 drop-shadow-[0_0_5px_rgba(250,204,21,0.5)]">
            {isSubmitting
              ? isAr
                ? 'جاري تفعيل حساب الداعم...'
                : 'Activating Supporter Account...'
              : isAr
              ? 'إكمال فتح الحساب وتفعيل القمرة'
              : 'Complete Registration & Activate Cockpit'}
          </span>
        </button>
      </div>
    </form>
  );
};
