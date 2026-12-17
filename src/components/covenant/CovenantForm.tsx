import React, { useId, useMemo } from 'react';
import { HeartHandshake, Crown, EyeOff, Lock, AlertTriangle, CheckCircle2, FileCheck2 } from 'lucide-react';
import { Language } from '../../types';
import { isRTL } from '../../lib/i18n/translator';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedCovenantSpecialties,
} from '../../lib/i18n/bundles/bundle3c/opsResolvers';
import { HelpTooltip } from '../common/HelpTooltip';

interface CovenantFormProps {
  lang?: Language;
  isAr?: boolean;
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
  sealError?: string | null;
  onSubmit: (e: React.FormEvent) => void;
}

export const CovenantForm: React.FC<CovenantFormProps> = ({
  lang,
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
  sealError,
  onSubmit,
}) => {
  const effectiveLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(effectiveLang);
  const o = useMemo(() => getBundle3cOps(effectiveLang), [effectiveLang]);
  const specialties = useMemo(() => getLocalizedCovenantSpecialties(effectiveLang), [effectiveLang]);
  const nameInputId = useId();
  const pseudonymInputId = useId();
  const orgInputId = useId();

  return (
    <form
      dir={rtl ? 'rtl' : 'ltr'}
      onSubmit={onSubmit}
      className="rounded-3xl bg-white dark:bg-slate-900/90 border border-blue-200 dark:border-blue-500/30 p-5 sm:p-7 space-y-6 shadow-xl shadow-stone-900/5 dark:shadow-2xl"
    >
      <div className="flex items-start justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            {o.covFormHeading}
          </h2>
        </div>
        <HelpTooltip id="cqm-covenant-form-btn" helpKey="covenantForm" lang={effectiveLang} accent="indigo" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSelectSponsorType('PUBLIC_CELEBRITY')}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-3 ${
            sponsorType === 'PUBLIC_CELEBRITY'
              ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-900/10 dark:shadow-blue-950/40 text-slate-900 dark:text-white ring-1 ring-blue-400'
              : 'bg-[#FAF8F4] dark:bg-slate-950/70 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <Crown className={`w-5 h-5 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400 dark:text-slate-500'}`} />
              <span className="font-black text-sm">{o.covPublicTitle}</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PUBLIC_CELEBRITY' ? 'border-blue-500 dark:border-blue-400 bg-blue-600 dark:bg-blue-500' : 'border-stone-400 dark:border-slate-600'}`} />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{o.covPublicDesc}</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectSponsorType('PHANTOM_SOVEREIGN')}
          className={`p-4 rounded-2xl border text-start transition-all cursor-pointer flex flex-col justify-between gap-3 ${
            sponsorType === 'PHANTOM_SOVEREIGN'
              ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-500 shadow-lg shadow-blue-900/10 dark:shadow-blue-950/40 text-slate-900 dark:text-white ring-1 ring-blue-400'
              : 'bg-[#FAF8F4] dark:bg-slate-950/70 border-stone-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
              <EyeOff className={`w-5 h-5 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
              <span className="font-black text-sm">{o.covPhantomTitle}</span>
            </div>
            <div className={`w-4 h-4 rounded-full border-2 ${sponsorType === 'PHANTOM_SOVEREIGN' ? 'border-blue-500 dark:border-blue-400 bg-blue-600 dark:bg-blue-500' : 'border-stone-400 dark:border-slate-600'}`} />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{o.covPhantomDesc}</p>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sponsorType === 'PUBLIC_CELEBRITY' ? (
          <div>
            <label htmlFor={nameInputId} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {o.covNameLabel}
            </label>
            <input
              id={nameInputId}
              type="text"
              required
              value={sponsorName}
              onChange={(e) => onSponsorNameChange(e.target.value)}
              placeholder={o.covNamePlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
            />
          </div>
        ) : (
          <div>
            <label htmlFor={pseudonymInputId} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {o.covPseudonymLabel}
            </label>
            <input
              id={pseudonymInputId}
              type="text"
              required
              value={pseudonym}
              onChange={(e) => onPseudonymChange(e.target.value)}
              placeholder={o.covPseudonymPlaceholder}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
            />
          </div>
        )}

        <div>
          <label htmlFor={orgInputId} className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            {o.covOrgLabel}
          </label>
          <input
            id={orgInputId}
            type="text"
            value={organization}
            onChange={(e) => onOrganizationChange(e.target.value)}
            placeholder={o.covOrgPlaceholder}
            className="w-full px-4 py-2.5 rounded-xl bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 transition"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
          {o.covSpecialtiesLabel}
        </label>
        <div className="flex flex-wrap gap-2">
          {specialties.map((spec) => {
            const isSelected = selectedSpecialties.includes(spec.valueKey);
            return (
              <button
                type="button"
                key={spec.id}
                onClick={() => onToggleSpecialty(spec.valueKey)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 dark:bg-blue-600/30 border border-blue-400 text-blue-700 dark:text-blue-200'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-blue-600 dark:bg-blue-400' : 'bg-slate-950/60'}`} />
                <span>{spec.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-500/30 space-y-2">
        <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-bold text-xs">
          <Lock className="w-4 h-4" />
          <span>{o.covPledgeTitle}</span>
        </div>
        <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{o.covPledgeDesc}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2">
        <div className="text-xs text-slate-600 dark:text-slate-400">
          {sealError && (
            <span className="text-rose-700 dark:text-rose-400 font-bold flex items-center gap-1.5 mb-1">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{sealError}</span>
            </span>
          )}
          {!allArticlesAccepted && (
            <span className="text-amber-700 dark:text-amber-400 font-bold flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{o.covArticlesMissing}</span>
            </span>
          )}
          {allArticlesAccepted && !sealError && (
            <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{o.covArticlesReady}</span>
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={!allArticlesAccepted || isSubmitting}
          className={`px-6 py-3.5 rounded-2xl font-black text-xs sm:text-sm transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer active:scale-95 ${
            allArticlesAccepted && !isSubmitting
              ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white shadow-blue-600/20 dark:shadow-blue-600/30 border border-blue-400/50'
              : 'bg-stone-200 dark:bg-slate-800 text-slate-500 dark:text-slate-500 border border-stone-300 dark:border-slate-700 cursor-not-allowed opacity-70'
          }`}
        >
          {isSubmitting ? (
            <span>{o.covSealingBtn}</span>
          ) : (
            <>
              <FileCheck2 className={`w-5 h-5 ${allArticlesAccepted ? 'text-amber-200 dark:text-amber-300' : 'text-slate-400 dark:text-slate-500'}`} />
              <span>{o.covSealBtn}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
