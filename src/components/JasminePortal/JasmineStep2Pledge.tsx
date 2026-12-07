import React from 'react';
import { Award, CheckCircle2, Copy, Globe, Settings, ShieldCheck, Zap } from 'lucide-react';
import type { Language } from '../../types';
import {
  AdoptedChannelSupport,
  AdoptionDurationPolicy,
  ReciprocalSynergySettings,
  parseAndValidateJasmineVideo,
} from '../../services/jasmineService';
import { DynamicExplainer } from '../shared/DynamicExplainer';
import { resolveUiLang } from '../../lib/i18n/bundles/bundle3a/domainGeoLabels';
import { getBundle3bJasmine } from '../../lib/i18n/bundles/bundle3b';

type JasmineVideoValidation = ReturnType<typeof parseAndValidateJasmineVideo>;

export interface JasmineStep2PledgeProps {
  isAr: boolean;
  lang?: Language;
  desc: string;
  celebrityName: string;
  showManualSettings: boolean;
  setShowManualSettings: React.Dispatch<React.SetStateAction<boolean>>;
  handleApplySmartDefaultsAndApprove: () => void;
  adoptedChannels: AdoptedChannelSupport[];
  channelDurationPolicies: Record<string, AdoptionDurationPolicy>;
  handleUpdateDurationPolicy: (channelId: string, policy: AdoptionDurationPolicy) => void;
  communicationPref: {
    allowOneWayNotes: boolean;
    allowExternalContactRequest: boolean;
  };
  setCommunicationPref: React.Dispatch<
    React.SetStateAction<{
      allowOneWayNotes: boolean;
      allowExternalContactRequest: boolean;
    }>
  >;
  reciprocalSynergy: ReciprocalSynergySettings;
  setReciprocalSynergy: React.Dispatch<React.SetStateAction<ReciprocalSynergySettings>>;
  humanitarianPledgeAgreed: boolean;
  setHumanitarianPledgeAgreed: (val: boolean) => void;
  humanitarianStatement: string;
  setHumanitarianStatement: (val: string) => void;
  endorsedCampaign: string;
  setEndorsedCampaign: (val: string) => void;
  videoUrl: string;
  videoValidation: JasmineVideoValidation;
  linkCopiedFeedback: boolean;
  setLinkCopiedFeedback: (val: boolean) => void;
  setStepError: (err: string | null) => void;
}

