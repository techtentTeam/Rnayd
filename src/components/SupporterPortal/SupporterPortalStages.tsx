import React from 'react';
import { ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { SovereignVault } from '../features/SovereignVault';
import { ImpactCalculator } from '../features/ImpactCalculator';
import { IntegrityHealthRadar } from '../features/IntegrityHealthRadar';
import {
  AdopterStageId,
  Language,
  Publisher,
  SupporterAction,
} from '../../types';
import { isRTL } from '../../lib/i18n';
import { getBundle3bSupporter } from '../../lib/i18n/bundles/bundle3b';
import { SupporterProfileData } from './supporterMockData';
import { SupporterGuidanceTab } from './SupporterGuidanceTab';
import { SupporterMediaTab } from './SupporterMediaTab';
import { SupporterExploreTab } from './SupporterExploreTab';
import { HelpTooltip } from '../common/HelpTooltip';

interface SupporterPortalStagesProps {
  accountTab: AdopterStageId;
  lang: Language;
  isAr: boolean;
  isLoggedIn: boolean;
  isLoading: boolean;
  isGhostMode: boolean;
  supporterProfile: SupporterProfileData;
  setSupporterProfile: React.Dispatch<React.SetStateAction<SupporterProfileData>>;
  sponsoredPublishers: Publisher[];
  guidanceTargetChannelId: string;
  mediaFieldErrors: Record<string, string>;
  mediaFormError: string | null;
  clearMediaValidationErrors: () => void;
  saveSupporterMediaProfile: (draft: SupporterProfileData) => {
    success: boolean;
    profile?: SupporterProfileData;
  };
  filterState: any;
  memoizedVaultCertificates: any[];
  memoizedVaultRecords: any[];
  totalEngagementHours: number;
  totalOutboundVisits: number;
  autonomyGrowthPercent?: number;
  radarChannelItems: any[];
  overallPurityPercent: number;
  onRecordAction: (action: SupporterAction) => void;
  onSetVaultNoticeModal: (modal: any) => void;
  onToggleSponsorship: (publisherId: string) => void;
  onSelectOutboundPublisher: (pub: Publisher) => void;
  onReportPublisher: (pub: Publisher) => void;
  onPreviewCertificate: (cert: any) => void;
  onDownloadCertificate: (id: string) => void;
  onExportVaultArchive: () => void;
  onExportImpactReport: () => void;
  onInspectChannel: (channel: any) => void;
  onSelectExploreTab: () => void;
}

export const SupporterPortalStages: React.FC<SupporterPortalStagesProps> = React.memo(({
  accountTab,
  lang,
  isAr,
  isLoggedIn,
  isLoading,
  isGhostMode,
  supporterProfile,
  setSupporterProfile,
  sponsoredPublishers,
  guidanceTargetChannelId,
  mediaFieldErrors,
  mediaFormError,
  clearMediaValidationErrors,
  saveSupporterMediaProfile,
  filterState,
  memoizedVaultCertificates,
  memoizedVaultRecords,
  totalEngagementHours,
  totalOutboundVisits,
  autonomyGrowthPercent = 0,
  radarChannelItems,
  overallPurityPercent,
  onRecordAction,
  onSetVaultNoticeModal,
  onToggleSponsorship,
  onSelectOutboundPublisher,
  onReportPublisher,
  onPreviewCertificate,
  onDownloadCertificate,
  onExportVaultArchive,
  onExportImpactReport,
  onInspectChannel,
  onSelectExploreTab,
}) => {
  const rtl = isRTL(lang);
  const s = getBundle3bSupporter(lang);

  return (
    <>
      {accountTab === 'guidance' &&
        (isLoggedIn ? (
          <SupporterGuidanceTab
            isAr={isAr}
            lang={lang}
            sponsoredPublishers={sponsoredPublishers}
            initialTargetChannelId={guidanceTargetChannelId}
            onRecordAction={onRecordAction}
            onShowNotice={onSetVaultNoticeModal}
          />
        ) : (
          <div className="relative bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-center space-y-2.5 shadow-sm">
            <div className="absolute top-3 end-3">
              <HelpTooltip id="cqm-sup-locked-guidance-btn" helpKey="supLockedTab" lang={lang} accent="amber" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-amber-800 dark:text-amber-300">
              {s.pvLockedGuidanceTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {s.pvLockedGuidanceDesc}
            </p>
          </div>
        ))}

      {accountTab === 'my_media' &&
        (isLoggedIn ? (
          <SupporterMediaTab
            isAr={isAr}
            lang={lang}
            supporterProfile={supporterProfile}
            setSupporterProfile={setSupporterProfile}
            onSaveMediaProfile={saveSupporterMediaProfile}
            fieldErrors={mediaFieldErrors}
            formError={mediaFormError}
            onClearErrors={clearMediaValidationErrors}
            onRecordAction={onRecordAction}
            setVaultNoticeModal={onSetVaultNoticeModal}
          />
        ) : (
          <div className="relative bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-500/30 rounded-xl sm:rounded-2xl p-4 sm:p-5 text-center space-y-2.5 shadow-sm">
            <div className="absolute top-3 end-3">
              <HelpTooltip id="cqm-sup-locked-media-btn" helpKey="supLockedTab" lang={lang} accent="amber" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-amber-800 dark:text-amber-300">
              {s.pvLockedMediaTitle}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 max-w-lg mx-auto leading-relaxed">
              {s.pvLockedMediaDesc}
            </p>
          </div>
        ))}

      {accountTab === 'explore' && (
        <SupporterExploreTab
          isAr={isAr}
          lang={lang}
          filterState={filterState}
          supporterProfile={supporterProfile}
          onToggleSponsorship={onToggleSponsorship}
          onSelectOutboundPublisher={onSelectOutboundPublisher}
          onReportPublisher={onReportPublisher}
        />
      )}

      {accountTab === 'vault' && (
        <div className="space-y-3.5 sm:space-y-4" id="sovereign-vault-injection-container">
          {isLoading ? (
            <div className="w-full bg-white dark:bg-slate-900/60 border border-stone-200 dark:border-slate-800 rounded-xl sm:rounded-2xl p-4 sm:p-5 animate-pulse space-y-3">
              <div className="h-9 bg-stone-200 dark:bg-slate-800/80 rounded-xl w-1/3" />
              <div className="h-28 bg-stone-100 dark:bg-slate-800/50 rounded-2xl w-full" />
              <div className="h-20 bg-stone-100 dark:bg-slate-800/40 rounded-2xl w-full" />
            </div>
          ) : (
            <SovereignVault
              certificates={memoizedVaultCertificates}
              vaultRecords={memoizedVaultRecords}
              isGhostMode={isGhostMode}
              lang={lang}
              onPreviewCertificate={onPreviewCertificate}
              onDownloadCertificate={onDownloadCertificate}
              onExportVaultArchive={onExportVaultArchive}
            />
          )}
        </div>
      )}

      {accountTab === 'calculator' && (
        <div className="space-y-3.5 sm:space-y-4 animate-fade-in" id="adopter-calculator-stage">
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                <Sparkles className="w-4.5 h-4.5 text-emerald-700 dark:text-emerald-400" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{s.pvCalcTitle}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.pvCalcDesc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSelectExploreTab}
              className="px-4 py-2 rounded-xl bg-[#7030A0] hover:bg-[#5E2888] dark:hover:bg-[#823CB8] text-white font-bold text-xs transition cursor-pointer shrink-0 min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap self-stretch sm:self-auto"
            >
              <span>{s.pvExploreChannelsBtn}</span>
              <ArrowLeft className={`w-3.5 h-3.5 ${rtl ? '' : 'rotate-180'}`} />
            </button>
          </div>

          <ImpactCalculator
            totalEngagementHours={totalEngagementHours}
            totalOutboundVisits={totalOutboundVisits}
            sponsoredChannelsCount={sponsoredPublishers.length}
            integrityHealthPercent={overallPurityPercent}
            autonomyGrowthPercent={autonomyGrowthPercent}
            lang={lang}
            onExportReport={onExportImpactReport}
          />
        </div>
      )}

      {accountTab === 'radar' && (
        <div className="space-y-3.5 sm:space-y-4 animate-fade-in" id="adopter-radar-stage">
          <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-cyan-200 dark:border-cyan-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-400 shrink-0">
                <ShieldCheck className="w-4.5 h-4.5 text-cyan-700 dark:text-cyan-400" />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">{s.pvRadarTitle}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{s.pvRadarDesc}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onSelectExploreTab}
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 text-white dark:text-slate-950 font-bold text-xs transition cursor-pointer shrink-0 min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap self-stretch sm:self-auto"
            >
              <span>{s.pvFieldChannelsBtn}</span>
              <ArrowLeft className={`w-3.5 h-3.5 ${rtl ? '' : 'rotate-180'}`} />
            </button>
          </div>

          <IntegrityHealthRadar
            channels={radarChannelItems}
            overallPurityPercent={overallPurityPercent}
            lang={lang}
            onInspectChannel={onInspectChannel}
          />
        </div>
      )}
    </>
  );
});

SupporterPortalStages.displayName = 'SupporterPortalStages';
