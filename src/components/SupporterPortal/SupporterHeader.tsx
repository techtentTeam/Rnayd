import React from 'react';
import { Crown, Eye, EyeOff, FileCheck2, HeartHandshake, LogOut, Radio, ShieldCheck } from 'lucide-react';

import { SupporterProfileData } from './supporterMockData';
import { Publisher, isGodfatherSponsorship } from '../../types';
import { eventBus } from '../../services/eventBus';
import { HelpTooltip } from '../common/HelpTooltip';

interface SupporterHeaderProps {
  supporterProfile: SupporterProfileData;
  sponsoredPublishers?: Publisher[];
  isGhostMode: boolean;
  isLoggedIn: boolean;
  isAr: boolean;
  onToggleGhostMode: () => void;
  onToggleLogin: () => void;
  onLogout?: () => void;
  onOpenConceptGuide?: () => void;
}

export const SupporterHeader: React.FC<SupporterHeaderProps> = React.memo(({
  supporterProfile,
  sponsoredPublishers = [],
  isGhostMode,
  isLoggedIn,
  isAr,
  onToggleGhostMode,
  onToggleLogin,
  onLogout,
  onOpenConceptGuide,
}) => {
  const totalSponsoredCount = sponsoredPublishers.length || supporterProfile.sponsoredPublisherIds.length;
  
  // Calculate Godfather (full adoption) vs Guidance & Support channels using unified SSOT
  const godFatherCount = sponsoredPublishers.length > 0
    ? sponsoredPublishers.filter(isGodfatherSponsorship).length
    : (supporterProfile.sponsoredPublisherIds.length > 0 ? 1 : 0);
  const guidanceCount = Math.max(0, totalSponsoredCount - godFatherCount);

  return (
    <div
      id="supporter-header-card"
      className="supporter-dashboard-header w-full bg-gradient-to-r from-slate-900 via-amber-950/30 to-slate-950 border border-amber-500/30 rounded-xl sm:rounded-2xl p-2.5 sm:p-3.5 md:p-4 shadow-xl relative overflow-hidden transition-all"
    >
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-emerald-400 to-amber-500" />

      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 md:gap-4 w-full">
        {/* Account Profile Details - 100% Screen Real Estate Utilization */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 w-full lg:w-auto justify-between sm:justify-start min-w-0">
          <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 w-full">
            <div className="relative shrink-0">
              <img
                src={supporterProfile.avatar}
                alt={supporterProfile.name}
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full object-cover border-2 border-amber-400 shadow-md shrink-0"
              />
              <div className="absolute -bottom-1 -right-1 bg-slate-950 p-0.5 sm:p-1 rounded-full border border-amber-400">
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
              </div>
            </div>

            <div className="space-y-1 min-w-0 flex-1">
              <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base md:text-xl font-black text-white truncate max-w-[180px] sm:max-w-none">
                  {supporterProfile.name}
                </h2>
                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 text-[10px] sm:text-xs font-extrabold border border-amber-500/30 whitespace-nowrap">
                  {supporterProfile.verifiedTier}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-300 font-medium truncate">
                {supporterProfile.titleRole}
              </p>
              
              {/* Sponsorship Types & High-Density Oversight Metadata */}
              <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] text-slate-400 pt-0.5 flex-wrap">
                <span className="flex items-center gap-1 text-emerald-300 font-extrabold bg-emerald-500/15 px-2 py-0.5 rounded-md border border-emerald-500/30 whitespace-nowrap shadow-inner">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <Radio className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>
                    {isAr
                      ? `الكفالات: ${totalSponsoredCount}`
                      : `Active: ${totalSponsoredCount}`}
                  </span>
                </span>

                {/* Sponsorship Type: كفالة عراب */}
                <span className="text-amber-300 font-bold flex items-center gap-1 bg-amber-500/15 px-2 py-0.5 rounded-md border border-amber-500/30 whitespace-nowrap shadow-sm" title={isAr ? 'كفالة عراب (تبني كامل للقناة والقائمين عليها)' : 'Godfather Patronage (Full Adoption)'}>
                  <Crown className="w-3 h-3 text-amber-400 shrink-0" />
                  <span>
                    {isAr
                      ? `كفالة عراب (${godFatherCount})`
                      : `Godfather (${godFatherCount})`}
                  </span>
                </span>

                {/* Sponsorship Type: كفالة توجيه ودعم */}
                <span className="text-purple-300 font-bold flex items-center gap-1 bg-purple-500/15 px-2 py-0.5 rounded-md border border-purple-500/30 whitespace-nowrap shadow-sm" title={isAr ? 'كفالة توجيه ودعم (توفير إشراف ودعم انتشار ميداني)' : 'Guidance & Support Sponsorship'}>
                  <HeartHandshake className="w-3 h-3 text-purple-400 shrink-0" />
                  <span>
                    {isAr
                      ? `توجيه ودعم (${guidanceCount})`
                      : `Guidance (${guidanceCount})`}
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions & Ghost Mode Switch - High-Density Zero-Wasted-Pixel Grid */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 w-full lg:w-auto shrink-0 bg-slate-950/80 p-2 sm:p-2.5 rounded-lg sm:rounded-xl border border-slate-800">
          {/* Ghost Mode Toggle (Min 44px Touch Target) */}
          <div
            id="supporter-ghost-mode-card"
            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800/80 min-h-[44px] w-full sm:w-auto flex-1"
          >
            <div className="flex items-center gap-2 min-w-0">
              {isGhostMode ? (
                <EyeOff className="w-4 h-4 text-purple-400 shrink-0" />
              ) : (
                <Eye className="w-4 h-4 text-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-xs font-bold text-white flex items-center gap-1 whitespace-nowrap">
                  <span>{isAr ? 'وضعية الشبح' : 'Ghost Mode'}</span>
                </div>
                <p className="text-[10px] text-slate-400 truncate max-w-[140px] sm:max-w-[160px]">
                  {isGhostMode
                    ? (isAr ? 'الهوية مخفية' : 'Identity Hidden')
                    : (isAr ? 'كفيل معلن' : 'Public Sponsor')}
                </p>
              </div>
            </div>

            <button
              id="supporter-ghost-mode-toggle-btn"
              type="button"
              onClick={onToggleGhostMode}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[24px] ${
                isGhostMode ? 'bg-purple-600' : 'bg-slate-700'
              }`}
              title={isAr ? 'تبديل إخفاء/إشهار الهوية' : 'Toggle Identity Concealment'}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  isGhostMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Sovereign Auth & Covenant Controls - Zero Clutter & Pure Functional Separation */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-1.5 w-full sm:w-auto flex-1">
            <button
              id="supporter-covenant-btn"
              type="button"
              onClick={() => eventBus.publish('SECTOR_TAB_CHANGED', { to: 'celebrityCovenant' })}
              className="px-2.5 sm:px-3 py-2 rounded-lg sm:rounded-xl bg-gradient-to-r from-blue-900/50 via-slate-900 to-indigo-900/50 hover:from-blue-800/70 hover:to-indigo-800/70 text-blue-300 hover:text-white border border-blue-500/40 text-[11px] sm:text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer min-h-[44px] min-w-0 w-full sm:w-auto shrink-0 shadow-sm active:scale-95"
              title={isAr ? 'ميثاق الشرف والسيادة لقطاع المتبني والكفيل' : 'Sovereign Celebrity & Sponsor Covenant'}
            >
              <FileCheck2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">{isAr ? 'ميثاق الكفيل' : 'Covenant'}</span>
            </button>

            <button
              id="supporter-auth-toggle-btn"
              type="button"
              onClick={isLoggedIn ? (onLogout || onToggleLogin) : onToggleLogin}
              className={`flex items-center justify-center gap-1 text-[11px] sm:text-xs font-black px-2.5 sm:px-4 py-2 rounded-lg sm:rounded-xl border transition cursor-pointer min-h-[44px] min-w-0 w-full flex-1 shadow-sm active:scale-95 ${
                isLoggedIn
                  ? 'bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border-rose-500/50 hover:border-rose-400'
                  : 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-amber-950/40 text-emerald-300 border-emerald-500/50 hover:border-emerald-400'
              }`}
              title={
                isLoggedIn
                  ? (isAr ? 'تسجيل الخروج من قمرة الكفيل' : 'Sign Out of Sponsor Cockpit')
                  : (isAr ? 'تسجيل الدخول إلى قمرة الكفيل' : 'Sign In to Sponsor Cockpit')
              }
            >
              {isLoggedIn ? (
                <>
                  <LogOut className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                  <span className="truncate">{isAr ? 'تسجيل الخروج' : 'Sign Out'}</span>
                </>
              ) : (
                <>
                  <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">{isAr ? 'تسجيل الدخول' : 'Sign In'}</span>
                </>
              )}
            </button>

            <HelpTooltip id="cqm-sup-header-card-btn" helpKey="supHeaderCard" accent="amber" />
          </div>
        </div>
      </div>
    </div>
  );
});

SupporterHeader.displayName = 'SupporterHeader';
