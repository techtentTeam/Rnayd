import { useState, useMemo, useCallback } from 'react';
import {
  UNAgencyAlert,
  ContinentCode,
  GeopoliticalRegionCode,
  CrisisNatureType,
  UNAgencyCode,
  HumanitarianClusterType,
} from '../types';
import { formatIntelligenceBriefText } from '../services/unCrisisIntelligenceService';

interface UseUnRadarLogicProps {
  alerts: UNAgencyAlert[];
  selectedCountry: string;
  selectedGeopoliticalRegion?: GeopoliticalRegionCode | 'ALL';
  isAr: boolean;
  onApplyHotspotFilter: (params: {
    continent: ContinentCode;
    region: GeopoliticalRegionCode;
    country?: string;
    crisis?: CrisisNatureType;
  }) => void;
  onClose: () => void;
}

export const useUnRadarLogic = ({
  alerts,
  selectedCountry,
  selectedGeopoliticalRegion,
  isAr,
  onApplyHotspotFilter,
  onClose,
}: UseUnRadarLogicProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgencyFilter, setSelectedAgencyFilter] = useState<UNAgencyCode | 'ALL'>('ALL');
  const [selectedClusterFilter, setSelectedClusterFilter] = useState<HumanitarianClusterType | 'ALL'>('ALL');
  const [copiedRefId, setCopiedRefId] = useState<string | null>(null);
  const [isCopiedAllReport, setIsCopiedAllReport] = useState(false);

  // Agency Alert Counts calculation - Protocol 88
  const agencyCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    alerts.forEach((alert) => {
      counts[alert.agency] = (counts[alert.agency] || 0) + 1;
    });
    return counts;
  }, [alerts]);

  // Cluster Alert Counts calculation - Protocol 88
  const clusterCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    alerts.forEach((alert) => {
      if (alert.humanitarianCluster) {
        counts[alert.humanitarianCluster] = (counts[alert.humanitarianCluster] || 0) + 1;
      }
    });
    return counts;
  }, [alerts]);

  // Contextually sorted & filtered alerts with full-text search - Protocol 88
  const processedAlerts = useMemo(() => {
    let result = [...alerts];

    // 1. Text Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (a) =>
          a.headlineAr.toLowerCase().includes(q) ||
          a.headlineEn.toLowerCase().includes(q) ||
          a.summaryAr.toLowerCase().includes(q) ||
          a.summaryEn.toLowerCase().includes(q) ||
          a.countryName.toLowerCase().includes(q) ||
          a.unResolutionOrReportRef.toLowerCase().includes(q) ||
          a.agencyNameAr.toLowerCase().includes(q) ||
          a.agencyNameEn.toLowerCase().includes(q)
      );
    }

    // 2. Filter by Agency
    if (selectedAgencyFilter !== 'ALL') {
      result = result.filter((a) => a.agency === selectedAgencyFilter);
    }

    // 3. Filter by Cluster
    if (selectedClusterFilter !== 'ALL') {
      result = result.filter((a) => a.humanitarianCluster === selectedClusterFilter);
    }

    // 4. Contextual Geographic Sorting: prioritize current selected country / region / continent
    result.sort((a, b) => {
      const aMatchesCountry = selectedCountry && selectedCountry !== 'ALL' && a.countryName.includes(selectedCountry);
      const bMatchesCountry = selectedCountry && selectedCountry !== 'ALL' && b.countryName.includes(selectedCountry);
      if (aMatchesCountry && !bMatchesCountry) return -1;
      if (!aMatchesCountry && bMatchesCountry) return 1;

      const aMatchesRegion =
        selectedGeopoliticalRegion &&
        selectedGeopoliticalRegion !== 'ALL' &&
        a.geopoliticalRegion === selectedGeopoliticalRegion;
      const bMatchesRegion =
        selectedGeopoliticalRegion &&
        selectedGeopoliticalRegion !== 'ALL' &&
        b.geopoliticalRegion === selectedGeopoliticalRegion;
      if (aMatchesRegion && !bMatchesRegion) return -1;
      if (!aMatchesRegion && bMatchesRegion) return 1;

      // Otherwise sort by urgency boost
      return (b.aiUrgencyWeightBoost || 1) - (a.aiUrgencyWeightBoost || 1);
    });

    return result;
  }, [
    alerts,
    searchQuery,
    selectedAgencyFilter,
    selectedClusterFilter,
    selectedCountry,
    selectedGeopoliticalRegion,
  ]);

  const handleCopyRef = useCallback((refId: string) => {
    navigator.clipboard.writeText(refId);
    setCopiedRefId(refId);
    setTimeout(() => {
      setCopiedRefId(null);
    }, 2000);
  }, []);

  const handleAdoptAlert = useCallback(
    (alert: UNAgencyAlert) => {
      onApplyHotspotFilter({
        continent: alert.continent,
        region: alert.geopoliticalRegion,
        country: alert.countryName.split('(')[0].trim(),
        crisis: alert.crisisNature,
      });
      onClose();
      const marketEl =
        document.getElementById('marketplace-opportunities-section') ||
        document.getElementById('global-geographic-filter-container');
      if (marketEl) {
        marketEl.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [onApplyHotspotFilter, onClose]
  );

  const handleCopyFullReport = useCallback(() => {
    const fullText = formatIntelligenceBriefText(processedAlerts, isAr);
    navigator.clipboard.writeText(fullText);
    setIsCopiedAllReport(true);
    setTimeout(() => {
      setIsCopiedAllReport(false);
    }, 2500);
  }, [isAr, processedAlerts]);

  const handleResetFilters = useCallback(() => {
    setSearchQuery('');
    setSelectedAgencyFilter('ALL');
    setSelectedClusterFilter('ALL');
  }, []);

  return {
    searchQuery,
    setSearchQuery,
    selectedAgencyFilter,
    setSelectedAgencyFilter,
    selectedClusterFilter,
    setSelectedClusterFilter,
    copiedRefId,
    isCopiedAllReport,
    agencyCounts,
    clusterCounts,
    processedAlerts,
    handleCopyRef,
    handleAdoptAlert,
    handleCopyFullReport,
    handleResetFilters,
  };
};
