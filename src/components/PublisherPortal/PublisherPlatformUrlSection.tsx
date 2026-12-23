import React, { useMemo } from 'react';
import { AlertCircle, Globe, ShieldCheck } from 'lucide-react';
import { Language, PlatformType } from '../../types';
import { PublisherFormData } from '../../hooks/usePublisherPortalLogic';
import { GEOGRAPHIC_ZONES, PLATFORMS_REGISTRY } from '../../lib/geoData';
import { getPlatformPlaceholder, hasOfficialPlatformDomainMap, validateUrlInline } from '../../services/publisherUrlSecurity';
import {
  getLocalizedPlatformDescription,
  getLocalizedPlatformLabel,
  getLocalizedPlatformRegionTag,
  getLocalizedPlatformZoneLabel,
  getPublisherDictionary,
  resolvePublisherLang,
} from '../../lib/i18n/publisher';
import { getPlatformIcon } from '../../lib/platformIcons';

interface PublisherPlatformUrlSectionProps {
  platform: PlatformType;
  externalUrl: string;
  platformSelect: string;
  externalUrlInput: string;
  onUpdateField: <K extends keyof PublisherFormData>(field: K, value: PublisherFormData[K]) => void;
  isAr?: boolean;
  lang?: Language;
}

/**
 * PublisherPlatformUrlSection
 * Sovereign UI Component - Handles platform selection by geographic zone
 * and real-time URL security & domain verification according to Protocols 18 & 88.
 */
export const PublisherPlatformUrlSection: React.FC<PublisherPlatformUrlSectionProps> = ({
  platform,
  externalUrl,
  platformSelect,
  externalUrlInput,
  onUpdateField,
  isAr,
  lang,
}) => {
  const effectiveLang = resolvePublisherLang(lang, isAr);
  const pDict = getPublisherDictionary(effectiveLang, isAr);

  const isOfficialDomainPlatform = useMemo(
    () => hasOfficialPlatformDomainMap(platform),
    [platform]
  );

  // Instant real-time URL security and platform alignment validation
  const urlValidation = useMemo(
    () => validateUrlInline(externalUrl, platform, effectiveLang),
    [externalUrl, platform, effectiveLang]
  );

  const currentPlatformDef = useMemo(
    () => PLATFORMS_REGISTRY.find((p) => p.type === platform),
    [platform]
  );

  const validationMsg =
    urlValidation.message ||
    (effectiveLang === 'ar' ? urlValidation.messageAr : urlValidation.messageEn);

  return (
    <div id="publisher-platform-url-section" className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {platformSelect} *
            </label>
            <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono flex items-center gap-1">
              <Globe className="w-3 h-3" />
              {pDict.approvedGlobalPlatforms}
            </span>
          </div>
          <div className="relative">
            <select
              value={platform}
              onChange={(e) => onUpdateField('platform', e.target.value as PlatformType)}
              className="w-full bg-[#FAF8F4] dark:bg-slate-950 border border-stone-200 dark:border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-emerald-700 dark:text-emerald-300 focus:outline-none focus:border-emerald-500 font-medium cursor-pointer"
            >
              {GEOGRAPHIC_ZONES.map((zone) => {
                const zonePlatforms = PLATFORMS_REGISTRY.filter((p) => p.geographicZone === zone.id);
                if (zonePlatforms.length === 0) return null;
                return (
                  <optgroup
                    key={zone.id}
                    label={`${zone.icon} ${getLocalizedPlatformZoneLabel(zone.id, effectiveLang)}`}
                    className="bg-[#F4EFE6] dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-bold"
                  >
                    {zonePlatforms.map((plt) => (
                      <option
                        key={plt.type}
                        value={plt.type}
                        className="bg-white dark:bg-slate-950 text-slate-900 dark:text-white font-normal py-1"
                      >
                        {getLocalizedPlatformLabel(plt.type, effectiveLang)} ({plt.representativeCountries.slice(0, 3).map((tag) => getLocalizedPlatformRegionTag(tag, effectiveLang)).join(', ')})
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>
          {currentPlatformDef && (
            <div className="flex items-center gap-2 mt-1.5 px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] dark:bg-slate-950/70 border border-stone-200 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400">
              <div className="p-1 rounded bg-white dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shrink-0">
                {getPlatformIcon(currentPlatformDef.type, 'w-3.5 h-3.5')}
              </div>
              <span className="line-clamp-1">
                {getLocalizedPlatformDescription(currentPlatformDef.type, effectiveLang)}
              </span>
            </div>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {externalUrlInput} *
            </label>
            {urlValidation.status === 'VALID' && (
              <span
                className={`text-[10px] font-bold flex items-center gap-1 ${
                  isOfficialDomainPlatform
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-sky-700 dark:text-sky-400'
                }`}
              >
                {isOfficialDomainPlatform ? (
                  <>
                    <ShieldCheck className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    {pDict.verifiedDomainBadge}
                  </>
                ) : (
                  <>
                    <Globe className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                    HTTPS ✓
                  </>
                )}
              </span>
            )}
          </div>
          <input
            type="url"
            required
            value={externalUrl}
            onChange={(e) => onUpdateField('externalUrl', e.target.value)}
            placeholder={getPlatformPlaceholder(platform)}
            className={`w-full bg-[#FAF8F4] dark:bg-slate-950 border rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none font-mono transition ${
              urlValidation.status === 'VALID'
                ? 'border-emerald-500/60 focus:border-emerald-500 dark:focus:border-emerald-400'
                : urlValidation.status === 'EMPTY'
                ? 'border-stone-200 dark:border-slate-800 focus:border-emerald-500'
                : 'border-amber-500/60 focus:border-amber-500 dark:focus:border-amber-400'
            }`}
            dir="ltr"
          />
          {urlValidation.status === 'VALID' ? (
            <div
              className={`flex items-center gap-1.5 mt-1.5 text-[11px] font-medium animate-fade-in ${
                isOfficialDomainPlatform
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-sky-700 dark:text-sky-400'
              }`}
            >
              {isOfficialDomainPlatform ? (
                <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Globe className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
              )}
              <span>{isOfficialDomainPlatform ? validationMsg : 'HTTPS ✓'}</span>
            </div>
          ) : urlValidation.status !== 'EMPTY' ? (
            <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-amber-700 dark:text-amber-400 font-medium animate-fade-in">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{validationMsg}</span>
            </div>
          ) : (
            <span className="block mt-1 text-[10px] text-slate-500 font-mono">
              {pDict.urlPatternPrefix} {getPlatformPlaceholder(platform)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
