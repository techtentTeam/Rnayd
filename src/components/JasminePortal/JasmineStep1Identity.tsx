import React from 'react';
import { Award, CheckCircle2, Crown, Globe, HelpCircle, Loader2, Plus, ShieldAlert, Trash2, Video } from 'lucide-react';
import type { JasmineOEmbedResult, Language } from '../../types';
import {
  AVAILABLE_PUBLISHER_CHANNELS,
  AdoptedChannelSupport,
  parseAndValidateJasmineVideo,
} from '../../services/jasmineService';
import { DynamicExplainer } from '../shared/DynamicExplainer';
import { SmartLinkChipsInput, SocialLink } from '../SmartLinkChipsInput';
import { formatI18nTemplate, resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../../lib/i18n/bundles/bundle3b';

type JasmineVideoValidation = ReturnType<typeof parseAndValidateJasmineVideo>;

export interface JasmineStep1IdentityProps {
  isAr: boolean;
  lang?: Language;
  desc: string;
  celebrityName: string;
  setCelebrityName: (val: string) => void;
  titleRole: string;
  setTitleRole: (val: string) => void;
  isAnonymous: boolean;
  setIsAnonymous: (val: boolean) => void;
  aliasName: string;
  setAliasName: (val: string) => void;
  videoUrl: string;
  setVideoUrl: (val: string) => void;
  videoValidation: JasmineVideoValidation;
  oEmbedPreview?: JasmineOEmbedResult | null;
  isCheckingOEmbed?: boolean;
  socialLinks: SocialLink[];
  setSocialLinks: (val: SocialLink[]) => void;
  adoptedChannels: AdoptedChannelSupport[];
  handleUpdateChannelSelection: (index: number, channelId: string) => void;
  handleToggleSupportType: (
    index: number,
    typeKey: 'isGodfather' | 'isOrientation' | 'isMentorship' | 'isCoCreation'
  ) => void;
  handleAddChannelSlot: () => void;
  handleRemoveChannelSlot: (index: number) => void;
  setStepError: (err: string | null) => void;
}

export const JasmineStep1Identity: React.FC<JasmineStep1IdentityProps> = ({
  isAr,
  lang,
  desc,
  celebrityName,
  setCelebrityName,
  titleRole,
  setTitleRole,
  isAnonymous,
  setIsAnonymous,
  aliasName,
  setAliasName,
  videoUrl,
  setVideoUrl,
  videoValidation,
  oEmbedPreview,
  isCheckingOEmbed = false,
  socialLinks,
  setSocialLinks,
  adoptedChannels,
  handleUpdateChannelSelection,
  handleToggleSupportType,
  handleAddChannelSlot,
  handleRemoveChannelSlot,
  setStepError,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const j = getBundle3bJasmine(resolvedLang);

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800">
        {desc}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s1NameLabel}</label>
          <input
            type="text"
            value={celebrityName}
            onChange={(e) => {
              setCelebrityName(e.target.value);
              setStepError(null);
            }}
            placeholder={j.s1NamePlaceholder}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 min-h-[44px]"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s1RoleLabel}</label>
          <input
            type="text"
            value={titleRole}
            onChange={(e) => setTitleRole(e.target.value)}
            placeholder={j.s1RolePlaceholder}
            className="w-full bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 min-h-[44px]"
          />
        </div>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900/90 border border-amber-300 dark:border-amber-500/30 rounded-xl space-y-3 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-600 dark:text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs md:text-sm font-bold text-amber-800 dark:text-amber-300">{j.s1PhantomTitle}</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{j.s1PhantomDesc}</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-stone-300 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-stone-300 dark:after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
          </label>
        </div>

        {isAnonymous && (
          <div className="pt-2 border-t border-stone-200 dark:border-slate-800/80">
            <label className="block text-xs font-medium text-amber-800 dark:text-amber-200 mb-1">{j.s1AliasLabel}</label>
            <input
              type="text"
              value={aliasName}
              onChange={(e) => setAliasName(e.target.value)}
              placeholder={j.s1AliasPlaceholder}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-amber-300 dark:border-amber-500/40 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-amber-100 placeholder:text-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 min-h-[44px]"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1.5">
          <Video className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>{j.s1VideoUrlLabel}</span>
        </label>
        <input
          type="url"
          value={videoUrl}
          onChange={(e) => {
            setVideoUrl(e.target.value);
            setStepError(null);
          }}
          placeholder="https://www.youtube.com/watch?v=..."
          className={`w-full bg-white dark:bg-slate-900 border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none min-h-[44px] ${
            videoUrl.trim()
              ? videoValidation.isValid
                ? 'border-emerald-500/80 focus:border-emerald-500 dark:focus:border-emerald-400'
                : 'border-rose-500/80 focus:border-rose-500 dark:focus:border-rose-400'
              : 'border-stone-300 dark:border-slate-700/80 focus:border-amber-500'
          }`}
        />
        {videoUrl.trim() && (
          <p
            className={`text-[11px] mt-1.5 flex items-center gap-1 ${
              videoValidation.isValid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
            }`}
          >
            <span>{videoValidation.isValid ? '✓' : '⚠'}</span>
            <span>
              {videoValidation.isValid
                ? formatI18nTemplate(j.s1ValidWhitelistedTpl, { platform: videoValidation.platform || '' })
                : videoValidation.error}
            </span>
          </p>
        )}

        {videoUrl.trim() && (isCheckingOEmbed || oEmbedPreview) && (
          <div className="mt-2 p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 flex items-center gap-3 text-xs">
            {isCheckingOEmbed ? (
              <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300">
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>{videoValidation.platform || 'oEmbed'}</span>
              </div>
            ) : oEmbedPreview?.verified ? (
              <>
                {oEmbedPreview.thumbnailUrl && (
                  <img
                    src={oEmbedPreview.thumbnailUrl}
                    alt={oEmbedPreview.title || oEmbedPreview.provider || 'oEmbed'}
                    className="w-16 h-10 rounded-lg object-cover border border-stone-200 dark:border-slate-700 shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    <span>{j.mcVerifiedBadge}</span>
                    {oEmbedPreview.provider && <span>• {oEmbedPreview.provider}</span>}
                  </div>
                  {oEmbedPreview.title && (
                    <p className="text-[11px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {oEmbedPreview.title}
                    </p>
                  )}
                  {oEmbedPreview.authorName && (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                      {oEmbedPreview.authorName}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400 text-[11px]">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>
                  {oEmbedPreview?.provider || videoValidation.platform || 'URL'} — {oEmbedPreview?.reason}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <div>
        <SmartLinkChipsInput links={socialLinks} onChange={setSocialLinks} lang={resolvedLang} />
      </div>

      <div className="pt-4 border-t border-stone-200 dark:border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-xs md:text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{j.s1ChannelsHeading}</span>
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">{j.s1ChannelsSubheading}</p>
          </div>
          <button
            type="button"
            onClick={handleAddChannelSlot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-semibold hover:bg-amber-100 dark:hover:bg-amber-500/20 transition cursor-pointer shrink-0 min-h-[36px]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{j.s1AddChannelBtn}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {adoptedChannels.map((slot, idx) => (
            <div key={`slot-${idx}`} className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 space-y-3 relative shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-stone-200 dark:border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2 flex-1">
                  <span className="w-5 h-5 rounded-full bg-amber-100 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-300 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <select
                    value={slot.channelId}
                    onChange={(e) => handleUpdateChannelSelection(idx, e.target.value)}
                    className="bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-amber-500 dark:focus:border-amber-400 flex-1 max-w-sm cursor-pointer min-h-[38px]"
                  >
                    {AVAILABLE_PUBLISHER_CHANNELS.map((ch) => (
                      <option key={ch.id} value={ch.id} className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
                        {ch.name} ({ch.platform} - {ch.subscribersCount}) {ch.isDalalCandidate ? j.s1DalalTag : ''}
                      </option>
                    ))}
                  </select>
                </div>

                {adoptedChannels.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveChannelSlot(idx)}
                    className="p-1.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition cursor-pointer"
                    title={j.s1RemoveChannelTitle}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleToggleSupportType(idx, 'isGodfather')}
                  className={`p-2.5 rounded-xl border text-start transition cursor-pointer flex items-center gap-2 min-h-[44px] active:scale-98 ${
                    slot.supportTypes.isGodfather
                      ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-400 hover:border-stone-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Award className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="text-[11px]">{j.s1SupportGodfather}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSupportType(idx, 'isOrientation')}
                  className={`p-2.5 rounded-xl border text-start transition cursor-pointer flex items-center gap-2 min-h-[44px] active:scale-98 ${
                    slot.supportTypes.isOrientation
                      ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-400 hover:border-stone-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Globe className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="text-[11px]">{j.s1SupportOrientation}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSupportType(idx, 'isMentorship')}
                  className={`p-2.5 rounded-xl border text-start transition cursor-pointer flex items-center gap-2 min-h-[44px] active:scale-98 ${
                    slot.supportTypes.isMentorship
                      ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-400 hover:border-stone-300 dark:hover:border-slate-700'
                  }`}
                >
                  <HelpCircle className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="text-[11px]">{j.s1SupportMentorship}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleSupportType(idx, 'isCoCreation')}
                  className={`p-2.5 rounded-xl border text-start transition cursor-pointer flex items-center gap-2 min-h-[44px] active:scale-98 ${
                    slot.supportTypes.isCoCreation
                      ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-400 dark:border-amber-500 text-amber-900 dark:text-amber-300 font-bold'
                      : 'bg-[#FAF8F4] dark:bg-slate-950/60 border-stone-200 dark:border-slate-800/80 text-slate-700 dark:text-slate-400 hover:border-stone-300 dark:hover:border-slate-700'
                  }`}
                >
                  <Video className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <span className="text-[11px]">{j.s1SupportCoCreation}</span>
                </button>
              </div>

              <DynamicExplainer channelName={slot.channelName} supportTypes={slot.supportTypes} lang={resolvedLang} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
