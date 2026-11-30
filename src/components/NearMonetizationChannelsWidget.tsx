import React from 'react';
import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import { motion } from 'motion/react';

import { Publisher, Language } from '../types';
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
  const isAr = lang === 'ar';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;

  // Filter channels using sovereign hook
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
      className="bg-slate-900/90 border border-amber-500/30 rounded-3xl p-6 sm:p-8 space-y-5 relative overflow-hidden"
      dir={isAr ? 'rtl' : 'ltr'}
    >
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 text-amber-300 text-xs font-bold border border-amber-500/30">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>{isAr ? 'فرصة الأثر الحاسم' : 'Decisive Impact Opportunity'}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white tracking-tight pt-1">
            {isAr ? 'الأقرب لتحقيق شروط الربح المباشر (Closest to Monetization)' : 'Channels Near Monetization Threshold'}
          </h3>
          <p className="text-xs text-slate-400 font-medium max-w-2xl">
            {isAr
              ? 'تضم هذه القائمة الناشرين الذين شارفوا على استيفاء شروط الربح المباشر من منصاتهم (مثل 1,000 مشترك أو 4,000 ساعة مشاهدة). دعمك البسيط الآن يفتح لهم باب دخل دائم.'
              : 'Creators who are nearly eligible for direct ad revenue on YouTube, TikTok, or Rumble.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-amber-400 font-mono font-bold bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/20">
            {nearChannels.length} {isAr ? 'قنوات تحتاج لمساتك الأخيرة' : 'Channels Need Final Boost'}
          </span>
          {onNavigateToNearMonetizationInCore && (
            <button
              type="button"
              onClick={onNavigateToNearMonetizationInCore}
              className="px-3 py-1.5 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-xs rounded-xl border border-amber-500/30 transition flex items-center gap-1.5 cursor-pointer"
            >
              <span>{isAr ? 'عرض الكل في المنصة الأساسية' : 'View All in Core'}</span>
              <ArrowIcon className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Grid of Near Monetization Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {nearChannels.map((pub) => (
          <UnifiedPublisherCard
            key={pub.id}
            variant="compact-near-monetization"
            publisher={pub}
            lang={lang}
            isAr={isAr}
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
