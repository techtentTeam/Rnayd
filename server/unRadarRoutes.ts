import type { Express } from 'express';
import type {
  ContinentCode,
  CrisisNatureType,
  GeopoliticalRegionCode,
  HumanitarianClusterType,
  UNAgencyAlert,
  UNAgencyCode,
  UNCountryEmergencyProfile,
} from '../shared/types.ts';
import {
  UN_AGENCY_ALERTS,
  UN_COUNTRY_PROFILES,
} from '../shared/unCrisisData.ts';
import { sanitizeAndVerifyOutboundUrl } from '../shared/outboundSecurity.ts';

export type UnRadarSourceMode = 'LIVE_RELIEFWEB' | 'VERIFIED_SNAPSHOT';
export type UnRadarUpstreamStatus = 'OK' | 'NOT_CONFIGURED' | 'UPSTREAM_ERROR';

export interface UnRadarFeedPayload {
  status: 'ok';
  sourceMode: UnRadarSourceMode;
  lastSyncedAt: string;
  upstreamStatus: UnRadarUpstreamStatus;
  liveCount: number;
  alerts: UNAgencyAlert[];
  countryProfiles: Record<string, UNCountryEmergencyProfile>;
}

export interface UnRadarRouteDeps {
  fetchFn?: typeof fetch;
  appname?: string;
  nowFn?: () => number;
  cacheTtlMs?: number;
}

const RELIEFWEB_ENDPOINT = 'https://api.reliefweb.int/v2/reports';
const SNAPSHOT_BASELINE_ISO = '2026-08-28T00:00:00.000Z';
const DEFAULT_CACHE_TTL_MS = 30 * 60 * 1000;
const FETCH_TIMEOUT_MS = 4000;
const MAX_BODY_BYTES = 256 * 1024;
const MANUAL_REFRESH_COOLDOWN_MS = 60 * 1000;

interface ReliefWebReportFields {
  title?: string;
  url?: string;
  date?: { created?: string };
  country?: Array<{ name?: string }>;
  primary_country?: { name?: string };
  source?: Array<{ shortname?: string; name?: string }>;
}

interface ReliefWebReportItem {
  id?: string | number;
  fields?: ReliefWebReportFields;
}

function mapSourceToAgency(sourceShort?: string, sourceFull?: string): {
  agency: UNAgencyCode;
  agencyNameAr: string;
  agencyNameEn: string;
  agencyIcon: string;
} {
  const combined = `${sourceShort || ''} ${sourceFull || ''}`.toUpperCase();
  if (combined.includes('WHO')) {
    return { agency: 'WHO', agencyNameAr: 'منظمة الصحة العالمية', agencyNameEn: 'WHO', agencyIcon: '🏥' };
  }
  if (combined.includes('FAO') || combined.includes('IPC') || combined.includes('FEWS')) {
    return { agency: 'FAO_IPC', agencyNameAr: 'الفاو والتصنيف المرحلي', agencyNameEn: 'FAO / IPC', agencyIcon: '🌾' };
  }
  if (combined.includes('UNHCR')) {
    return { agency: 'UNHCR', agencyNameAr: 'مفوضية اللاجئين', agencyNameEn: 'UNHCR', agencyIcon: '⛺' };
  }
  if (combined.includes('UNICEF')) {
    return { agency: 'UNICEF', agencyNameAr: 'اليونيسف', agencyNameEn: 'UNICEF', agencyIcon: '🩺' };
  }
  if (combined.includes('WFP')) {
    return { agency: 'WFP', agencyNameAr: 'برنامج الأغذية العالمي', agencyNameEn: 'WFP', agencyIcon: '🍞' };
  }
  if (combined.includes('OCHA')) {
    return { agency: 'UN_OCHA', agencyNameAr: 'مكتب أوتشا', agencyNameEn: 'UN OCHA', agencyIcon: '🆘' };
  }
  return {
    agency: 'UN_OCHA',
    agencyNameAr: sourceFull?.trim() || 'تقارير الأمم المتحدة (ReliefWeb)',
    agencyNameEn: sourceShort?.trim() || sourceFull?.trim() || 'ReliefWeb UN Feed',
    agencyIcon: '🌐',
  };
}

