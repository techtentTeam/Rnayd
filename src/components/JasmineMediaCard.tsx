import React, { useState, useMemo, useCallback } from 'react';
import { ArrowUpRight, Award, Check, Copy, ShieldAlert, ShieldCheck, Video, X, Youtube } from 'lucide-react';
import { JasmineCelebrity, Language } from '../types';
import { parseAndValidateJasmineVideo, JasmineVideoArchiveItem } from '../services/jasmineService';
import { translations, isRTL } from '../lib/i18n';
import { CognitiveHelpButton } from './common/CognitiveHelpButton';
import { getBundle3bJasmine } from '../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate } from '../lib/i18n/bundles/bundle3a/domainGeoLabels';

export interface JasmineMediaCardProps {
  item?: JasmineCelebrity;
  lang?: Language;
  onCopyLink?: (id: string, link: string) => void;
  copiedId?: string | null;
  archiveHistory?: JasmineVideoArchiveItem[];
  title?: string;
  embedUrl?: string;
  platformName?: string;
  creatorName?: string;
  fallbackUrl?: string;
  isGhostMode?: boolean;
  onOpenUpdateModal?: (item: JasmineCelebrity) => void;
  onUpdateLink?: (id: string, newUrl: string) => void;
  onOpenGuidanceModal?: (item?: JasmineCelebrity) => void;
}

