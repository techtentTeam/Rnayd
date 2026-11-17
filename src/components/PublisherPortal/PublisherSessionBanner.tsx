import React from 'react';
import { Plus, ShieldCheck, TrendingUp, Radio } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { translations } from '../../lib/i18n';
import { HelpTooltip } from '../common/HelpTooltip';

interface PublisherSessionBannerProps {
  isAr: boolean;
  lang?: Language;
  publisher: Publisher;
  publisherChannels?: Publisher[];
  onSelectChannel?: (channel: Publisher) => void;
  onAddChannel?: () => void;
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
  lang = 'ar',
  publisher,
  publisherChannels = [],
  onSelectChannel,
  onAddChannel,
  onLogout,
}) => {
  const t = translations[lang] || translations.ar;
  const currentChannels = publisherChannels.length > 0 ? publisherChannels : [publisher];
  const canAddChannel = currentChannels.length < 3;

  return (
    <div
      id="publisher-active-session-banner"
      className="bg-slate-900/95 border border-emerald-500/40 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xl animate-fade-in relative overflow-hidden"
    >
      {/* Upper Control Bar: Identity + Metrics + Actions */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        {/* Publisher Identity */}
        <div className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <img
              src={publisher.avatar}
              alt={publisher.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-emerald-500/50 shadow-md"
            />
            <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-slate-900 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-slate-950 animate-ping" />
            </span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider bg-emerald-950/90 px-2 py-0.5 rounded-md border border-emerald-500/30">
                {isAr ? 'جلسة ناشر نشطة وموثقة' : 'Verified Publisher Session'}
              </span>
              <span className="text-[10px] bg-emerald-500 text-slate-950 px-2 py-0.5 rounded-md font-black">
                {publisher.status}
              </span>
              <span className="text-[10px] bg-slate-800 text-emerald-300 px-2 py-0.5 rounded-md border border-emerald-500/30 flex items-center gap-1 font-bold">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>{publisher.verificationLevel}</span>
              </span>
            </div>
            <h4 className="font-black text-white text-base truncate flex items-center gap-2">
              <span>{publisher.name}</span>
              <span className="text-xs font-mono font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                {publisher.platform}
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">
              {publisher.location} • {t.joinedDateLabel || (isAr ? 'تاريخ الانضمام:' : 'Joined:')} {publisher.joinedDate || '2026-01-01'}
            </p>
          </div>
        </div>

        {/* Real-time Metrics & Actions */}
        <div className="flex items-center gap-3 flex-wrap lg:justify-end w-full lg:w-auto pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-800">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <TrendingUp className="w-4 h-4 text-amber-400" />
            <span className="text-slate-400">{t.fairScoreMetricLabel || (isAr ? 'درجة العدالة:' : 'FairScore:')}</span>
            <span className="font-mono font-black text-amber-300">{publisher.fairScore}/100</span>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-400">{t.trustScoreMetricLabel || (isAr ? 'درجة الثقة:' : 'TrustScore:')}</span>
            <span className="font-mono font-black text-emerald-400">{publisher.trustScore || 85}/100</span>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition cursor-pointer min-h-[36px]"
          >
            {t.logoutBtn || (isAr ? 'تسجيل الخروج' : 'Logout')}
          </button>
          <HelpTooltip id="cqm-pub-session-btn" helpKey="pubSession" lang={lang} accent="emerald" />
        </div>
      </div>

      {/* Lower Channel Portfolio & Switcher Bar (Anti-Farming 3-Channel Quota) */}
      <div className="bg-slate-950/90 border border-slate-800/80 rounded-xl p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
            <Radio className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t.registeredChannelsQuotaLabel || (isAr ? 'قنوات المبادرة المسجلة:' : 'Registered Channels:')}</span>
            <span className="text-[11px] font-mono font-bold text-emerald-400 bg-slate-900 px-2 py-0.5 rounded-md border border-slate-700">
              {currentChannels.length}/3 {isAr ? 'قنوات' : 'channels'}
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
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-sm'
                      : 'bg-slate-900 text-slate-400 hover:text-white border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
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
            onClick={onAddChannel}
            className="px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/40 hover:border-emerald-400 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.addNewChannelBtn || (isAr ? 'إضافة قناة جديدة (حتى 3)' : 'Add Channel (Max 3)')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

PublisherSessionBanner.displayName = 'PublisherSessionBanner';
