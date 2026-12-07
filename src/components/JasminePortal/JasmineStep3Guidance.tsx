import React from 'react';
import { Calendar, CheckCircle2, Clock, Crown, Info, MessageSquare, Send, Zap } from 'lucide-react';
import type { Language } from '../../types';
import { AdoptedChannelSupport, OneWayGuidanceNote } from '../../services/jasmineService';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../../lib/i18n/bundles/bundle3b';

export interface JasmineStep3GuidanceProps {
  isAr: boolean;
  lang?: Language;
  desc: string;
  celebrityName: string;
  adoptedChannels: AdoptedChannelSupport[];
  noteTargetChannelId: string;
  setNoteTargetChannelId: (val: string) => void;
  noteCategory: OneWayGuidanceNote['category'];
  setNoteCategory: (val: OneWayGuidanceNote['category']) => void;
  noteContent: string;
  setNoteContent: (val: string) => void;
  noteFormError: string | null;
  noteSuccessMsg: string | null;
  handleSendGuidanceNote: (e: React.FormEvent) => void;
  guidanceNotes: OneWayGuidanceNote[];
  handleFinalSubmit: () => void;
  isReadyToOpenAccount: boolean;
  isStep1Complete: boolean;
  isStep2Complete: boolean;
}

export const JasmineStep3Guidance: React.FC<JasmineStep3GuidanceProps> = ({
  isAr,
  lang,
  desc,
  adoptedChannels,
  noteTargetChannelId,
  setNoteTargetChannelId,
  noteCategory,
  setNoteCategory,
  noteContent,
  setNoteContent,
  noteFormError,
  noteSuccessMsg,
  handleSendGuidanceNote,
  guidanceNotes,
  handleFinalSubmit,
  isReadyToOpenAccount,
  isStep1Complete,
  isStep2Complete,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const j = getBundle3bJasmine(resolvedLang);

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800">
        {desc}
      </p>

      <div className="p-4 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl space-y-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3">
          <h4 className="text-xs md:text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{j.s3Title}</span>
          </h4>
          <span className="text-[11px] text-slate-600 dark:text-slate-400 font-mono bg-[#FAF8F4] dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-stone-200 dark:border-slate-800">
            {j.s3NoDmBadge}
          </span>
        </div>

        {noteFormError && (
          <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-lg text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
            <Info className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
            <span>{noteFormError}</span>
          </div>
        )}

        {noteSuccessMsg && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-lg text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span>{noteSuccessMsg}</span>
          </div>
        )}

        <form onSubmit={handleSendGuidanceNote} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s3TargetLabel}</label>
              <select
                value={noteTargetChannelId || adoptedChannels[0]?.channelId || ''}
                onChange={(e) => setNoteTargetChannelId(e.target.value)}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer min-h-[44px]"
              >
                {adoptedChannels.map((ch) => (
                  <option key={`target-${ch.channelId}`} value={ch.channelId} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                    {ch.channelName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s3CategoryLabel}</label>
              <select
                value={noteCategory}
                onChange={(e) => setNoteCategory(e.target.value as OneWayGuidanceNote['category'])}
                className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 cursor-pointer min-h-[44px]"
              >
                <option value="PROMOTION_SCHEDULE" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s3CatPromo}</option>
                <option value="TECHNICAL_FEEDBACK" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s3CatTech}</option>
                <option value="GENERAL_RECOMMENDATION" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s3CatGeneral}</option>
                <option value="EXTERNAL_LINK_REQUEST" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s3CatExternal}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s3NoteLabel}</label>
            <textarea
              rows={3}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder={j.s3NotePlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 leading-relaxed"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-md min-h-[42px]"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{j.s3DispatchBtn}</span>
            </button>
          </div>
        </form>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl space-y-3 shadow-xs">
        <h4 className="text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2 border-b border-stone-200 dark:border-slate-800 pb-2">
          <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{j.s3HistoryTitle}</span>
        </h4>

        <div className="space-y-2.5 max-h-56 overflow-y-auto pe-1 noor-smooth-scroll">
          {guidanceNotes.map((note) => (
            <div key={note.id} className="p-3 bg-[#FAF8F4] dark:bg-slate-950 rounded-lg border border-stone-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
              <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400">
                <span className="font-bold text-amber-800 dark:text-amber-300">{note.targetChannelName}</span>
                <span className="flex items-center gap-1 font-mono text-[10px]">
                  <Clock className="w-3 h-3 text-slate-500" />
                  {note.createdAt}
                </span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{note.content}</p>
              <div className="flex items-center justify-between pt-1 border-t border-stone-200 dark:border-slate-900 text-[10px] text-emerald-700 dark:text-emerald-400">
                <span className="bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20">
                  {j.s3DeliveredBadge}
                </span>
                <span className="text-slate-500 font-mono">{note.id}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-3">
        <div className="text-xs text-slate-600 dark:text-slate-400">
          {isStep1Complete && isStep2Complete ? (
            <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>{j.s3ReadyText}</span>
            </span>
          ) : (
            <span>{j.s3NotReadyText}</span>
          )}
        </div>

        <button
          type="button"
          onClick={handleFinalSubmit}
          className={`w-full sm:w-auto px-6 py-3.5 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer min-h-[48px] ${
            isReadyToOpenAccount || (isStep1Complete && isStep2Complete)
              ? 'bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-600 hover:to-amber-500 dark:hover:from-amber-400 dark:hover:to-amber-300 text-white dark:text-slate-950 shadow-amber-500/20 active:scale-95'
              : 'bg-amber-50 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 hover:bg-amber-100 dark:hover:bg-amber-500/30'
          }`}
        >
          <Zap className="w-4 h-4 fill-current text-current" />
          <span>{j.s3FinalSubmitBtn}</span>
          <Crown className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
