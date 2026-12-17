import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  IntegrityChannelItem,
  Language,
  Publisher,
  SovereignCertificate,
  SovereignVaultRecord,
} from '../types';
import { getRadarChannelItems } from '../components/SupporterPortal/supporterMockData';
import {
  downloadTextFile,
  generateImpactReportContent,
  generateCertificateContent,
  generateVaultArchiveContent,
} from '../services/vaultExportService';
import { vaultV1Api } from '../services/vaultV1Api';
import { getBundle3bSupporter } from '../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../lib/i18n/bundles/bundle3a';

export interface UseSupporterVaultParams {
  isAr: boolean;
  lang?: Language;
  isGhostMode: boolean;
  isLoggedIn?: boolean;
  supporterName: string;
  sponsoredPublisherIds: string[];
  sponsoredPublishers: Publisher[];
  totalEngagementHours?: number;
  totalOutboundVisits?: number;
  autonomyGrowthPercent?: number;
}

export function useSupporterVault({
  isAr,
  lang,
  isGhostMode,
  isLoggedIn = false,
  supporterName,
  sponsoredPublisherIds,
  sponsoredPublishers,
  totalEngagementHours = 0,
  totalOutboundVisits = 0,
  autonomyGrowthPercent = 0,
}: UseSupporterVaultParams) {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);
  const roleScope = isLoggedIn ? 'CELEBRITY' : 'SUPPORTER';

  const [inspectedChannel, setInspectedChannel] = useState<IntegrityChannelItem | null>(null);
  const [inspectedCertificate, setInspectedCertificate] = useState<SovereignCertificate | null>(null);
  const [supporterCertificates, setSupporterCertificates] = useState<SovereignCertificate[]>([]);
  const [supporterVaultRecords, setSupporterVaultRecords] = useState<SovereignVaultRecord[]>([]);
  const [vaultNoticeModal, setVaultNoticeModal] = useState<{
    title: string;
    message: string;
    sealHash: string;
    type?: 'archive' | 'report' | 'download';
  } | null>(null);

  useEffect(() => {
    let active = true;
    if (!isLoggedIn) {
      setSupporterCertificates([]);
      setSupporterVaultRecords([]);
      return () => {
        active = false;
      };
    }

    void vaultV1Api.fetchVaultSnapshot(roleScope).then((res) => {
      if (!active || !res.success) return;
      setSupporterCertificates(res.certificates);
      setSupporterVaultRecords(res.vaultRecords);
    });

    return () => {
      active = false;
    };
  }, [isLoggedIn, roleScope]);

  const radarChannelItems = useMemo(
    () => getRadarChannelItems(sponsoredPublishers),
    [sponsoredPublishers]
  );

  const overallPurityPercent = useMemo(() => {
    if (!radarChannelItems || radarChannelItems.length === 0) return 0;
    const total = radarChannelItems.reduce((acc, item) => acc + item.purityScore, 0);
    return Math.round(total / radarChannelItems.length);
  }, [radarChannelItems]);

  const refreshVaultFromServer = useCallback(async () => {
    const res = await vaultV1Api.fetchVaultSnapshot(roleScope);
    if (res.success) {
      setSupporterCertificates(res.certificates);
      setSupporterVaultRecords(res.vaultRecords);
    }
  }, [roleScope]);

  const handleExportImpactReport = useCallback(async () => {
    const exporterIdentity = isGhostMode ? s.hkGhostIdentity : supporterName;
    const res = await vaultV1Api.recordImpactReport(roleScope, {
      exporterName: supporterName,
      sponsoredCount: sponsoredPublisherIds.length,
      engagementHours: totalEngagementHours,
      outboundVisits: totalOutboundVisits,
      autonomyGrowthPercent,
      purityPercent: overallPurityPercent,
      isGhostMode,
    });

    if (!res.success || !res.sealHash) {
      setVaultNoticeModal({
        title: s.pvUnverifiedTitle,
        message: res.error || s.pvUnverifiedFallback,
        sealHash: 'VERIFICATION-REQUIRED',
        type: 'report',
      });
      return;
    }

    const sealedRecord = res.record;
    if (sealedRecord) {
      setSupporterVaultRecords((prev) => [sealedRecord, ...prev]);
    }

    const reportContent = generateImpactReportContent(
      resolvedLang === 'ar',
      isGhostMode,
      res.exporterIdentity || exporterIdentity,
      res.sealHash,
      sponsoredPublisherIds.length,
      res.timestamp || new Date().toISOString(),
      {
        engagementHours: totalEngagementHours,
        outboundVisits: totalOutboundVisits,
        autonomyGrowthPercent,
        purityPercent: overallPurityPercent,
        hmacSignature: res.hmacSignature,
      }
    );

    downloadTextFile(`noor-impact-report-${res.sealHash}.txt`, reportContent);
    setVaultNoticeModal({
      title: s.hkExportImpactTitle,
      message: formatI18nTemplate(s.hkExportImpactMsgTpl, {
        exporter: res.exporterIdentity || exporterIdentity,
      }),
      sealHash: res.sealHash,
      type: 'report',
    });
  }, [
    roleScope,
    isGhostMode,
    s,
    supporterName,
    sponsoredPublisherIds.length,
    totalEngagementHours,
    totalOutboundVisits,
    autonomyGrowthPercent,
    overallPurityPercent,
    resolvedLang,
  ]);

  const handleInspectChannel = useCallback(
    (id: string) => {
      const target = radarChannelItems.find((c) => c.id === id);
      if (target) {
        setInspectedChannel(target);
      }
    },
    [radarChannelItems]
  );

  const handlePreviewCertificate = useCallback(
    (id: string) => {
      const cert = supporterCertificates.find((c) => c.id === id);
      if (cert) {
        setInspectedCertificate(cert);
      }
    },
    [supporterCertificates]
  );

  const handleDownloadCertificate = useCallback(
    (id: string) => {
      const cert = supporterCertificates.find((c) => c.id === id);
      if (!cert) {
        setVaultNoticeModal({
          title: s.pvUnverifiedTitle,
          message: s.pvUnverifiedFallback,
          sealHash: 'CERT-NOT-FOUND',
          type: 'download',
        });
        return;
      }
      const seal = cert.watermarkSeal || cert.certificateNo;
      const fileText = generateCertificateContent(cert, seal, cert.title);
      downloadTextFile(`certificate-${id}-${seal}.txt`, fileText);
      setVaultNoticeModal({
        title: s.hkDownloadCertTitle,
        message: formatI18nTemplate(s.hkDownloadCertMsgTpl, { title: cert.title }),
        sealHash: seal,
        type: 'download',
      });
    },
    [supporterCertificates, s]
  );

  const handleExportVaultArchive = useCallback(async () => {
    const res = await vaultV1Api.recordVaultArchive(roleScope, isGhostMode);
    if (!res.success || !res.archiveHash) {
      setVaultNoticeModal({
        title: s.pvUnverifiedTitle,
        message: res.error || s.pvUnverifiedFallback,
        sealHash: 'VERIFICATION-REQUIRED',
        type: 'archive',
      });
      return;
    }

    const nextRecords = res.record ? [res.record, ...supporterVaultRecords] : supporterVaultRecords;
    if (res.record) {
      setSupporterVaultRecords(nextRecords);
    }

    const fileText = generateVaultArchiveContent(
      supporterCertificates,
      nextRecords,
      isGhostMode,
      res.archiveHash,
      res.hmacSignature
    );
    downloadTextFile(`sovereign-vault-archive-${res.archiveHash}.txt`, fileText);

    setVaultNoticeModal({
      title: s.hkExportArchiveTitle,
      message: s.hkExportArchiveMsg,
      sealHash: res.archiveHash,
      type: 'archive',
    });
  }, [roleScope, isGhostMode, supporterVaultRecords, supporterCertificates, s]);

  return {
    inspectedChannel,
    setInspectedChannel,
    inspectedCertificate,
    setInspectedCertificate,
    vaultNoticeModal,
    setVaultNoticeModal,
    radarChannelItems,
    overallPurityPercent,
    supporterCertificates,
    supporterVaultRecords,
    refreshVaultFromServer,
    handleExportImpactReport,
    handleInspectChannel,
    handlePreviewCertificate,
    handleDownloadCertificate,
    handleExportVaultArchive,
  };
}
