import React, { useEffect, useMemo } from 'react';
import { CheckCircle2, MapPin, ShieldCheck, X } from 'lucide-react';
import { Language, Publisher } from '../../types';
import { getCategoryLabel, isRTL, translations } from '../../lib/i18n';
import { getCardUiLabels, getPublisherCardTooltips } from '../../lib/publisherCardTranslationGateway';
import {
  getContinentIcon,
  getCrisisNatureDefinition,
  getIndividualDomainDefinition,
  getVolunteerDomainDefinition,
} from '../../lib/geoData';
import { getPlatformIcon } from '../../lib/platformIcons';
import { unCrisisIntelligenceService } from '../../services/unCrisisIntelligenceService';
import { usePublisherCardAutoTranslation } from '../../hooks/usePublisherCardAutoTranslation';
import { OpportunityUnAlertBox } from './opportunity/OpportunityHeaderBadges';
import { OpportunityTaxonomyBadges } from './opportunity/OpportunityTaxonomyBadges';
import { OpportunityLifecycleBanner } from './opportunity/OpportunityLifecycleBanner';
import { OpportunityAdoptionBox } from './opportunity/OpportunityAdoptionBox';
import { OpportunityFooterActions } from './opportunity/OpportunityFooterActions';

export interface PublisherDetailsModalProps {
  publisher: Publisher | null;
  lang: Language;
  isAiUnRankingEnabled?: boolean;
  isSupported?: boolean;
  onClose: () => void;
  onOpenPublisher: (publisher: Publisher) => void;
  onSupportChannel: (publisherId: string) => void;
}

/**
 * On-demand publisher details dialog for CorePlatformView.
 * Keeps grid cards calm and uniform while preserving full verified metadata.
 */
export const PublisherDetailsModal: React.FC<PublisherDetailsModalProps> = React.memo(({
  publisher,
  lang,
  isAiUnRankingEnabled = false,
  isSupported = false,
  onClose,
  onOpenPublisher,
  onSupportChannel,
}) => {
  const rtl = isRTL(lang);
  const t = translations[lang] || translations.ar;

  useEffect(() => {
    if (!publisher) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [publisher, onClose]);

  if (!publisher) return null;

  return (
    <PublisherDetailsModalBody
      publisher={publisher}
      lang={lang}
      rtl={rtl}
      closeLabel={t.mobileNavCloseAria || t.cancel}
      isAiUnRankingEnabled={isAiUnRankingEnabled}
      isSupported={isSupported}
      onClose={onClose}
      onOpenPublisher={onOpenPublisher}
      onSupportChannel={onSupportChannel}
    />
  );
});

interface BodyProps {
  publisher: Publisher;
  lang: Language;
  rtl: boolean;
  closeLabel: string;
  isAiUnRankingEnabled: boolean;
  isSupported: boolean;
  onClose: () => void;
  onOpenPublisher: (publisher: Publisher) => void;
  onSupportChannel: (publisherId: string) => void;
}

const PublisherDetailsModalBody: React.FC<BodyProps> = ({
  publisher,
  lang,
  rtl,
  closeLabel,
  isAiUnRankingEnabled,
  isSupported,
  onClose,
  onOpenPublisher,
  onSupportChannel,
}) => {
  const cardTexts = usePublisherCardAutoTranslation(publisher, lang);
  const tooltips = useMemo(
    () => getPublisherCardTooltips(publisher, lang, isSupported),
    [publisher, lang, isSupported]
  );
  const uiLabels = useMemo(() => getCardUiLabels(lang), [lang]);
  const crisisDef = useMemo(() => getCrisisNatureDefinition(publisher.crisisNature), [publisher.crisisNature]);
  const continentIcon = useMemo(
    () => (publisher.continent ? getContinentIcon(publisher.continent) : '🌍'),
    [publisher.continent]
  );
  const volunteerDef = useMemo(
    () => (publisher.volunteerDomain ? getVolunteerDomainDefinition(publisher.volunteerDomain) : null),
    [publisher.volunteerDomain]
  );
  const individualContentDef = useMemo(
    () => (publisher.contentDomain ? getIndividualDomainDefinition(publisher.contentDomain) : null),
    [publisher.contentDomain]
  );
  const matchedAlert = useMemo(
    () => unCrisisIntelligenceService.getMatchedAlertForPublisher(publisher),
    [publisher]
  );

  return (
    <div
      dir={rtl ? 'rtl' : 'ltr'}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 dark:bg-slate-950/75 backdrop-blur-xs"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={cardTexts.name}
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-lg max-h-[88dvh] bg-white dark:bg-slate-900 border-t sm:border border-stone-200 dark:border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-4 pb-3 border-b border-stone-200/80 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {publisher.avatar?.trim() ? (
              <img
                src={publisher.avatar}
                alt={cardTexts.name}
                className="w-12 h-12 rounded-xl object-cover border border-stone-200 dark:border-slate-700 shrink-0"
              />
            ) : (
              <div
                role="img"
                aria-label={cardTexts.name}
                className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0"
              >
                <ShieldCheck className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <span className="truncate">{cardTexts.name}</span>
                {publisher.verificationLevel === 'PLATINUM' && (
                  <span title={tooltips.verificationTooltip} className="shrink-0">
                    <ShieldCheck className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  </span>
                )}
                {publisher.verificationLevel === 'GOLD' && (
                  <span title={tooltips.verificationTooltip} className="shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">{continentIcon} {cardTexts.location}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 shrink-0">
                  {getPlatformIcon(publisher.platform)}
                  <span>{publisher.platform}</span>
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 text-start">
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            {cardTexts.description}
          </p>

          <OpportunityLifecycleBanner publisher={publisher} lang={lang} />

          <OpportunityUnAlertBox
            publisherId={publisher.id}
            lang={lang}
            matchedAlert={matchedAlert}
          />

          <OpportunityTaxonomyBadges
            publisher={publisher}
            lang={lang}
            crisisDef={crisisDef}
            volunteerDef={volunteerDef}
            individualContentDef={individualContentDef}
            isAiUnRankingEnabled={isAiUnRankingEnabled}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 bg-[#FAF8F4] dark:bg-slate-950/70 px-3 py-2.5 rounded-xl border border-stone-200/80 dark:border-slate-800/70">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {getCategoryLabel(publisher.category, lang)}
            </span>
            <div className="flex items-center gap-3 font-mono">
              <span>
                {uiLabels.visitsLabel}: <strong className="text-slate-900 dark:text-white">{publisher.totalVisitsFromPlatform.toLocaleString()}</strong>
              </span>
              <span>
                {uiLabels.fairScoreLabel}: <strong className="text-emerald-700 dark:text-emerald-400">{publisher.fairScore ?? 50}/100</strong>
              </span>
            </div>
          </div>

          <OpportunityAdoptionBox
            publisher={publisher}
            cardTexts={cardTexts}
            lang={lang}
          />
        </div>

        <div className="px-4 py-3 bg-[#FAF8F4]/80 dark:bg-slate-950/80 border-t border-stone-200/80 dark:border-slate-800 shrink-0 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
          <OpportunityFooterActions
            publisher={publisher}
            lang={lang}
            isSupported={isSupported}
            onOpen={() => onOpenPublisher(publisher)}
            onSupport={() => onSupportChannel(publisher.id)}
          />
        </div>
      </div>
    </div>
  );
};

PublisherDetailsModal.displayName = 'PublisherDetailsModal';
