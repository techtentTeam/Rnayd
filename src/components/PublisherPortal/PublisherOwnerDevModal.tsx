import React, { useEffect } from 'react';
import {
  Crown,
  FileText,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { Language } from '../../types';
import { getPublisherDictionary, resolvePublisherLang } from '../../lib/i18n/publisher';
import type { OwnerDevSectorTarget } from '../../services/publisherDevProfiles';

interface PublisherOwnerDevModalProps {
  isAr?: boolean;
  lang?: Language;
  loadingSector?: OwnerDevSectorTarget | null;
  onClose: () => void;
  onSelectSector: (sector: OwnerDevSectorTarget) => void;
}

export const PublisherOwnerDevModal: React.FC<PublisherOwnerDevModalProps> = ({
  isAr,
  lang,
  loadingSector = null,
  onClose,
  onSelectSector,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang);
  const isBusy = loadingSector !== null;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isBusy, onClose]);

  const sectorButtons: Array<{
    sector: OwnerDevSectorTarget;
    numberBadge: string;
    title: string;
    desc: string;
    tag: string;
    Icon: React.ComponentType<{ className?: string }>;
    cardClass: string;
    iconBoxClass: string;
    titleClass: string;
    tagClass: string;
  }> = [
    {
      sector: 'ADOPTER',
      numberBadge: '1',
      title: pDict.devAdopterTitle,
      desc: pDict.devAdopterDesc,
      tag: 'SUPPORTER / ADOPTER',
      Icon: ShieldCheck,
      cardClass:
        'bg-gradient-to-r from-amber-50 to-white border-amber-300 hover:border-amber-400 dark:from-amber-950/70 dark:to-slate-950 dark:border-amber-500/45 dark:hover:border-amber-400',
      iconBoxClass: 'bg-amber-100 border border-amber-300 text-amber-700 dark:bg-amber-500/20 dark:border-amber-500/40 dark:text-amber-300',
      titleClass: 'text-amber-800 dark:text-amber-300',
      tagClass: 'text-amber-700 dark:text-amber-400',
    },
    {
      sector: 'CONTENT_SUPPORTER',
      numberBadge: '2',
      title: pDict.devSupporterTitle,
      desc: pDict.devSupporterDesc,
      tag: 'CONTENT SUPPORTER',
      Icon: Sparkles,
      cardClass:
        'bg-gradient-to-r from-indigo-50 to-white border-indigo-300 hover:border-indigo-400 dark:from-indigo-950/60 dark:to-slate-950 dark:border-indigo-500/45 dark:hover:border-indigo-400',
      iconBoxClass: 'bg-indigo-100 border border-indigo-300 text-indigo-700 dark:bg-indigo-500/20 dark:border-indigo-500/40 dark:text-indigo-300',
      titleClass: 'text-indigo-800 dark:text-indigo-300',
      tagClass: 'text-indigo-700 dark:text-indigo-400',
    },
    {
      sector: 'PUBLISHER',
      numberBadge: '3',
      title: pDict.devPublisherTitle,
      desc: pDict.devPublisherDesc,
      tag: 'PUBLISHER PORTAL',
      Icon: FileText,
      cardClass:
        'bg-gradient-to-r from-emerald-50 to-white border-emerald-300 hover:border-emerald-400 dark:from-emerald-950/60 dark:to-slate-950 dark:border-emerald-500/45 dark:hover:border-emerald-400',
      iconBoxClass: 'bg-emerald-100 border border-emerald-300 text-emerald-700 dark:bg-emerald-500/20 dark:border-emerald-500/40 dark:text-emerald-300',
      titleClass: 'text-emerald-800 dark:text-emerald-300',
      tagClass: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      sector: 'ADMIN',
      numberBadge: '4',
      title: pDict.devAdminTitle,
      desc: pDict.devAdminDesc,
      tag: 'ADMIN CONTROL',
      Icon: ShieldAlert,
      cardClass:
        'bg-gradient-to-r from-rose-50 to-white border-rose-300 hover:border-rose-400 dark:from-rose-950/70 dark:to-slate-950 dark:border-rose-500/50 dark:hover:border-rose-400',
      iconBoxClass: 'bg-rose-100 border border-rose-300 text-rose-700 dark:bg-rose-500/20 dark:border-rose-500/40 dark:text-rose-300',
      titleClass: 'text-rose-800 dark:text-rose-300',
      tagClass: 'text-rose-700 dark:text-rose-400',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pDict.devModalTitle}
      className="fixed inset-0 z-50 bg-slate-900/50 dark:bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
    >
      <div className="bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-500/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 max-w-lg w-full space-y-3.5 shadow-2xl text-slate-800 dark:text-slate-200 relative overflow-hidden">
        {/* Top Amber Accent Bar */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 dark:border-slate-800 pb-2.5 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-300 dark:border-amber-500/40 text-amber-600 dark:text-amber-400 shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                <span>{pDict.devModalTitle}</span>
                <span className="text-[9px] bg-amber-400 dark:bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded font-mono">
                  TEMP DEV
                </span>
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">{pDict.devModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label={pDict.closeBtnLabel}
            className="p-1.5 rounded-xl bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] border border-[#5E9639]/60 dark:border-[#7FBC56]/50 text-slate-950 transition cursor-pointer shrink-0 disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 4 Direct Sector Entry Buttons */}
        <div className="space-y-2">
          {sectorButtons.map(
            ({
              sector,
              numberBadge,
              title,
              desc,
              tag,
              Icon,
              cardClass,
              iconBoxClass,
              titleClass,
              tagClass,
            }) => {
              const isSectorLoading = loadingSector === sector;
              return (
                <button
                  key={sector}
                  type="button"
                  disabled={isBusy}
                  onClick={() => onSelectSector(sector)}
                  className={`w-full p-3 rounded-xl sm:rounded-2xl border text-start transition cursor-pointer group flex items-center gap-3 shadow-sm dark:shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-wait min-h-[56px] ${cardClass}`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-black shrink-0 transition group-hover:scale-105 ${iconBoxClass}`}
                  >
                    {isSectorLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className={`text-xs sm:text-sm font-black flex items-center gap-1.5 ${titleClass}`}>
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-white dark:bg-slate-900/90 border border-stone-200 dark:border-slate-700 text-[10px] font-mono text-slate-900 dark:text-white shrink-0">
                          {numberBadge}
                        </span>
                        <span className="truncate">{title}</span>
                      </h4>
                      <span className={`text-[9px] font-mono font-bold shrink-0 hidden sm:inline ${tagClass}`}>
                        {tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">{desc}</p>
                  </div>
                </button>
              );
            }
          )}
        </div>

        {/* Temporary Tool Removal Notice */}
        <div className="p-2 bg-[#FAF8F4] dark:bg-slate-950 rounded-xl border border-stone-200 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-400 font-mono text-center">
          {pDict.devModalNotice}
        </div>
      </div>
    </div>
  );
};