function inferGeography(countryRaw: string): {
  countryName: string;
  continent: ContinentCode;
  geopoliticalRegion: GeopoliticalRegionCode;
} {
  const c = countryRaw.trim();
  const low = c.toLowerCase();
  if (low.includes('palestin') || low.includes('gaza') || low.includes('west bank')) {
    return { countryName: 'Palestine (Gaza & West Bank)', continent: 'ASIA', geopoliticalRegion: 'MIDDLE_EAST_LEVANT' };
  }
  if (low.includes('sudan')) {
    return { countryName: 'Sudan', continent: 'AFRICA', geopoliticalRegion: 'NORTH_AFRICA_NILE' };
  }
  if (low.includes('yemen')) {
    return { countryName: 'Yemen', continent: 'ASIA', geopoliticalRegion: 'ARABIAN_PENINSULA' };
  }
  if (low.includes('syria') || low.includes('lebanon')) {
    return { countryName: c, continent: 'ASIA', geopoliticalRegion: 'MIDDLE_EAST_LEVANT' };
  }
  if (low.includes('somalia') || low.includes('ethiopia') || low.includes('kenya')) {
    return { countryName: c, continent: 'AFRICA', geopoliticalRegion: 'HORN_OF_AFRICA' };
  }
  if (low.includes('congo') || low.includes('drc')) {
    return { countryName: c, continent: 'AFRICA', geopoliticalRegion: 'CENTRAL_AFRICA' };
  }
  if (low.includes('haiti')) {
    return { countryName: c, continent: 'NORTH_AMERICA', geopoliticalRegion: 'CARIBBEAN' };
  }
  if (low.includes('venezuela') || low.includes('colombia')) {
    return { countryName: c, continent: 'SOUTH_AMERICA', geopoliticalRegion: 'ANDEAN_REGION' };
  }
  if (low.includes('ukraine')) {
    return { countryName: c, continent: 'EUROPE', geopoliticalRegion: 'EASTERN_EUROPE_BALKANS' };
  }
  if (low.includes('afghanistan') || low.includes('bangladesh') || low.includes('myanmar') || low.includes('pakistan')) {
    return { countryName: c, continent: 'ASIA', geopoliticalRegion: 'SOUTH_ASIA' };
  }
  return { countryName: c || 'Global Humanitarian Response', continent: 'ASIA', geopoliticalRegion: 'MIDDLE_EAST_LEVANT' };
}

function inferCrisisAndCluster(title: string): {
  crisisNature: CrisisNatureType;
  humanitarianCluster: HumanitarianClusterType;
  urgencyLevel: UNAgencyAlert['urgencyLevel'];
  aiUrgencyWeightBoost: number;
} {
  const low = title.toLowerCase();
  if (low.includes('famine') || low.includes('ipc') || low.includes('food') || low.includes('nutrition')) {
    return {
      crisisNature: 'FAMINE_FOOD_CRISIS',
      humanitarianCluster: 'FOOD_SECURITY_NUTRITION',
      urgencyLevel: low.includes('famine') || low.includes('catastroph') ? 'CRITICAL_MAX' : 'HIGH_EMERGENCY',
      aiUrgencyWeightBoost: 1.55,
    };
  }
  if (low.includes('cholera') || low.includes('health') || low.includes('epidemic') || low.includes('medical') || low.includes('outbreak')) {
    return {
      crisisNature: 'HEALTH_EMERGENCY',
      humanitarianCluster: 'HEALTH_EPIDEMIC',
      urgencyLevel: 'HIGH_EMERGENCY',
      aiUrgencyWeightBoost: 1.45,
    };
  }
  if (low.includes('water') || low.includes('wash') || low.includes('sanitation')) {
    return {
      crisisNature: 'CLIMATE_DROUGHT',
      humanitarianCluster: 'WASH_WATER_SANITATION',
      urgencyLevel: 'HIGH_EMERGENCY',
      aiUrgencyWeightBoost: 1.38,
    };
  }
  if (low.includes('displac') || low.includes('refugee') || low.includes('shelter') || low.includes('camp')) {
    return {
      crisisNature: 'REFUGEE_DISPLACEMENT',
      humanitarianCluster: 'SHELTER_NFI',
      urgencyLevel: 'HIGH_EMERGENCY',
      aiUrgencyWeightBoost: 1.4,
    };
  }
  if (low.includes('child') || low.includes('education') || low.includes('school')) {
    return {
      crisisNature: 'REFUGEE_DISPLACEMENT',
      humanitarianCluster: 'CHILD_PROTECTION_EDUCATION',
      urgencyLevel: 'ALERT',
      aiUrgencyWeightBoost: 1.3,
    };
  }
  return {
    crisisNature: 'WAR_CONFLICT',
    humanitarianCluster: 'EARLY_RECOVERY_LIVELIHOODS',
    urgencyLevel: 'HIGH_EMERGENCY',
    aiUrgencyWeightBoost: 1.35,
  };
}

