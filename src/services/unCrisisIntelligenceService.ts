import {
  UNAgencyAlert,
  UNCountryEmergencyProfile,
  UNAgencyCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  Publisher,
  HumanitarianClusterType,
} from '../types';
import {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  UN_AGENCY_ALERTS,
  UN_COUNTRY_PROFILES,
} from '../data/unCrisisData';

// Re-export static datasets for SSOT backward compatibility
export {
  UN_AGENCY_PROFILES,
  HUMANITARIAN_CLUSTERS_META,
  UN_AGENCY_ALERTS,
  UN_COUNTRY_PROFILES,
};

/**
 * Noor Al-Amani Platform - UN & Global Humanitarian Intelligence Service
 * [CMD-2026-0730-UN-CRISIS-INTELLIGENCE-SSOT-110]
 *
 * Grounded in official UN OCHA Flash Appeals, WHO Grade 3 Emergency Declarations,
 * FAO / IPC Famine Early Warnings (Phase 5), UNHCR Forced Displacement Indexes,
 * UNICEF Child Protection Reports, and Grassroots Civil Society Monitoring.
 */

export const getRecommendedEngagementCampaign = (
  cluster?: HumanitarianClusterType,
  isAr?: boolean
): string => {
  switch (cluster) {
    case 'FOOD_SECURITY_NUTRITION':
      return isAr
        ? 'حملة مشاهدات وساعات تفاعل لمحتوى الأمن الغذائي لكسر عتبة الـ 4000 ساعة'
        : 'Watch hours & engagement campaign for food security documentary creators';
    case 'HEALTH_EPIDEMIC':
      return isAr
        ? 'حملة إعجابات ومشاركات لمبادرات التوعية الصحية الميدانية لكسر عتبات التسييل'
        : 'Likes & shares surge for grassroots health awareness initiatives to reach monetization';
    case 'WASH_WATER_SANITATION':
      return isAr
        ? 'توجيه الزوار لدعم قنوات مشاريع المياه والإصحاح بالمشاهدات والتعليقات الإيجابية'
        : 'Direct supporter traffic to water/WASH creator videos with views & positive comments';
    case 'SHELTER_NFI':
      return isAr
        ? 'حملة تفاعل وتزكية لقنوات توثيق مخيمات الإيواء لتمكينها من عوائد منصات المحتوى'
        : 'Engagement surge for shelter camp channels to unlock platform creator rewards';
    case 'CHILD_PROTECTION_EDUCATION':
      return isAr
        ? 'دعم قنوات تعليم الأطفال الميدانية بالاشتراكات وتفاعل المشاهدات المنتظم'
        : 'Channel subscriptions & watch time boost for grassroots education initiatives';
    case 'EARLY_RECOVERY_LIVELIHOODS':
      return isAr
        ? 'حملة تفاعلية متكاملة لقنوات الحرف والتعافي لرفع تصنيفها في خوارزميات المنصات'
        : 'Algorithm boost campaign for early recovery & livelihood channels';
    default:
      return isAr
        ? 'توجيه التفاعل والمشاهدات لقنوات المبادرات وصناع المحتوى الأكثر حاجة'
        : 'Engagement & views campaign for highest-need humanitarian channels';
  }
};

export const formatIntelligenceBriefText = (
  alerts: UNAgencyAlert[],
  isAr: boolean
): string => {
  const header = isAr
    ? `📋 [تقرير رادار القرارات والتقارير الإنسانية للأمم المتحدة - منصة نور الأماني]\nتاريخ الإصدار: ${new Date().toLocaleDateString('ar-EG')}\nعدد الإنذارات المعتمدة: ${alerts.length}\n${'='.repeat(45)}\n`
    : `📋 [UN & International Humanitarian Intelligence Brief - Noor Al-Amani Platform]\nDate: ${new Date().toLocaleDateString('en-US')}\nTotal Active Alerts: ${alerts.length}\n${'='.repeat(45)}\n`;

  const body = alerts
    .map((alert, idx) => {
      const agencyName = isAr ? alert.agencyNameAr : alert.agencyNameEn;
      const headline = isAr ? alert.headlineAr : alert.headlineEn;
      const summary = isAr ? alert.summaryAr : alert.summaryEn;
      const metric = isAr ? alert.impactMetricAr : alert.impactMetricEn;
      return `${idx + 1}. [${alert.countryName}] ${agencyName} (${alert.unResolutionOrReportRef})\n- ${headline}\n- ${summary}${metric ? `\n- المؤشر الميداني: ${metric}` : ''}\n`;
    })
    .join('\n');

  return header + '\n' + body;
};