export const JasmineMediaCard: React.FC<JasmineMediaCardProps> = React.memo(({
  item,
  lang = 'en',
  onCopyLink,
  copiedId,
  title,
  embedUrl,
  platformName,
  creatorName,
  fallbackUrl,
  isGhostMode = false,
}) => {
  const t = translations[lang] || translations.en;
  const rtl = isRTL(lang);
  const j = useMemo(() => getBundle3bJasmine(lang), [lang]);
  const [isGuardModalOpen, setIsGuardModalOpen] = useState<boolean>(false);

  const cqmLabels = useMemo(
    () => ({
      openTooltip: t.cqmOpenHelpTooltip,
      closeLabel: t.cqmCloseHelp,
      purposeLabel: t.cqmPurposeLabel,
      controlsLabel: t.cqmControlsLabel,
      instructionsLabel: t.cqmInstructionsLabel,
    }),
    [t]
  );

  const effectiveCreatorName = item?.celebrityName || creatorName || j.mcDefaultCreator;
  const effectiveTitleRole = item?.titleRole || j.mcDefaultRole;
  const effectiveAvatar = item?.avatar?.trim() || '';
  const effectiveStatement = item?.humanitarianStatement || title || j.mcDefaultStatement;
  const effectiveVideoUrl = item?.videoUrl || fallbackUrl || embedUrl || 'https://www.youtube.com';
  const effectiveBioLink = item?.sharedReferenceBioLink || effectiveVideoUrl;
  const effectiveEndorsedCampaign = item?.endorsedCampaign || j.mcDefaultCampaign;

  const parsedVideo = parseAndValidateJasmineVideo(effectiveVideoUrl);
  const activePlatform = platformName || parsedVideo.platform || 'YouTube';

  const thumbnailImage =
    item?.videoThumbnail?.trim() ||
    (parsedVideo.platform === 'YouTube' && parsedVideo.videoId
      ? `https://img.youtube.com/vi/${parsedVideo.videoId}/hqdefault.jpg`
      : '');

  const handleOpenModal = useCallback(() => setIsGuardModalOpen(true), []);
  const handleCloseModal = useCallback(() => setIsGuardModalOpen(false), []);
  const handleStopPropagation = useCallback((e: React.MouseEvent) => e.stopPropagation(), []);
  const handleCopyClick = useCallback(() => {
    if (onCopyLink && item) {
      onCopyLink(item.id, effectiveBioLink);
    }
  }, [onCopyLink, item, effectiveBioLink]);

  return (
    <>
      <div
        onClick={handleOpenModal}
        className="zero-waste-card w-full min-w-0 flex flex-col items-center justify-between text-center cursor-pointer select-none group p-3 sm:p-4 rounded-2xl sm:rounded-3xl bg-gradient-to-b from-emerald-50/90 via-white to-amber-50/70 dark:from-emerald-950/40 dark:via-slate-900/80 dark:to-amber-950/30 border border-emerald-200 dark:border-emerald-500/30 hover:border-amber-400 dark:hover:border-amber-400/60 transition duration-300 active:scale-95 shadow-sm hover:shadow-lg hover:shadow-emerald-500/10 backdrop-blur-sm h-full relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-amber-400 to-emerald-500 opacity-85 group-hover:opacity-100 transition duration-300"></div>

        <div className="w-full flex flex-wrap items-center justify-between gap-1.5 mb-2 pt-0.5 min-w-0">
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2 py-0.5 rounded-full shadow-xs">
            <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{j.mcVerifiedBadge}</span>
          </span>

          {(isGhostMode ||
            item?.isAnonymous ||
            effectiveTitleRole.includes('وضع الشبح') ||
            effectiveTitleRole.includes('Ghost Mode')) && (
            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-slate-700 dark:text-slate-300 bg-stone-100 dark:bg-slate-800/80 border border-stone-200 dark:border-slate-700 px-1.5 py-0.5 rounded-full">
              <span>{j.mcGhostBadge}</span>
            </span>
          )}

          <div className="flex items-center gap-1 shrink-0">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 px-2 py-0.5 rounded-full shadow-xs">
              <Award className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{j.mcHonorCardBadge}</span>
            </span>
            <CognitiveHelpButton
              id={`cqm-jasmine-card-${item?.id || 'default'}-btn`}
              accent="amber"
              isRtl={rtl}
              title={t.cqmJasmineCardTitle}
              purpose={t.cqmJasmineCardPurpose}
              controls={t.cqmJasmineCardControls}
              instructions={t.cqmJasmineCardInstructions}
              labels={cqmLabels}
            />
          </div>
        </div>

        <div className="relative my-1">
          <div className="absolute -inset-1.5 bg-gradient-to-r from-emerald-400/30 via-amber-300/40 to-emerald-400/30 dark:from-emerald-500/40 dark:via-amber-400/50 dark:to-emerald-500/40 rounded-full blur-xs opacity-70 group-hover:opacity-100 transition duration-300"></div>
          {effectiveAvatar ? (
            <img
              src={effectiveAvatar}
              alt={effectiveCreatorName}
              className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-2 border-amber-400 shadow-md group-hover:scale-105 group-hover:border-emerald-500 dark:group-hover:border-emerald-300 transition duration-300 shrink-0"
            />
          ) : (
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-emerald-600 to-amber-500 border-2 border-amber-400 shadow-md flex items-center justify-center shrink-0">
              <Award className="w-7 h-7 text-white" />
            </div>
          )}
          {(item?.verifiedBadge ?? true) && (
            <div
              className="absolute -bottom-1 -end-1 bg-white dark:bg-slate-950 text-amber-600 dark:text-amber-400 p-1 rounded-full border border-amber-400 shadow-md"
              title={j.mcVerifiedAvatarTitle}
            >
              <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 fill-amber-400/20" />
            </div>
          )}
        </div>

        <span
          className="text-xs sm:text-sm font-black text-slate-900 dark:text-slate-100 group-hover:text-amber-700 dark:group-hover:text-amber-300 text-center w-full truncate px-0.5 transition mt-1"
          title={effectiveCreatorName}
        >
          {effectiveCreatorName}
        </span>

        <span
          className="text-[10px] sm:text-xs text-amber-700 dark:text-amber-300/90 font-bold text-center w-full truncate px-0.5 mt-0.5"
          title={effectiveTitleRole}
        >
          {effectiveTitleRole}
        </span>

        <div className="mt-2.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300/90 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-xl w-full truncate flex items-center justify-center gap-1 shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 animate-pulse shrink-0"></span>
          <span className="truncate">{effectiveEndorsedCampaign}</span>
        </div>
      </div>

      {isGuardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fade-in">
          <div
            dir={rtl ? 'rtl' : 'ltr'}
            className="mobile-modal-viewport bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/50 rounded-2xl sm:rounded-3xl p-4 sm:p-5 max-w-lg w-full space-y-3.5 shadow-2xl relative my-2 sm:my-4 text-start"
            onClick={handleStopPropagation}
          >
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="relative">
                  {effectiveAvatar ? (
                    <img
                      src={effectiveAvatar}
                      alt={effectiveCreatorName}
                      className="w-12 h-12 rounded-full object-cover border-2 border-amber-400 shadow-md"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-600 to-amber-500 border-2 border-amber-400 shadow-md flex items-center justify-center">
                      <Award className="w-5 h-5 text-white" />
                    </div>
                  )}
                  {(item?.verifiedBadge ?? true) && (
                    <div className="absolute -bottom-1 -end-1 bg-white dark:bg-slate-950 text-amber-600 dark:text-amber-400 p-0.5 rounded-full border border-amber-400">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>{effectiveCreatorName}</span>
                  </h3>
                  <p className="text-xs font-bold text-amber-700 dark:text-amber-300">{effectiveTitleRole}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                className="p-2 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition cursor-pointer"
                title={j.mcCloseModalTitle}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-stone-200 dark:border-slate-800 aspect-video bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 shadow-inner group">
                {thumbnailImage ? (
                  <img
                    src={thumbnailImage}
                    alt={effectiveCreatorName}
                    className="w-full h-full object-cover opacity-85"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Video className="w-12 h-12 text-amber-400/70" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent flex flex-col justify-end p-3.5 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-red-600/95 text-white text-[10px] font-extrabold flex items-center gap-1 shadow">
                      <Youtube className="w-3 h-3 text-white fill-white" />
                      <span>{activePlatform}</span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-amber-500/25 text-amber-200 border border-amber-400/40 text-[10px] font-extrabold">
                      {j.mcAdoptedBadge}
                    </span>
                  </div>
                  <h4 className="text-xs font-extrabold text-white truncate">
                    {effectiveEndorsedCampaign}
                  </h4>
                </div>
              </div>

              <blockquote className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed bg-[#FAF8F4] dark:bg-slate-950/80 p-3.5 rounded-2xl border border-stone-200 dark:border-slate-800 italic shadow-xs">
                <span className="text-amber-700 dark:text-amber-400 font-bold not-italic block mb-1 text-[10px] uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>{j.mcStatementLabel}</span>
                </span>
                "{effectiveStatement}"
              </blockquote>

              <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-500/30 rounded-2xl p-3 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
                <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed text-[11px] font-medium">
                  {formatI18nTemplate(j.mcOutboundNotice, { platform: activePlatform })}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <a
                  href={effectiveVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-red-600 via-red-500 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white font-black text-xs sm:text-sm shadow-lg shadow-red-600/20 transition cursor-pointer active:scale-95 border border-red-400/30 min-h-[44px]"
                >
                  <Youtube className="w-5 h-5 text-white fill-white" />
                  <span>{formatI18nTemplate(j.mcGotoOfficialBtn, { platform: activePlatform })}</span>
                  <ArrowUpRight className="w-4 h-4 text-white" />
                </a>

                <div className="flex items-center justify-between gap-2 text-xs pt-1">
                  <span className="font-mono text-slate-600 dark:text-slate-400 bg-stone-50 dark:bg-slate-950 px-3 py-2 rounded-xl border border-stone-200 dark:border-slate-800 text-[10px] truncate flex-1">
                    {effectiveBioLink}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyClick}
                    className="bg-amber-50 hover:bg-amber-100 dark:bg-slate-950 dark:hover:bg-slate-800 text-amber-800 dark:text-amber-300 px-3 py-2 rounded-xl font-bold border border-amber-300 dark:border-amber-500/30 transition flex items-center gap-1.5 shrink-0 cursor-pointer text-[11px] min-h-[40px]"
                  >
                    {copiedId === item?.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>{j.mcCopiedBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                        <span>{j.mcCopyRefBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="text-center pt-2 border-t border-stone-200 dark:border-slate-800/80">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">{j.mcPortalFooterNotice}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

JasmineMediaCard.displayName = 'JasmineMediaCard';
