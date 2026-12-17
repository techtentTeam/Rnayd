import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  UNAgencyCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  Publisher,
  HumanitarianClusterType,
  Language,
} from '../types';
import {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  UN_AGENCY_ALERTS,
  UN_COUNTRY_PROFILES,
} from '../data/unCrisisData';
import {
  formatI18nTemplate,
  getTimeLocaleForLang,
  resolveUiLang,
} from '../lib/i18n/bundles/bundle3a';
import {
  getBundle3cOps,
  getLocalizedUnAgencyMeta,
} from '../lib/i18n/bundles/bundle3c/opsResolvers';

export {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  UN_AGENCY_ALERTS,
  UN_COUNTRY_PROFILES,
};

export function resolveUnTextByLang(arText: string, enText: string, lang?: Language, isAr?: boolean): string {
  const effectiveLang = resolveUiLang(lang, isAr);
  if (effectiveLang === 'ar') {
    return arText;
  }
  return enText;
}

export function getLocalizedUnAlertText(alert: UNAgencyAlert, lang?: Language, isAr?: boolean) {
  const effectiveLang = resolveUiLang(lang, isAr);
  const localizedAgency = getLocalizedUnAgencyMeta(alert.agency, effectiveLang);
  return {
    agencyName: localizedAgency.name,
    headline: resolveUnTextByLang(alert.headlineAr, alert.headlineEn, effectiveLang),
    summary: resolveUnTextByLang(alert.summaryAr, alert.summaryEn, effectiveLang),
    impactMetric:
      alert.impactMetricAr || alert.impactMetricEn
        ? resolveUnTextByLang(alert.impactMetricAr || '', alert.impactMetricEn || '', effectiveLang)
        : '',
  };
}

export function getLocalizedCountryBriefSummary(
  profile: UNCountryEmergencyProfile,
  lang?: Language,
  isAr?: boolean
): string {
  return resolveUnTextByLang(profile.latestBriefSummaryAr, profile.latestBriefSummaryEn, lang, isAr);
}

export const getRecommendedEngagementCampaign = (
  cluster?: HumanitarianClusterType,
  langOrIsAr?: Language | boolean
): string => {
  const effectiveLang =
    typeof langOrIsAr === 'string'
      ? langOrIsAr
      : resolveUiLang(undefined, langOrIsAr ?? false);
  const o = getBundle3cOps(effectiveLang);

  switch (cluster) {
    case 'FOOD_SECURITY_NUTRITION':
      return o.unCampFood;
    case 'HEALTH_EPIDEMIC':
      return o.unCampHealth;
    case 'WASH_WATER_SANITATION':
      return o.unCampWash;
    case 'SHELTER_NFI':
      return o.unCampShelter;
    case 'CHILD_PROTECTION_EDUCATION':
      return o.unCampChild;
    case 'EARLY_RECOVERY_LIVELIHOODS':
      return o.unCampRecovery;
    default:
      return o.unCampDefault;
  }
};

export const formatIntelligenceBriefText = (
  alerts: UNAgencyAlert[],
  langOrIsAr: Language | boolean
): string => {
  const effectiveLang =
    typeof langOrIsAr === 'string'
      ? langOrIsAr
      : resolveUiLang(undefined, langOrIsAr);
  const o = getBundle3cOps(effectiveLang);
  const timeLocale = getTimeLocaleForLang(effectiveLang);

  const headerBase = formatI18nTemplate(o.unBriefHeaderTpl, {
    date: new Date().toLocaleDateString(timeLocale),
    count: alerts.length,
  });
  const header = `${headerBase}\n${'='.repeat(45)}\n`;

  const body = alerts
    .map((alert, idx) => {
      const content = getLocalizedUnAlertText(alert, effectiveLang);
      const metricLine = content.impactMetric
        ? `\n- ${o.unBriefMetricLabel} ${content.impactMetric}`
        : '';
      return `${idx + 1}. [${alert.countryName}] ${content.agencyName} (${alert.unResolutionOrReportRef})\n- ${content.headline}\n- ${content.summary}${metricLine}\n`;
    })
    .join('\n');

  return header + '\n' + body;
};

import { apiAdapter } from './apiAdapter';

export interface UnRadarMetadata {
  sourceMode: 'LIVE_RELIEFWEB' | 'VERIFIED_SNAPSHOT';
  lastSyncedAt: string;
  liveCount: number;
}

