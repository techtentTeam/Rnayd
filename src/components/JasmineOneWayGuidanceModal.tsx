import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Info,
  Lightbulb,
  Link,
  Lock,
  Send,
  ShieldCheck,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import type { Language } from '../types';
import { isRTL } from '../lib/i18n';
import { OneWayGuidanceNote, AVAILABLE_PUBLISHER_CHANNELS } from '../services/jasmineService';
import { getBundle3bJasmine, getJasmineGuidanceCategories } from '../lib/i18n/bundles/bundle3b';
import { JasmineGuidanceLogFeed } from './JasminePortal/JasmineGuidanceLogFeed';

export interface JasmineOneWayGuidanceModalProps {
  celebrityName?: string;
  celebrityId?: string;
  onClose: () => void;
  guidanceNotes: OneWayGuidanceNote[];
  onAddGuidanceNote: (newNote: OneWayGuidanceNote) => void;
  lang?: Language;
}

export const JasmineOneWayGuidanceModal: React.FC<JasmineOneWayGuidanceModalProps> = ({
  celebrityName,
  celebrityId = 'jas-01',
  onClose,
  guidanceNotes,
  onAddGuidanceNote,
  lang = 'ar',
}) => {
  const rtl = isRTL(lang);
  const j = useMemo(() => getBundle3bJasmine(lang), [lang]);
  const categories = useMemo(() => getJasmineGuidanceCategories(j), [j]);
  const effectiveCelebrityName = celebrityName || j.hkDefaultPublicFigure;

  const [targetChannelId, setTargetChannelId] = useState<string>(AVAILABLE_PUBLISHER_CHANNELS[0].id);
  const [category, setCategory] = useState<OneWayGuidanceNote['category']>('PROMOTION_SCHEDULE');
  const [content, setContent] = useState<string>('');
  const [externalContactRequested, setExternalContactRequested] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const selectedChannelObj =
    AVAILABLE_PUBLISHER_CHANNELS.find((ch) => ch.id === targetChannelId) || AVAILABLE_PUBLISHER_CHANNELS[0];

  const applyPreset = (presetText: string) => {
    setContent(presetText);
    setFormError(null);
  };

  const handleSendGuidance = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!content.trim()) {
      setFormError(j.gmEmptyContentErr);
      return;
    }

    const newNote: OneWayGuidanceNote = {
      id: `note-${Date.now()}`,
      celebrityId,
      celebrityName: effectiveCelebrityName,
      targetChannelId: selectedChannelObj.id,
      targetChannelName: selectedChannelObj.name,
      category,
      content: content.trim(),
      externalContactRequested: category === 'EXTERNAL_LINK_REQUEST' ? true : externalContactRequested,
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      status: 'DELIVERED',
    };

    onAddGuidanceNote(newNote);
    setSuccessMsg(j.gmSentSuccessMsg);
    setContent('');
    setExternalContactRequested(false);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const renderCategoryIcon = (catId: OneWayGuidanceNote['category']) => {
    switch (catId) {
      case 'PROMOTION_SCHEDULE':
        return <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 mb-1" />;
      case 'TECHNICAL_FEEDBACK':
        return <Volume2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 mb-1" />;
      case 'GENERAL_RECOMMENDATION':
        return <Lightbulb className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 mb-1" />;
      case 'EXTERNAL_LINK_REQUEST':
        return <Link className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 mb-1" />;
    }
  };

  const getCategoryCardClasses = (catId: OneWayGuidanceNote['category'], isActive: boolean) => {
    if (!isActive)
      return 'bg-white dark:bg-slate-900 border-stone-200 dark:border-slate-800 text-slate-700 dark:text-slate-400 hover:border-stone-300 dark:hover:border-slate-700';
    switch (catId) {
      case 'PROMOTION_SCHEDULE':
        return 'bg-blue-50 border-blue-400 text-blue-900 dark:bg-blue-500/20 dark:border-blue-500 dark:text-blue-200';
      case 'TECHNICAL_FEEDBACK':
        return 'bg-amber-50 border-amber-400 text-amber-900 dark:bg-amber-500/20 dark:border-amber-500 dark:text-amber-200';
      case 'GENERAL_RECOMMENDATION':
        return 'bg-emerald-50 border-emerald-400 text-emerald-900 dark:bg-emerald-500/20 dark:border-emerald-500 dark:text-emerald-200';
      case 'EXTERNAL_LINK_REQUEST':
        return 'bg-purple-50 border-purple-400 text-purple-900 dark:bg-purple-500/20 dark:border-purple-500 dark:text-purple-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div
        dir={rtl ? 'rtl' : 'ltr'}
        className="bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 rounded-2xl max-w-2xl w-full p-3.5 sm:p-6 space-y-4 sm:space-y-6 shadow-2xl relative text-slate-900 dark:text-slate-100 text-start my-auto mobile-modal-viewport"
      >
        <div className="flex items-start justify-between border-b border-stone-200 dark:border-slate-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{j.gmHeaderPill}</span>
            </div>
            <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{j.gmHeaderTitle}</span>
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{j.gmHeaderDesc}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-950 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] rounded-xl border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer min-h-[38px] active:scale-95 touch-manipulation"
            >
              {rtl ? (
                <ArrowRight className="w-3.5 h-3.5 text-slate-950" />
              ) : (
                <ArrowLeft className="w-3.5 h-3.5 text-slate-950" />
              )}
              <span>{j.gmBackBtn}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white p-2 rounded-xl hover:bg-stone-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-amber-50/60 dark:bg-slate-950 border border-amber-200 dark:border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-300">
            <span className="flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{j.gmPrivacyTitle}</span>
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/30">
              {j.gmPrivacyBadge}
            </span>
          </div>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{j.gmPrivacyDesc}</p>
        </div>

        <form onSubmit={handleSendGuidance} className="space-y-4 bg-[#FAF8F4] dark:bg-slate-950/60 p-4 rounded-xl border border-stone-200 dark:border-slate-800">
          <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <Send className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{j.gmComposeTitle}</span>
          </h4>

          <div>
            <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1 font-medium">{j.gmTargetChannelLabel}</label>
            <select
              value={targetChannelId}
              onChange={(e) => setTargetChannelId(e.target.value)}
              className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500"
            >
              {AVAILABLE_PUBLISHER_CHANNELS.map((ch) => (
                <option key={ch.id} value={ch.id} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                  {ch.name} — ({ch.location} | {ch.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1 font-medium">{j.gmCategoryLabel}</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-2.5 rounded-lg border text-start transition flex flex-col justify-between ${getCategoryCardClasses(
                    cat.id,
                    category === cat.id
                  )}`}
                >
                  {renderCategoryIcon(cat.id)}
                  <span className="text-[11px] font-bold">{cat.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] text-slate-600 dark:text-slate-400 mb-1">{j.gmPresetsLabel}</label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset(j.gmPreset1Text)}
                className="px-2.5 py-1 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-md text-[10px] font-bold text-slate-950 transition cursor-pointer"
              >
                {j.gmPreset1Btn}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(j.gmPreset2Text)}
                className="px-2.5 py-1 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-md text-[10px] font-bold text-slate-950 transition cursor-pointer"
              >
                {j.gmPreset2Btn}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(j.gmPreset3Text)}
                className="px-2.5 py-1 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 rounded-md text-[10px] font-bold text-slate-950 transition cursor-pointer"
              >
                {j.gmPreset3Btn}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-700 dark:text-slate-300 mb-1 font-medium">{j.gmContentLabel}</label>
            <textarea
              rows={3}
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setFormError(null);
              }}
              placeholder={j.gmContentPlaceholder}
              className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          <label className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 cursor-pointer">
            <div className="flex items-center gap-2">
              <Link className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-200 block">{j.gmExternalTitle}</span>
                <span className="text-[10px] text-slate-600 dark:text-slate-400">{j.gmExternalDesc}</span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={externalContactRequested}
              onChange={(e) => setExternalContactRequested(e.target.checked)}
              className="rounded border-stone-300 dark:border-slate-700 text-purple-600 dark:text-purple-500 focus:ring-purple-500 bg-white dark:bg-slate-950 w-4 h-4"
            />
          </label>

          {formError && (
            <div className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 rounded-xl text-xs text-rose-800 dark:text-rose-300 flex items-center gap-2">
              <Info className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-between pt-2 gap-2 flex-wrap">
            <span className="text-[10px] text-slate-600 dark:text-slate-400 flex items-center gap-1">
              <Lock className="w-3 h-3 text-purple-600 dark:text-purple-400" />
              <span>{j.gmNoDmNotice}</span>
            </span>

            <button
              type="submit"
              className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 active:scale-95 text-white text-xs font-black transition-all shadow-lg shadow-purple-600/20 dark:shadow-purple-900/50 flex items-center gap-2 border border-purple-400/30 cursor-pointer"
            >
              <Send className="w-4 h-4 text-purple-100" />
              <span>{j.gmSendBtn}</span>
            </button>
          </div>
        </form>

        <JasmineGuidanceLogFeed guidanceNotes={guidanceNotes} j={j} />

        <div className="pt-3 border-t border-stone-200 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>{j.gmFooterZeroCost}</span>
          </span>
          <span>{j.gmFooterBrand}</span>
        </div>
      </div>
    </div>
  );
};
