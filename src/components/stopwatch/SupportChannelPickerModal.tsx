import React from 'react';
import { Check, Search, Target, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Language, Publisher } from '../../types';
import { CONTINENTS } from '../../lib/geoData';
import { isRTL } from '../../lib/i18n';
import { resolveUiLang, formatI18nTemplate } from '../../lib/i18n/bundles/bundle3a';
import { getLocalizedContinentLabel } from '../../lib/i18n/publisher';
import { getBundle3cCore } from '../../lib/i18n/bundles/bundle3c/coreResolvers';

interface SupportChannelPickerModalProps {
  isOpen: boolean;
  lang?: Language;
  isAr?: boolean;
  restrictToSupportedOnly: boolean;
  availableChannelsCount: number;
  filteredChannels: Publisher[];
  selectedPublisher: Publisher | null;
  channelSearchQuery: string;
  selectedContinent: string;
  onSearchChange: (q: string) => void;
  onSelectContinent: (code: string) => void;
  onSelectPublisher: (pub: Publisher) => void;
  onClose: () => void;
}

export const SupportChannelPickerModal: React.FC<SupportChannelPickerModalProps> = React.memo(({
  isOpen,
  lang,
  isAr,
  restrictToSupportedOnly,
  availableChannelsCount,
  filteredChannels,
  selectedPublisher,
  channelSearchQuery,
  selectedContinent,
  onSearchChange,
  onSelectContinent,
  onSelectPublisher,
  onClose,
}) => {
  const resolvedLang = resolveUiLang(lang, isAr);
  const rtl = isRTL(resolvedLang);
  const c = getBundle3cCore(resolvedLang);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 dark:bg-slate-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            className="bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            dir={rtl ? 'rtl' : 'ltr'}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-stone-200 dark:border-slate-800 flex items-center justify-between bg-[#FAF8F4] dark:bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-base font-black text-slate-900 dark:text-white">
                    {restrictToSupportedOnly ? c.swPickerTitleSupported : c.swPickerTitleAll}
                  </h3>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                    {restrictToSupportedOnly ? c.swPickerDescSupported : c.swPickerDescAll}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 transition cursor-pointer"
                aria-label={c.swPickerCloseBtn}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-4 border-b border-stone-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={channelSearchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={restrictToSupportedOnly ? c.swPickerSearchSupported : c.swPickerSearchAll}
                  className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-300 dark:border-slate-700 focus:border-emerald-500 rounded-xl ps-9 pe-8 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 outline-none transition"
                />
                {channelSearchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    aria-label={c.swPickerCloseBtn}
                    className="absolute end-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Regional Pills inside Modal */}
            <div className="px-4 py-2 bg-[#F4EFE6] dark:bg-slate-950/60 border-b border-stone-200 dark:border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px]">
              <span className="text-slate-600 dark:text-slate-500 font-bold me-1">{c.swPickerRegionLabel}</span>
              <button
                type="button"
                onClick={() => onSelectContinent('ALL')}
                className={`px-2 py-0.5 rounded-md font-bold transition whitespace-nowrap cursor-pointer ${
                  selectedContinent === 'ALL'
                    ? 'bg-[#7030A0] text-white'
                    : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                }`}
              >
                🌐 {c.swPickerAllRegions}
              </button>
              {CONTINENTS.map((cont) => (
                <button
                  key={cont.code}
                  type="button"
                  onClick={() => onSelectContinent(cont.code)}
                  className={`px-2 py-0.5 rounded-md font-bold transition whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                    selectedContinent === cont.code
                      ? 'bg-[#7030A0] text-white'
                      : 'bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50'
                  }`}
                >
                  <span>{cont.icon}</span>
                  <span>{getLocalizedContinentLabel(cont.code, resolvedLang)}</span>
                </button>
              ))}
            </div>

            {/* Channels List */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1 divide-y divide-stone-200/70 dark:divide-slate-800/40">
              {filteredChannels.length === 0 ? (
                <div className="text-center py-8 text-slate-600 dark:text-slate-400 space-y-1">
                  <p className="text-xs font-semibold">
                    {restrictToSupportedOnly && availableChannelsCount === 0
                      ? c.swPickerEmptySupportedTitle
                      : c.swPickerEmptySearchTitle}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {restrictToSupportedOnly && availableChannelsCount === 0
                      ? c.swPickerEmptySupportedDesc
                      : c.swPickerEmptySearchDesc}
                  </p>
                </div>
              ) : (
                filteredChannels.map((pub) => {
                  const isSelected = selectedPublisher?.id === pub.id;
                  return (
                    <div
                      key={pub.id}
                      onClick={() => {
                        onSelectPublisher(pub);
                        onClose();
                      }}
                      className={`pt-2.5 first:pt-0 flex items-center justify-between gap-3 p-3 rounded-xl cursor-pointer transition ${
                        isSelected
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/50'
                          : 'hover:bg-[#FAF8F4] dark:hover:bg-slate-800/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {pub.avatar?.trim() ? (
                          <img
                            src={pub.avatar}
                            alt={pub.name}
                            className="w-10 h-10 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div
                            role="img"
                            aria-label={pub.name}
                            className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-stone-200 dark:border-slate-700 flex items-center justify-center text-emerald-700 dark:text-emerald-300 shrink-0"
                          >
                            <Target className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {pub.name}
                            </h4>
                            <span className="text-[9px] font-mono bg-emerald-50 dark:bg-slate-800 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-200 dark:border-emerald-500/20">
                              {pub.platform}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-600 dark:text-slate-400 truncate block">
                            {pub.location || pub.category}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 dark:bg-emerald-500 text-white dark:text-slate-950 rounded-lg text-[10px] font-black">
                            <Check className="w-3 h-3" />
                            <span>{c.swPickerSelected}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="px-3 py-1 bg-[#70AD47] hover:bg-[#7030A0] text-slate-950 hover:text-white border border-[#5E9639]/60 dark:border-[#7FBC56]/50 hover:border-[#7030A0] rounded-lg text-[11px] font-bold transition cursor-pointer"
                          >
                            {c.swPickerSelect}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-stone-200 dark:border-slate-800 bg-[#FAF8F4] dark:bg-slate-950/50 flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-400 text-[11px]">
                {formatI18nTemplate(
                  restrictToSupportedOnly ? c.swPickerFooterSupportedTpl : c.swPickerFooterAllTpl,
                  { count: availableChannelsCount }
                )}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-[#70AD47] hover:bg-[#5E9639] dark:hover:bg-[#7FBC56] text-slate-950 border border-[#5E9639]/60 dark:border-[#7FBC56]/50 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                {c.swPickerCloseBtn}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});

SupportChannelPickerModal.displayName = 'SupportChannelPickerModal';
