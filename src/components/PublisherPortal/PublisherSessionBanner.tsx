import React from 'react';
import { Plus, ShieldCheck, TrendingUp, Radio, Pencil, Clock, LogOut } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { translations } from '../../lib/i18n';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';
import { HelpTooltip } from '../common/HelpTooltip';

interface PublisherSessionBannerProps {
  isAr: boolean;
  lang?: Language;
  publisher: Publisher;
  publisherChannels?: Publisher[];
  onSelectChannel?: (channel: Publisher) => void;
  onAddChannel?: () => void;
  onEditChannel?: () => void;
  hasPendingProposal?: boolean;
  onLogout: () => void;
}

/**
 * PUBLISHER SESSION BANNER
 * قمرة جلسة الناشر الميداني الموثق وإدارة القنوات (Compact High-Density Banner)
 * 
 * Protocols: Protocol 18 (Dumb UI Decoupling), Zero-Wasted-Pixel Law, Anti-Farming 3-Channel Quota.
 */
export const PublisherSessionBanner: React.FC<PublisherSessionBannerProps> = ({
  isAr,
  lang,
  publisher,
  publisherChannels = [],
  onSelectChannel,
  onAddChannel,
  onEditChannel,
  hasPendingProposal = false,
  onLogout,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const t = translations[effectiveLang] || translations.ar;
  const pDict = getPublisherDictionary(effectiveLang, isAr);
  const currentChannels = publisherChannels.length > 0 ? publisherChannels : [publisher];
  const canAddChannel = currentChannels.length < 3;
  const avatarSrc = publisher.avatar?.trim();
  const isVerified = publisher.status === 'VERIFIED';
  const statusBadgeClass = isVerified
    ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950'
    : publisher.status === 'PENDING'
    ? 'bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40'
    : publisher.status === 'SUSPENDED'
    ? 'bg-rose-100 text-rose-800 border border-rose-300 dark:bg-rose-500/20 dark:text-rose-300 dark:border-rose-500/40'
    : 'bg-stone-200 text-slate-700 border border-stone-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  const isSuspended = publisher.status === 'SUSPENDED';
  const statusLabel =
    publisher.status === 'PENDING'
      ? pDict.pendingBadge
      : publisher.status === 'VERIFIED'
      ? t.verifiedPublisher
      : publisher.status === 'SUSPENDED'
      ? pDict.statusSuspendedLabel
      : t.cardActivityDormant;
  const dotBgForStatus = (st: Publisher['status']) =>
    st === 'VERIFIED' ? 'bg-emerald-500' : st === 'PENDING' ? 'bg-amber-500' : st === 'SUSPENDED' ? 'bg-rose-500' : 'bg-slate-400';
  const dotBgClass = dotBgForStatus(publisher.status);
  const formattedJoinedDate = (() => {
    if (!publisher.joinedDate) return '';
    const d = new Date(publisher.joinedDate);
    if (Number.isNaN(d.getTime())) return publisher.joinedDate.slice(0, 10);
    return d.toLocaleDateString(effectiveLang, { year: 'numeric', month: '2-digit', day: '2-digit' });
  })();

  return (
    <div
      id="publisher-active-session-banner"
      className="bg-white dark:bg-slate-900/95 border border-emerald-300 dark:border-emerald-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-md dark:shadow-xl animate-fade-in relative overflow-hidden"
    >
      {/* Upper Control Bar: Identity + Metrics + Actions */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Publisher Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            {avatarSrc ? (
              <img
                src={avatarSrc}
                alt={publisher.name}
                className="w-12 h-12 rounded-xl object-cover border-2 border-emerald-400 dark:border-emerald-500/50 shadow-md"
              />
            ) : (
              <div
                aria-label={publisher.name}
                className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/90 border-2 border-emerald-300 dark:border-emerald-500/50 shadow-md flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-black text-base"
              >
                <ShieldCheck className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            )}
            <span className={`absolute -bottom-1 -end-1 w-4 h-4 rounded-full ${dotBgClass} border-2 border-white dark:border-slate-900 flex items-center justify-center`}>
              {isVerified && (
                <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-slate-950 animate-ping" />
              )}
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/90 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-500/30">
                {pDict.verifiedSessionBadge}
              </span>
              <span className={`text-[10px] px-2 py-0.5 rounded-md font-black ${statusBadgeClass}`}>
                {statusLabel}
              </span>
              <span className="text-[10px] bg-[#FAF8F4] dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-500/30 flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>{publisher.verificationLevel}</span>
              </span>
            </div>
            <h4 className="font-black text-slate-900 dark:text-white text-base truncate flex items-center gap-2">
              <span>{publisher.name}</span>
              <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400 bg-[#F4EFE6] dark:bg-slate-800 px-2 py-0.5 rounded">
                {publisher.platform}
              </span>
            </h4>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {publisher.location}
              {formattedJoinedDate ? ` • ${t.joinedDateLabel} ${formattedJoinedDate}` : ''}
            </p>
          </div>
        </div>

        {/* Real-time Metrics & Actions */}
        <div className="flex items-center gap-3 flex-wrap lg:justify-end w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-stone-200 dark:border-slate-800">
          <div className="flex items-center gap-2 bg-[#FAF8F4] dark:bg-slate-950/80 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-slate-800 text-xs">
            <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="text-slate-600 dark:text-slate-400">{t.fairScoreMetricLabel}</span>
            <span className="font-mono font-black text-amber-700 dark:text-amber-300">{publisher.fairScore ?? '—'}/100</span>
          </div>

          <div className="flex items-center gap-2 bg-[#FAF8F4] dark:bg-slate-950/80 px-3 py-1.5 rounded-xl border border-stone-200 dark:border-slate-800 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span className="text-slate-600 dark:text-slate-400">{t.trustScoreMetricLabel}</span>
            <span className="font-mono font-black text-emerald-700 dark:text-emerald-400">{publisher.trustScore ?? '—'}/100</span>
          </div>

          {onEditChannel && (
            <button
              type="button"
              disabled={isSuspended}
              title={isSuspended ? pDict.suspendedActionsDisabledNotice : undefined}
              onClick={onEditChannel}
              className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 dark:border-emerald-500/40 dark:text-emerald-300 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[36px] flex items-center gap-1.5"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>{pDict.editChannelBtn}</span>
              {hasPendingProposal && (
                <span className="inline-flex items-center gap-1 text-[10px] bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 px-1.5 py-0.5 rounded-md">
                  <Clock className="w-2.5 h-2.5" />
                  <span>{pDict.pendingBadge}</span>
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 dark:bg-rose-950/60 dark:hover:bg-rose-900/70 dark:border-rose-500/40 dark:text-rose-200 transition cursor-pointer min-h-[36px] flex items-center gap-1.5"
            title={pDict.logoutTooltip}
          >
            <LogOut className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>{t.logoutBtn}</span>
          </button>
          <HelpTooltip id="cqm-pub-session-btn" helpKey="pubSession" lang={effectiveLang} accent="emerald" />
        </div>
      </div>

      {/* Lower Channel Portfolio & Switcher Bar (Anti-Farming 3-Channel Quota) */}
      <div className="bg-[#FAF8F4] dark:bg-slate-950/90 border border-stone-200 dark:border-slate-800/80 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
            <Radio className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{t.registeredChannelsQuotaLabel}</span>
            <span className="text-[11px] font-mono font-bold text-emerald-700 dark:text-emerald-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-stone-200 dark:border-slate-700">
              {currentChannels.length}/3 {pDict.channelsCountUnit}
            </span>
          </div>

          {/* Switcher Chips */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {currentChannels.map((ch) => {
              const isSelected = ch.id === publisher.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChannel?.(ch)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/50 shadow-sm'
                      : 'bg-white text-slate-600 hover:text-slate-900 border-stone-200 hover:border-stone-300 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-white dark:border-slate-800 dark:hover:border-slate-700'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${dotBgForStatus(ch.status)}`} />
                  <span className="truncate max-w-[120px]">{ch.name}</span>
                  <span className="text-[10px] font-mono text-slate-500">({ch.platform})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Add Channel Button (Subject to Quota) */}
        {canAddChannel && onAddChannel && (
          <button
            type="button"
            disabled={isSuspended}
            title={isSuspended ? pDict.suspendedActionsDisabledNotice : undefined}
            onClick={onAddChannel}
            className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 hover:border-emerald-400 dark:bg-emerald-600/20 dark:hover:bg-emerald-600/30 dark:text-emerald-300 dark:border-emerald-500/40 dark:hover:border-emerald-400 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addNewChannelBtn}</span>
          </button>
        )}
      </div>

      {isSuspended && (
        <p
          role="status"
          className="text-[11px] font-bold text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-500/40 rounded-xl px-3 py-2"
        >
          {pDict.suspendedActionsDisabledNotice}
        </p>
      )}
    </div>
  );
};

PublisherSessionBanner.displayName = 'PublisherSessionBanner';