function normalizeReliefWebItem(item: ReliefWebReportItem): UNAgencyAlert | null {
  const idStr = item.id !== undefined ? String(item.id).trim() : '';
  const fields = item.fields;
  const title = typeof fields?.title === 'string' ? fields.title.trim() : '';
  if (!idStr || !title) return null;

  const rawUrl = typeof fields?.url === 'string' ? fields.url.trim() : '';
  const urlCheck = sanitizeAndVerifyOutboundUrl(rawUrl);
  const safeUrl = urlCheck.isValid && urlCheck.safeUrl ? urlCheck.safeUrl : undefined;

  const primaryCountry =
    fields?.primary_country?.name ||
    fields?.country?.[0]?.name ||
    'Global Humanitarian Response';
  const geo = inferGeography(primaryCountry);
  const srcMeta = mapSourceToAgency(fields?.source?.[0]?.shortname, fields?.source?.[0]?.name);
  const crisisMeta = inferCrisisAndCluster(title);
  const createdRaw = typeof fields?.date?.created === 'string' ? fields.date.created : '';
  const issuedDate = createdRaw ? createdRaw.slice(0, 10) : new Date().toISOString().slice(0, 10);

  return {
    id: `rw-${idStr}`,
    agency: srcMeta.agency,
    agencyNameAr: srcMeta.agencyNameAr,
    agencyNameEn: srcMeta.agencyNameEn,
    agencyIcon: srcMeta.agencyIcon,
    urgencyLevel: crisisMeta.urgencyLevel,
    headlineAr: title,
    headlineEn: title,
    countryName: geo.countryName,
    continent: geo.continent,
    geopoliticalRegion: geo.geopoliticalRegion,
    crisisNature: crisisMeta.crisisNature,
    humanitarianCluster: crisisMeta.humanitarianCluster,
    impactMetricAr: `تقرير ميداني حي موثق (${srcMeta.agencyNameEn})`,
    impactMetricEn: `Live Verified Field Bulletin (${srcMeta.agencyNameEn})`,
    unResolutionOrReportRef: `RW-${idStr}`,
    officialReportUrl: safeUrl,
    issuedDate,
    summaryAr: title,
    summaryEn: title,
    aiUrgencyWeightBoost: crisisMeta.aiUrgencyWeightBoost,
  };
}

async function fetchLiveReliefWebAlerts(
  appname: string,
  fetchFn: typeof fetch
): Promise<UNAgencyAlert[]> {
  const targetUrl = new URL(RELIEFWEB_ENDPOINT);
  targetUrl.searchParams.set('appname', appname);
  targetUrl.searchParams.set('limit', '10');
  targetUrl.searchParams.set('preset', 'latest');
  targetUrl.searchParams.append('fields[include][]', 'title');
  targetUrl.searchParams.append('fields[include][]', 'url');
  targetUrl.searchParams.append('fields[include][]', 'date.created');
  targetUrl.searchParams.append('fields[include][]', 'primary_country.name');
  targetUrl.searchParams.append('fields[include][]', 'country.name');
  targetUrl.searchParams.append('fields[include][]', 'source.shortname');
  targetUrl.searchParams.append('fields[include][]', 'source.name');

  // SSRF Guard: exact protocol & host verification
  if (targetUrl.protocol !== 'https:' || targetUrl.hostname !== 'api.reliefweb.int') {
    throw new Error('SSRF_ALLOWLIST_REJECTED');
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

  try {
    const response = await fetchFn(targetUrl.toString(), {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'NoorAlAmani-HCDS/1.0',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`RELIEFWEB_HTTP_${response.status}`);
    }

    const rawText = await response.text();
    if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
      throw new Error('RELIEFWEB_PAYLOAD_TOO_LARGE');
    }

    const parsed = JSON.parse(rawText) as { data?: ReliefWebReportItem[] };
    if (!Array.isArray(parsed.data)) {
      throw new Error('RELIEFWEB_INVALID_SCHEMA');
    }

    return parsed.data
      .map((item) => normalizeReliefWebItem(item))
      .filter((item): item is UNAgencyAlert => item !== null);
  } finally {
    clearTimeout(timeout);
  }
}

