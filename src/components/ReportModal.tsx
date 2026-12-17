import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Send, ShieldAlert, X } from 'lucide-react';
import { Publisher, Language } from '../types';
import { isRTL, translations } from '../lib/i18n';
import { getBundle3cCore, getLocalizedReportReasons } from '../lib/i18n/bundles/bundle3c/coreResolvers';

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  publisher: Publisher | null;
  lang: Language;
  onSubmitReport: (publisherId: string, publisherName: string, reason: string, evidence: string) => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  publisher,
  lang,
  onSubmitReport,
}) => {
  const t = translations[lang] || translations.en;
  const c = getBundle3cCore(lang);
  const rtl = isRTL(lang);

  const [selectedReason, setSelectedReason] = useState<string>('LINK_BROKEN');
  const [evidenceDetails, setEvidenceDetails] = useState<string>('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const reportReasons = useMemo(() => getLocalizedReportReasons(lang), [lang]);

  if (!isOpen || !publisher) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReport(publisher.id, publisher.name, selectedReason, evidenceDetails);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      onClose();
    }, 1800);
  };

  return (
    <div dir={rtl ? 'rtl' : 'ltr'} className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 text-start">
      <div className="bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">{c.rmTitle}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">{c.rmSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.rmCloseAria}
            className="text-slate-950 p-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 className="w-12 h-12 text-emerald-600 dark:text-emerald-400 mx-auto animate-bounce" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{c.rmSubmittedTitle}</h4>
            <p className="text-xs text-slate-600 dark:text-slate-400">{c.rmSubmittedDesc}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#FAF8F4] dark:bg-slate-950 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800 flex items-center gap-3">
              {publisher.avatar?.trim() ? (
                <img
                  src={publisher.avatar}
                  alt={publisher.name}
                  className="w-10 h-10 rounded-xl object-cover border border-stone-300 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div
                  role="img"
                  aria-label={publisher.name}
                  className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-stone-300 dark:border-slate-700 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0"
                >
                  <ShieldAlert className="w-5 h-5" />
                </div>
              )}
              <div className="text-xs">
                <div className="font-bold text-slate-900 dark:text-white">{publisher.name}</div>
                <div className="text-slate-600 dark:text-slate-400 font-mono text-[11px]">
                  {publisher.platform} • {publisher.location}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                <span>{c.rmReasonLabel}</span>
              </label>

              <div className="space-y-1.5">
                {reportReasons.map((r) => (
                  <label
                    key={r.id}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer transition ${
                      selectedReason === r.id
                        ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-500/50 text-rose-900 dark:text-white font-medium'
                        : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <input
                      type="radio"
                      name="reportReason"
                      value={r.id}
                      checked={selectedReason === r.id}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="mt-0.5 text-rose-600 focus:ring-rose-500"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-slate-300">{c.rmEvidenceLabel}</label>
              <textarea
                value={evidenceDetails}
                onChange={(e) => setEvidenceDetails(e.target.value)}
                placeholder={c.rmEvidencePlaceholder}
                rows={3}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-rose-500 transition"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white text-xs font-bold py-2.5 rounded-xl shadow-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{c.rmSubmitBtn}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-xs font-bold px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                {t.cancel}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
