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
import { getPublisherDictionary } from '../../lib/i18n/publisher';
import type { OwnerDevSectorTarget } from '../../services/publisherDevProfiles';

interface PublisherOwnerDevModalProps {
  isAr: boolean;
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
  const pDict = getPublisherDictionary(lang, isAr);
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
        'bg-gradient-to-r from-amber-950/70 to-slate-950 border-amber-500/45 hover:border-amber-400',
      iconBoxClass: 'bg-amber-500/20 border border-amber-500/40 text-amber-300',
      titleClass: 'text-amber-300',
      tagClass: 'text-amber-400',
    },
    {
      sector: 'CONTENT_SUPPORTER',
      numberBadge: '2',
      title: pDict.devSupporterTitle,
      desc: pDict.devSupporterDesc,
      tag: 'CONTENT SUPPORTER',
      Icon: Sparkles,
      cardClass:
        'bg-gradient-to-r from-indigo-950/60 to-slate-950 border-indigo-500/45 hover:border-indigo-400',
      iconBoxClass: 'bg-indigo-500/20 border border-indigo-500/40 text-indigo-300',
      titleClass: 'text-indigo-300',
      tagClass: 'text-indigo-400',
    },
    {
      sector: 'PUBLISHER',
      numberBadge: '3',
      title: pDict.devPublisherTitle,
      desc: pDict.devPublisherDesc,
      tag: 'PUBLISHER PORTAL',
      Icon: FileText,
      cardClass:
        'bg-gradient-to-r from-emerald-950/60 to-slate-950 border-emerald-500/45 hover:border-emerald-400',
      iconBoxClass: 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300',
      titleClass: 'text-emerald-300',
      tagClass: 'text-emerald-400',
    },
    {
      sector: 'ADMIN',
      numberBadge: '4',
      title: pDict.devAdminTitle,
      desc: pDict.devAdminDesc,
      tag: 'ADMIN CONTROL',
      Icon: ShieldAlert,
      cardClass:
        'bg-gradient-to-r from-rose-950/70 to-slate-950 border-rose-500/50 hover:border-rose-400',
      iconBoxClass: 'bg-rose-500/20 border border-rose-500/40 text-rose-300',
      titleClass: 'text-rose-300',
      tagClass: 'text-rose-400',
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={pDict.devModalTitle}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) onClose();
      }}
    >
      <div className="bg-slate-900 border border-amber-500/40 rounded-2xl sm:rounded-3xl p-4 sm:p-5 max-w-lg w-full space-y-3.5 shadow-2xl text-slate-200 relative overflow-hidden">
        {/* Top Amber Accent Bar */}
        <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-amber-500 via-yellow-400 to-rose-500" />

        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-950 border border-amber-500/40 text-amber-400 shrink-0">
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-white flex items-center gap-2 flex-wrap">
                <span>{pDict.devModalTitle}</span>
                <span className="text-[9px] bg-amber-500 text-slate-950 font-black px-1.5 py-0.5 rounded font-mono">
                  TEMP DEV
                </span>
              </h3>
              <p className="text-[11px] text-slate-400 truncate">{pDict.devModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            aria-label={pDict.closeBtnLabel}
            className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer shrink-0 disabled:opacity-50"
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
                  className={`w-full p-3 rounded-xl sm:rounded-2xl border text-start transition cursor-pointer group flex items-center gap-3 shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-wait min-h-[56px] ${cardClass}`}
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
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-slate-900/90 border border-slate-700 text-[10px] font-mono text-white shrink-0">
                          {numberBadge}
                        </span>
                        <span className="truncate">{title}</span>
                      </h4>
                      <span className={`text-[9px] font-mono font-bold shrink-0 hidden sm:inline ${tagClass}`}>
                        {tag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{desc}</p>
                  </div>
                </button>
              );
            }
          )}
        </div>

        {/* Temporary Tool Removal Notice */}
        <div className="p-2 bg-slate-950 rounded-xl border border-slate-800 text-[10px] text-slate-400 font-mono text-center">
          {pDict.devModalNotice}
        </div>
      </div>
    </div>
  );
};