class UNCrisisIntelligenceService {
  private liveAlerts: UNAgencyAlert[] = UN_AGENCY_ALERTS;
  private liveCountryProfiles: Record<string, UNCountryEmergencyProfile> = UN_COUNTRY_PROFILES;
  private metadata: UnRadarMetadata = {
    sourceMode: 'VERIFIED_SNAPSHOT',
    lastSyncedAt: '2026-08-28T00:00:00.000Z',
    liveCount: 0,
  };
  private inflightRefresh: Promise<UnRadarMetadata> | null = null;

  getMetadata(): UnRadarMetadata {
    return this.metadata;
  }

  async refreshFromServer(forceRefresh = false): Promise<{
    alerts: UNAgencyAlert[];
    countryProfiles: Record<string, UNCountryEmergencyProfile>;
    metadata: UnRadarMetadata;
  }> {
    if (!forceRefresh && this.inflightRefresh) {
      await this.inflightRefresh;
      return {
        alerts: this.liveAlerts,
        countryProfiles: this.liveCountryProfiles,
        metadata: this.metadata,
      };
    }

    this.inflightRefresh = (async () => {
      const feed = await apiAdapter.fetchUnRadarIntelligence(forceRefresh);
      if (feed && feed.alerts.length > 0) {
        this.liveAlerts = feed.alerts;
        if (feed.countryProfiles && Object.keys(feed.countryProfiles).length > 0) {
          this.liveCountryProfiles = feed.countryProfiles;
        }
        this.metadata = {
          sourceMode: feed.sourceMode,
          lastSyncedAt: feed.lastSyncedAt,
          liveCount: feed.liveCount,
        };
      }
      return this.metadata;
    })();

    try {
      await this.inflightRefresh;
    } finally {
      this.inflightRefresh = null;
    }

    return {
      alerts: this.liveAlerts,
      countryProfiles: this.liveCountryProfiles,
      metadata: this.metadata,
    };
  }

  getAllAlerts(): UNAgencyAlert[] {
    return this.liveAlerts;
  }

  getAlertsForCountry(countryName: string): UNAgencyAlert[] {
    if (!countryName || countryName === 'ALL') return this.liveAlerts;
    const clean = countryName.toLowerCase();
    return this.liveAlerts.filter(
      (a) =>
        a.countryName.toLowerCase().includes(clean) ||
        clean.includes(a.countryName.toLowerCase())
    );
  }

  getAlertsForRegion(regionCode: GeopoliticalRegionCode): UNAgencyAlert[] {
    return this.liveAlerts.filter((a) => a.geopoliticalRegion === regionCode);
  }

  getAlertsForCrisis(crisisNature: CrisisNatureType): UNAgencyAlert[] {
    return this.liveAlerts.filter((a) => a.crisisNature === crisisNature);
  }

  getCountryProfile(countryName: string): UNCountryEmergencyProfile | null {
    if (!countryName || countryName === 'ALL') return null;

    for (const key of Object.keys(this.liveCountryProfiles)) {
      if (
        countryName.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(countryName.toLowerCase())
      ) {
        return this.liveCountryProfiles[key];
      }
    }
    return null;
  }

  calculateAIUrgencyBoost(publisher: Publisher): number {
    let boost = 1.0;

    const pubCountry = publisher.countryName || publisher.location;
    const matchedAlerts = this.getAlertsForCountry(pubCountry);

    if (matchedAlerts.length > 0) {
      const highestBoost = Math.max(...matchedAlerts.map((a) => a.aiUrgencyWeightBoost || 1.0));
      boost = Math.max(boost, highestBoost);
    }

    if (publisher.crisisNature === 'WAR_CONFLICT' || publisher.crisisNature === 'FAMINE_FOOD_CRISIS') {
      boost += 0.15;
    } else if (publisher.crisisNature === 'HEALTH_EMERGENCY' || publisher.crisisNature === 'REFUGEE_DISPLACEMENT') {
      boost += 0.10;
    }

    if (publisher.verificationLevel === 'PLATINUM') {
      boost += 0.08;
    } else if (publisher.verificationLevel === 'GOLD') {
      boost += 0.04;
    }

    return boost;
  }

  getMatchedAlertForPublisher(publisher: Publisher): UNAgencyAlert | null {
    const pubCountry = publisher.countryName || publisher.location || '';
    const matched = this.getAlertsForCountry(pubCountry);
    if (matched.length > 0) {
      return matched[0];
    }
    if (publisher.crisisNature) {
      const byCrisis = this.getAlertsForCrisis(publisher.crisisNature);
      if (byCrisis.length > 0) return byCrisis[0];
    }
    return null;
  }

  getAgencyProfile(code: UNAgencyCode) {
    return UN_AGENCY_PROFILES[code] || UN_AGENCY_PROFILES.UN_OCHA;
  }
}

export const unCrisisIntelligenceService = new UNCrisisIntelligenceService();

