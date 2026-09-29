import React, { useId } from 'react';
import { HeartHandshake, Crown, EyeOff, Lock, AlertTriangle, CheckCircle2, FileCheck2 } from 'lucide-react';
import { SPECIALTIES_LIST } from './covenantData';

interface CovenantFormProps {
  isAr: boolean;
  sponsorType: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN';
  onSelectSponsorType: (type: 'PUBLIC_CELEBRITY' | 'PHANTOM_SOVEREIGN') => void;
  sponsorName: string;
  onSponsorNameChange: (val: string) => void;
  pseudonym: string;
  onPseudonymChange: (val: string) => void;
  organization: string;
  onOrganizationChange: (val: string) => void;
  selectedSpecialties: string[];
  onToggleSpecialty: (spec: string) => void;
  allArticlesAccepted: boolean;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const CovenantForm: React.FC<CovenantFormProps> = ({
  isAr,
  sponsorType,
  onSelectSponsorType,
  sponsorName,
  onSponsorNameChange,
  pseudonym,
  onPseudonymChange,
  organization,
  onOrganizationChange,
  selectedSpecialties,
  onToggleSpecialty,
  allArticlesAccepted,
  isSubmitting,
  onSubmit,
}) => {
  const nameInputId = useId();
  const pseudonymInputId = useId();
  const orgInputId = useId();

  return (
    <form onSubmit={onSubmit} className="rounded-3xl bg-slate-900/90 border border-blue-500/30 p-5 sm:p-7 space-y-6 shadow-2xl">
      <div className="border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-blue-400" />
          <h2 className="text-base sm:text-lg font-black text-white">
            {isAr ? 'تحديد هوية وصفة المتبني أو الكفيل' : 'Sponsor Identity & Role Configuration'}
          </h2>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          {isAr
            ? 'اختر بين الظهور العلني بصفتك مؤثراً، أو اعتماد نمط التخفي السيادي لصيانة الخصوصية والأمان الميداني.'
            : 'Select between public figure advocacy or sovereign phantom mode for ultimate field discretion.'}
        </p>
      </div>

      {/* Sponsor Mode Switcher */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectSponsorType('PUBLIC_CELEBRITY')}
          className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
            sponsorType === 'PUBLIC_CELEBRITY'
              ? 'bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-950/40 text-white ring-1 ring-blue-400'
              : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Crown className={`w-5 h-5 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'text-amber-400' : 'text-slate-500'}`} />
              <span className="font-black text-sm">{isAr ? 'كفيل / مؤثر علني (Public Celebrity)' : 'Public Celebrity Sponsor'}</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'border-blue-400 bg-blue-500' : 'border-slate-600'}`} />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr ? 'إشهار التبني باسمك الرسمي أو قناتك/شركتك لحشد المتابعين ودعم القناة علانية.' : 'Publicly endorse field creators under your brand or official channel to rally global reach.'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSponsorType('PHANTOM_SOVEREIGN')}
          className={`p-4 rounded-2xl border text-right transition-all cursor-pointer flex flex-col justify-between gap-3 ${
            sponsorType === 'PHANTOM_SOVEREIGN'
              ? 'bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-950/40 text-white ring-1 ring-blue-400'
              : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <EyeOff className={`w-5 h-5 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'text-blue-400' : 'text-slate-500'}`} />
              <span className="font-black text-sm">{isAr ? 'نمط التخفي السيادي (Phantom Sovereign)' : 'Sovereign Phantom Mode'}</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'border-blue-400 bg-blue-500' : 'border-slate-600'}`} />
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            {isAr ? 'كفالة محجوبة الهوية لوجه الله أو لدواعٍ أمنية لحماية عائلتك والناشرين في مناطق النزاع.' : 'Anonymous sponsorship to safeguard identity and protect field correspondents in conflict zones.'}
          </p>
        </button>
      </div>

      {/* Input Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sponsorType === 'PUBLIC_CELEBRITY' ? (
          <div>
            <label htmlFor={nameInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
              {isAr ? 'الاسم الرسمي أو اللقب الإعلامي *' : 'Official / Stage Name *'}
            </label>
            <input
              id={nameInputId}
              type="text"
              required
              value={sponsorName}
              onChange={(e) => onSponsorNameChange(e.target.value)}
              placeholder={isAr ? 'مثال: د. مجد توفيق / قناة الأمل الدولية' : 'e.g. Hope Global Channel'}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
            />
          </div>
        ) : (
          <div>
            <label htmlFor={pseudonymInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
              {isAr ? 'الاسم الرمزي أو اللقب المستعار للتخفي *' : 'Sovereign Pseudonym *'}
            </label>
            <input
              id={pseudonymInputId}
              type="text"
              required
              value={pseudonym}
              onChange={(e) => onPseudonymChange(e.target.value)}
              placeholder={isAr ? 'مثال: غريب الدار / صقر الميدان' : 'e.g. Sovereign Phantom 01'}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
            />
          </div>
        )}

        <div>
          <label htmlFor={orgInputId} className="block text-xs font-bold text-slate-300 mb-1.5">
            {isAr ? 'الجهة الراعية أو المنظمة (اختياري)' : 'Affiliation / Organization (Optional)'}
          </label>
          <input
            id={orgInputId}
            type="text"
            value={organization}
            onChange={(e) => onOrganizationChange(e.target.value)}
            placeholder={isAr ? 'مبادرة صناع الأمل / مؤسسة إنسانية' : 'e.g. Independent Humanitarian Guild'}
            className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-400 transition"
          />
        </div>
      </div>

      {/* Humanitarian Focus Specialties */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-300">
          {isAr ? 'التخصصات الإنسانية المستهدفة بالتبني الميداني:' : 'Target Humanitarian Adoption Specialties:'}
        </label>
        <div className="flex flex-wrap gap-2">
          {SPECIALTIES_LIST.map((spec) => {
            const isSelected = selectedSpecialties.includes(spec.ar);
            return (
              <button
                type="button"
                key={spec.id}
                onClick={() => onToggleSpecialty(spec.ar)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected ? 'bg-blue-600/30 border border-blue-400 text-blue-200' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-blue-400' : 'bg-slate-700'}`} />
                <span>{isAr ? spec.ar : spec.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Solemn Pledge Box */}
      <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 space-y-2">
        <div className="flex items-center gap-2 text-amber-400 font-bold text-xs">
          <Lock className="w-4 h-4" />
          <span>{isAr ? 'إقرار الحصانة والمصادقة الرقمية السيادية' : 'Solemn Sovereignty & Non-Custodial Pledge'}</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          {isAr
            ? 'بالضغط على "المصادقة وتوقيع الميثاق السيادي"، أُقر بالتزامي الكامل ببنود ميثاق نور الأماني، وبأن هذه الكفالة دعم معنوي وفني وإعلامي حر، دون طلب أي مقابل مادي، وبما يخدم استقلالية الناشرين وكرامة المستضعفين.'
            : 'By sealing this sovereign covenant, I swear full adherence to Noor Al-Amani principles, offering moral and technical sponsorship with zero financial extortion, upholding publishers’ autonomy.'}
        </p>
      </div>

      {/* Submit Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
        <div className="text-xs text-slate-400">
          {!allArticlesAccepted && (
            <span className="text-amber-400 font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'يجب الموافقة على جميع مواد الميثاق الست لتفعيل الختم.' : 'All six covenant articles must be accepted.'}</span>
            </span>
          )}
          {allArticlesAccepted && (
            <span className="text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{isAr ? 'تم استيفاء جميع شروط الميثاق • جاهز للمصادقة' : 'All articles accepted • Ready for seal'}</span>
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={!allArticlesAccepted || isSubmitting}
          className={`px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
            allArticlesAccepted && !isSubmitting
              ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/30 border border-blue-400/50'
              : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed opacity-60'
          }`}
        >
          {isSubmitting ? (
            <span>{isAr ? 'جاري توثيق الختم السيادي...' : 'Sealing Sovereign Covenant...'}</span>
          ) : (
            <>
              <FileCheck2 className="w-5 h-5 text-amber-300" />
              <span>{isAr ? 'المصادقة وتوقيع ميثاق الكفيل السيادي' : 'Sign & Seal Sovereign Covenant'}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