export const JasmineStep2Pledge: React.FC<JasmineStep2PledgeProps> = ({
  isAr,
  lang,
  desc,
  celebrityName,
  showManualSettings,
  setShowManualSettings,
  handleApplySmartDefaultsAndApprove,
  adoptedChannels,
  channelDurationPolicies,
  handleUpdateDurationPolicy,
  communicationPref,
  setCommunicationPref,
  reciprocalSynergy,
  setReciprocalSynergy,
  humanitarianPledgeAgreed,
  setHumanitarianPledgeAgreed,
  humanitarianStatement,
  setHumanitarianStatement,
  endorsedCampaign,
  setEndorsedCampaign,
  videoUrl,
  videoValidation,
  linkCopiedFeedback,
  setLinkCopiedFeedback,
  setStepError,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const j = getBundle3bJasmine(resolvedLang);

  return (
    <div className="space-y-6">
      <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-stone-200 dark:border-slate-800">
        {desc}
      </p>

      <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50 via-white to-amber-50 dark:from-amber-500/10 dark:via-slate-900 dark:to-amber-500/10 border border-amber-300 dark:border-amber-500/30 space-y-3 shadow-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400 fill-current" />
            <div>
              <h4 className="text-xs md:text-sm font-bold text-amber-800 dark:text-amber-300">{j.s2FastTrackTitle}</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">{j.s2FastTrackDesc}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleApplySmartDefaultsAndApprove}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold shadow-md active:scale-95 transition cursor-pointer min-h-[40px]"
            >
              {j.s2FastTrackBtn}
            </button>
            <button
              type="button"
              onClick={() => setShowManualSettings((prev) => !prev)}
              className="px-3 py-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 text-xs font-bold border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer flex items-center gap-1.5 min-h-[40px]"
            >
              <Settings className="w-3.5 h-3.5 text-slate-950" />
              <span>{showManualSettings ? j.s2HideDetailsBtn : j.s2ManualConfigBtn}</span>
            </button>
          </div>
        </div>
      </div>

      {showManualSettings && (
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 space-y-4 shadow-xs">
          <h4 className="text-xs font-bold text-amber-800 dark:text-amber-300 border-b border-stone-200 dark:border-slate-800 pb-2">{j.s2ManualTitle}</h4>

          <div className="space-y-3">
            {adoptedChannels.map((ch) => {
              const currentPolicy = channelDurationPolicies[ch.channelId] || {
                type: 'SUBSCRIBER_TARGET',
                subscriberTargetCount: 10000,
              };

              return (
                <div key={`policy-${ch.channelId}`} className="p-3 bg-[#FAF8F4] dark:bg-slate-950 rounded-lg border border-stone-200 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>{ch.channelName}</span>
                    </span>
                    <select
                      value={currentPolicy.type}
                      onChange={(e) => {
                        const newType = e.target.value as AdoptionDurationPolicy['type'];
                        if (newType === 'SUBSCRIBER_TARGET') {
                          handleUpdateDurationPolicy(ch.channelId, {
                            type: 'SUBSCRIBER_TARGET',
                            subscriberTargetCount: 10000,
                          });
                        } else if (newType === 'TIME_BOUND') {
                          handleUpdateDurationPolicy(ch.channelId, { type: 'TIME_BOUND', durationMonths: 3 });
                        } else if (newType === 'MILESTONE_BASED') {
                          handleUpdateDurationPolicy(ch.channelId, {
                            type: 'MILESTONE_BASED',
                            milestoneDescription: j.s2DefaultMilestone,
                          });
                        } else {
                          handleUpdateDurationPolicy(ch.channelId, { type: 'PERMANENT' });
                        }
                      }}
                      className="bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700/80 rounded-lg px-2.5 py-1 text-xs text-amber-800 dark:text-amber-300 focus:outline-none cursor-pointer min-h-[36px]"
                    >
                      <option value="SUBSCRIBER_TARGET" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s2OptSubscriber}</option>
                      <option value="TIME_BOUND" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s2OptTimeBound}</option>
                      <option value="MILESTONE_BASED" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s2OptMilestone}</option>
                      <option value="PERMANENT" className="bg-white text-slate-900 dark:bg-slate-950 dark:text-white">{j.s2OptPermanent}</option>
                    </select>
                  </div>

                  {currentPolicy.type === 'SUBSCRIBER_TARGET' && (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">{j.s2SubscriberLabel}</span>
                      <input
                        type="number"
                        value={currentPolicy.subscriberTargetCount || 10000}
                        onChange={(e) =>
                          handleUpdateDurationPolicy(ch.channelId, {
                            ...currentPolicy,
                            subscriberTargetCount: Number(e.target.value) || 1000,
                          })
                        }
                        className="w-32 bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {currentPolicy.type === 'TIME_BOUND' && (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">{j.s2MonthsLabel}</span>
                      <input
                        type="number"
                        step="0.5"
                        value={currentPolicy.durationMonths || 3}
                        onChange={(e) =>
                          handleUpdateDurationPolicy(ch.channelId, {
                            ...currentPolicy,
                            durationMonths: Number(e.target.value) || 1,
                          })
                        }
                        className="w-24 bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  {currentPolicy.type === 'MILESTONE_BASED' && (
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-slate-600 dark:text-slate-400">{j.s2MilestoneLabel}</span>
                      <input
                        type="text"
                        value={currentPolicy.milestoneDescription || ''}
                        onChange={(e) =>
                          handleUpdateDurationPolicy(ch.channelId, {
                            ...currentPolicy,
                            milestoneDescription: e.target.value,
                          })
                        }
                        placeholder={j.s2MilestonePlaceholder}
                        className="flex-1 bg-white dark:bg-slate-900 border border-stone-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  )}

                  <DynamicExplainer channelName={ch.channelName} durationPolicy={currentPolicy} lang={resolvedLang} />
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-[#FAF8F4] dark:bg-slate-950 rounded-lg border border-stone-200 dark:border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 block">{j.s2SynergyTitle}</span>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reciprocalSynergy.enableCrossPromotion}
                  onChange={(e) =>
                    setReciprocalSynergy({ ...reciprocalSynergy, enableCrossPromotion: e.target.checked })
                  }
                  className="rounded border-stone-300 dark:border-slate-700 text-amber-600 dark:text-amber-500 focus:ring-amber-500 bg-white dark:bg-slate-900"
                />
                <span>{j.s2SynergyAllow}</span>
              </label>
            </div>

            <div className="p-3 bg-[#FAF8F4] dark:bg-slate-950 rounded-lg border border-stone-200 dark:border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-amber-800 dark:text-amber-300 block">{j.s2OneWayTitle}</span>
              <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={communicationPref.allowOneWayNotes}
                  onChange={(e) =>
                    setCommunicationPref({ ...communicationPref, allowOneWayNotes: e.target.checked })
                  }
                  className="rounded border-stone-300 dark:border-slate-700 text-amber-600 dark:text-amber-500 focus:ring-amber-500 bg-white dark:bg-slate-900"
                />
                <span>{j.s2OneWayAllow}</span>
              </label>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl space-y-4 shadow-xs">
        <h4 className="text-xs md:text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{j.s2PledgeTitle}</span>
        </h4>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s2StatementLabel}</label>
          <textarea
            rows={3}
            value={humanitarianStatement}
            onChange={(e) => {
              setHumanitarianStatement(e.target.value);
              setStepError(null);
            }}
            placeholder={j.s2StatementPlaceholder}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500 leading-relaxed"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">{j.s2CampaignLabel}</label>
          <input
            type="text"
            value={endorsedCampaign}
            onChange={(e) => setEndorsedCampaign(e.target.value)}
            className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-amber-500 min-h-[44px]"
          />
        </div>

        <label className="flex items-start gap-3 p-3 rounded-lg bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800/80 cursor-pointer">
          <input
            type="checkbox"
            checked={humanitarianPledgeAgreed}
            onChange={(e) => {
              setHumanitarianPledgeAgreed(e.target.checked);
              setStepError(null);
            }}
            className="mt-1 rounded border-stone-300 dark:border-slate-700 text-amber-600 dark:text-amber-500 focus:ring-amber-500 bg-white dark:bg-slate-900 shrink-0"
          />
          <span className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{j.s2PledgeAgreeText}</span>
        </label>
      </div>

      <div className="p-4 bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 rounded-xl space-y-4 shadow-xs">
        <h4 className="text-xs md:text-sm font-bold text-amber-700 dark:text-amber-400 flex items-center gap-2">
          <Globe className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          <span>{j.s2BioLinkTitle}</span>
        </h4>

        {videoValidation.isValid && videoUrl && (
          <div className="p-3 bg-[#FAF8F4] dark:bg-slate-950 rounded-lg border border-stone-200 dark:border-slate-800 space-y-2">
            <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{j.s2EmbedPreviewTitle}</span>
            </span>
            <div className="aspect-video w-full max-w-md mx-auto rounded-lg overflow-hidden bg-black border border-stone-300 dark:border-slate-800">
              <iframe
                src={`https://www.youtube.com/embed/${videoValidation.videoId || ''}`}
                title="Support Video Preview"
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            type="text"
            readOnly
            value={`https://noor-al-amani.org/jasmine/celebrity/${encodeURIComponent(celebrityName || 'ref')}`}
            className="flex-1 bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700/80 rounded-xl px-3.5 py-2 text-xs text-amber-800 dark:text-amber-200 font-mono"
          />
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(
                `https://noor-al-amani.org/jasmine/celebrity/${encodeURIComponent(celebrityName || 'ref')}`
              );
              setLinkCopiedFeedback(true);
              setTimeout(() => setLinkCopiedFeedback(false), 2500);
            }}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-400 text-white dark:text-slate-950 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0 min-h-[40px] shadow-sm"
          >
            <Copy className="w-3.5 h-3.5" />
            <span>{linkCopiedFeedback ? j.s2CopiedExclBtn : j.s2CopyBioBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
