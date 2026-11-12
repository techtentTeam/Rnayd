import React from 'react';
import { Check, Search, Target, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Publisher } from '../../types';
import { CONTINENTS } from '../../lib/geoData';

interface SupportChannelPickerModalProps {
  isOpen: boolean;
  isAr: boolean;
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
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2 }}
            className="bg-slate-900 border border-emerald-500/40 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
            dir={isAr ? 'rtl' : 'ltr'}
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <Target className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <h3 className="text-base font-black text-white">
                    {restrictToSupportedOnly
                      ? (isAr ? 'اختيار قناة من قنواتك المدعومة' : 'Select from Your Supported Channels')
                      : (isAr ? 'اختيار القناة المستهدفة (كافة فئات الدليل الإنساني)' : 'Select Target Channel (All Categories)')}
                  </h3>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {restrictToSupportedOnly
                      ? (isAr ? 'تنحصر القائمة في القنوات التي تقوم بكفالتها ودعمها شخصياً' : 'Restricted strictly to channels you actively support')
                      : (isAr ? 'اختيار حر ومفتوح من جميع الفئات والمبادرات الإنسانية التي تحتاج إلى دعم' : 'Open selection across all humanitarian categories')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Bar */}
            <div className="p-4 border-b border-slate-800 bg-slate-900">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={channelSearchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={
                    restrictToSupportedOnly
                      ? (isAr ? 'ابحث في قنواتك المدعومة بالاسم أو المنصة...' : 'Search your supported channels...')
                      : (isAr ? 'ابحث في كافة الفئات بالاسم أو المنصة أو البلد...' : 'Search all categories by channel, platform, country...')
                  }
                  className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-xl pr-9 pl-3 py-2 text-xs text-white placeholder-slate-500 outline-none transition"
                />
                {channelSearchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Regional Pills inside Modal */}
            <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none text-[10px]">
              <span className="text-slate-500 font-bold ml-1">{isAr ? 'الإقليم:' : 'Region:'}</span>
              <button
                type="button"
                onClick={() => onSelectContinent('ALL')}
                className={`px-2 py-0.5 rounded-md font-bold transition whitespace-nowrap cursor-pointer ${
                  selectedContinent === 'ALL'
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                🌐 {isAr ? 'الكل' : 'All'}
              </button>
              {CONTINENTS.map((cont) => (
                <button
                  key={cont.code}
                  type="button"
                  onClick={() => onSelectContinent(cont.code)}
                  className={`px-2 py-0.5 rounded-md font-bold transition whitespace-nowrap flex items-center gap-1 cursor-pointer ${
                    selectedContinent === cont.code
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>{cont.icon}</span>
                  <span>{isAr ? cont.nameAr : cont.nameEn}</span>
                </button>
              ))}
            </div>

            {/* Channels List */}
            <div className="p-4 overflow-y-auto space-y-2.5 flex-1 divide-y divide-slate-800/40">
              {filteredChannels.length === 0 ? (
                <div className="text-center py-8 text-slate-400 space-y-1">
                  <p className="text-xs font-semibold">
                    {restrictToSupportedOnly && availableChannelsCount === 0
                      ? (isAr ? 'لم تقم بكفالة أي قناة بعد' : 'No supported channels yet')
                      : (isAr ? 'لا توجد قنوات تطابق البحث' : 'No channels match your search')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {restrictToSupportedOnly && availableChannelsCount === 0
                      ? (isAr ? 'قم بكفالة قنوات من القائمة المقترحة بالأسفل لتظهر لك هنا' : 'Adopt channels below to list them here')
                      : (isAr ? 'جرب البحث باسم منصة أخرى أو كلمة أخرى' : 'Try searching for another platform or keyword')}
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
                          ? 'bg-emerald-950/60 border border-emerald-500/50'
                          : 'hover:bg-slate-800/60 border border-transparent'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={pub.avatar}
                          alt={pub.name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="text-xs font-bold text-white truncate">
                              {pub.name}
                            </h4>
                            <span className="text-[9px] font-mono bg-slate-800 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-500/20">
                              {pub.platform}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 truncate block">
                            {pub.location || pub.category}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 flex items-center gap-2">
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-500 text-slate-950 rounded-lg text-[10px] font-black">
                            <Check className="w-3 h-3" />
                            <span>{isAr ? 'محددة' : 'Selected'}</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="px-3 py-1 bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white rounded-lg text-[11px] font-bold transition cursor-pointer"
                          >
                            {isAr ? 'اختيار' : 'Select'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between text-xs">
              <span className="text-slate-400 text-[11px]">
                {restrictToSupportedOnly
                  ? (isAr ? `${availableChannelsCount} قناة مكفولة في قائمتك الخاصة` : `${availableChannelsCount} supported channels in your list`)
                  : (isAr ? `${availableChannelsCount} قناة متاحة في كافة فئات الدليل الإنساني` : `${availableChannelsCount} channels available across all categories`)}
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-750 text-slate-300 font-bold rounded-xl text-xs transition cursor-pointer"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
});

SupportChannelPickerModal.displayName = 'SupportChannelPickerModal';