class UNCrisisIntelligenceService {
  /**
   * Get all active UN Agency Emergency Alerts
   */
  getAllAlerts(): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS;
  }

  /**
   * Get alerts filtered by country name matching
   */
  getAlertsForCountry(countryName: string): UNAgencyAlert[] {
    if (!countryName || countryName === 'ALL') return UN_AGENCY_ALERTS;
    const clean = countryName.toLowerCase();
    return UN_AGENCY_ALERTS.filter(
      (a) =>
        a.countryName.toLowerCase().includes(clean) ||
        clean.includes(a.countryName.toLowerCase())
    );
  }

  /**
   * Get alerts for a geopolitical region
   */
  getAlertsForRegion(regionCode: GeopoliticalRegionCode): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS.filter((a) => a.geopoliticalRegion === regionCode);
  }

  /**
   * Get alerts for a specific crisis nature
   */
  getAlertsForCrisis(crisisNature: CrisisNatureType): UNAgencyAlert[] {
    return UN_AGENCY_ALERTS.filter((a) => a.crisisNature === crisisNature);
  }

  /**
   * Get UN Country Emergency Profile
   */
  getCountryProfile(countryName: string): UNCountryEmergencyProfile | null {
    if (!countryName || countryName === 'ALL') return null;

    // Exact or partial match
    for (const key of Object.keys(UN_COUNTRY_PROFILES)) {
      if (
        countryName.toLowerCase().includes(key.toLowerCase()) ||
        key.toLowerCase().includes(countryName.toLowerCase())
      ) {
        return UN_COUNTRY_PROFILES[key];
      }
    }
    return null;
  }

  /**
   * Calculate AI Humanitarian Urgency Multiplier for a publisher
   * Based on real-time UN Emergency classifications (IPC Phase 5, WHO Grade 3, OCHA Flash Appeals)
   */
  calculateAIUrgencyBoost(publisher: Publisher): number {
    let boost = 1.0;

    // Check if country matches any active critical UN alerts
    const pubCountry = publisher.countryName || publisher.location;
    const matchedAlerts = this.getAlertsForCountry(pubCountry);

    if (matchedAlerts.length > 0) {
      // Find highest urgency boost
      const highestBoost = Math.max(...matchedAlerts.map((a) => a.aiUrgencyWeightBoost || 1.0));
      boost = Math.max(boost, highestBoost);
    }

    // High crisis nature boosts
    if (publisher.crisisNature === 'WAR_CONFLICT' || publisher.crisisNature === 'FAMINE_FOOD_CRISIS') {
      boost += 0.15;
    } else if (publisher.crisisNature === 'HEALTH_EMERGENCY' || publisher.crisisNature === 'REFUGEE_DISPLACEMENT') {
      boost += 0.10;
    }

    // High verification tier fidelity
    if (publisher.verificationLevel === 'PLATINUM') {
      boost += 0.08;
    } else if (publisher.verificationLevel === 'GOLD') {
      boost += 0.04;
    }

    return boost;
  }

  /**
   * Get primary matched UN emergency alert for a publisher
   */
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

  /**
   * Get Agency Profile by code
   */
  getAgencyProfile(code: UNAgencyCode) {
    return UN_AGENCY_PROFILES[code] || UN_AGENCY_PROFILES.UN_OCHA;
  }
}

export const unCrisisIntelligenceService = new UNCrisisIntelligenceService();
