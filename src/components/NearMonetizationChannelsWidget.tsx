import React from 'react';
import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { Publisher, Language } from '../types';
import { isRTL } from '../lib/i18n';
import { getBundle3cCore } from '../lib/i18n/bundles/bundle3c/coreResolvers';
import { useNearMonetizationChannels } from '../hooks/useNearMonetizationChannels';
import { UnifiedPublisherCard } from './UnifiedPublisherCard';
import { normalizeChannelId } from '../lib/supporterStorageSync';

interface NearMonetizationChannelsWidgetProps {
  publishers: Publisher[];
  lang: Language;
  onOpenPublisherLink: (pub: Publisher) => void;
  onNavigateToNearMonetizationInCore?: () => void;
  onViewPublisherInCore?: (pubId: string) => void;
  supportedChannelIds?: string[];
  onToggleSupport?: (publisherId: string) => void;
}

export const NearMonetizationChannelsWidget: React.FC<NearMonetizationChannelsWidgetProps> = ({
  publishers,
  lang,
  onOpenPublisherLink,
  onNavigateToNearMonetizationInCore,
  onViewPublisherInCore,
  supportedChannelIds = [],
  onToggleSupport,
}) => {
  const rtl = isRTL(lang);
  const c = getBundle3cCore(lang);
  const ArrowIcon = rtl ? ArrowLeft : ArrowRight;

  const nearChannels = useNearMonetizationChannels(publishers);
  const supportedSet = React.useMemo(
    () => new Set(supportedChannelIds.map((id) => normalizeChannelId(id))),
    [supportedChannelIds]
  );

  if (nearChannels.length === 0) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="bg-white dark:bg-slate-900/90 border border-amber-200 dark:border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden text-start shadow-sm dark:shadow-none"
      dir={rtl ? 'rtl' : 'ltr'}
    >
      <div className="absolute top-0 end-0 w-72 h-72 bg-amber-300/20 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold border border-amber-200 dark:border-amber-500/30">
            <Flame className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>{c.nmBadge}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight pt-1">
            {c.nmTitle}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 font-medium max-w-2xl">{c.nmDesc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-amber-800 dark:text-amber-400 font-mono font-bold bg-amber-50 dark:bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-200 dark:border-amber-500/20">
            {nearChannels.length} {c.nmCountSuffix}
          </span>
          {onNavigateToNearMonetizationInCore && (
            <button
              type="button"
              onClick={onNavigateToNearMonetizationInCore}
              className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 dark:bg-amber-500/15 dark:hover:bg-amber-500/25 text-amber-900 dark:text-amber-300 font-bold text-xs rounded-xl border border-amber-300 dark:border-amber-500/30 transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>{c.nmViewAllBtn}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {nearChannels.map((pub) => (
          <UnifiedPublisherCard
            key={pub.id}
            variant="compact-near-monetization"
            publisher={pub}
            lang={lang}
            isSupported={supportedSet.has(normalizeChannelId(pub.id))}
            onSupportChannel={onToggleSupport}
            onOpenPublisherLink={onOpenPublisherLink}
            onViewPublisherInCore={onViewPublisherInCore}
          />
        ))}
      </div>
    </motion.section>
  );
};