export function registerUnRadarRoutes(app: Express, deps: UnRadarRouteDeps = {}): void {
  const fetchFn = deps.fetchFn ?? fetch;
  const nowFn = deps.nowFn ?? (() => Date.now());
  const cacheTtlMs = deps.cacheTtlMs ?? DEFAULT_CACHE_TTL_MS;

  let cachedPayload: UnRadarFeedPayload | null = null;
  let cacheExpiresAt = 0;
  let lastLiveAttemptAt = 0;

  activeUnRadarCacheInvalidator = () => {
    cachedPayload = null;
    cacheExpiresAt = 0;
  };

  const mergeWithApprovedRecommendations = (baseAlerts: UNAgencyAlert[]): UNAgencyAlert[] => {
    const approved = getApprovedRecommendationsProvider();
    if (!approved || approved.length === 0) return baseAlerts;
    const seen = new Set(approved.map((a) => a.id));
    return [...approved, ...baseAlerts.filter((a) => !seen.has(a.id))];
  };

  app.get('/api/v1/un-radar', async (req, res) => {
    const now = nowFn();
    const forceRefresh = req.query.refresh === '1' && now - lastLiveAttemptAt >= MANUAL_REFRESH_COOLDOWN_MS;

    if (!forceRefresh && cachedPayload && now < cacheExpiresAt) {
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.json(cachedPayload);
    }

    const appname = (deps.appname ?? process.env.RELIEFWEB_APPNAME ?? '').trim();
    if (!appname) {
      const snapshotPayload: UnRadarFeedPayload = {
        status: 'ok',
        sourceMode: 'VERIFIED_SNAPSHOT',
        lastSyncedAt: SNAPSHOT_BASELINE_ISO,
        upstreamStatus: 'NOT_CONFIGURED',
        liveCount: 0,
        alerts: mergeWithApprovedRecommendations(UN_AGENCY_ALERTS),
        countryProfiles: UN_COUNTRY_PROFILES,
      };
      cachedPayload = snapshotPayload;
      cacheExpiresAt = now + cacheTtlMs;
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.json(snapshotPayload);
    }

    lastLiveAttemptAt = now;

    try {
      const liveAlerts = await fetchLiveReliefWebAlerts(appname, fetchFn);
      if (liveAlerts.length === 0) {
        throw new Error('RELIEFWEB_EMPTY_RESULTS');
      }
      const existingIds = new Set(liveAlerts.map((a) => a.id));
      const baseMerged = [
        ...liveAlerts,
        ...UN_AGENCY_ALERTS.filter((a) => !existingIds.has(a.id)),
      ];

      const livePayload: UnRadarFeedPayload = {
        status: 'ok',
        sourceMode: 'LIVE_RELIEFWEB',
        lastSyncedAt: new Date(now).toISOString(),
        upstreamStatus: 'OK',
        liveCount: liveAlerts.length,
        alerts: mergeWithApprovedRecommendations(baseMerged),
        countryProfiles: UN_COUNTRY_PROFILES,
      };
      cachedPayload = livePayload;
      cacheExpiresAt = now + cacheTtlMs;
      res.setHeader('Cache-Control', 'public, max-age=300');
      return res.json(livePayload);
    } catch (err) {
      console.warn('[UN RADAR] ReliefWeb upstream unavailable, serving verified snapshot:', err);
      const fallbackPayload: UnRadarFeedPayload = {
        status: 'ok',
        sourceMode: 'VERIFIED_SNAPSHOT',
        lastSyncedAt: SNAPSHOT_BASELINE_ISO,
        upstreamStatus: 'UPSTREAM_ERROR',
        liveCount: 0,
        alerts: mergeWithApprovedRecommendations(UN_AGENCY_ALERTS),
        countryProfiles: UN_COUNTRY_PROFILES,
      };
      cachedPayload = fallbackPayload;
      cacheExpiresAt = now + Math.min(cacheTtlMs, 5 * 60 * 1000);
      res.setHeader('Cache-Control', 'public, max-age=60');
      return res.json(fallbackPayload);
    }
  });
}

let activeUnRadarCacheInvalidator: (() => void) | null = null;
let getApprovedRecommendationsProvider: () => UNAgencyAlert[] = () => [];

export function registerApprovedRecommendationsProvider(provider: () => UNAgencyAlert[]): void {
  getApprovedRecommendationsProvider = provider;
}

export function invalidateUnRadarCache(): void {
  activeUnRadarCacheInvalidator?.();
}
