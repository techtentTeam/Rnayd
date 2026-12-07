import { useState, useCallback, useMemo } from 'react';
import {
  IntegrityChannelItem,
  Language,
  Publisher,
  SovereignCertificate,
} from '../types';
import {
  getRadarChannelItems,
  getSupporterCertificates,
  getSupporterVaultRecords,
} from '../components/SupporterPortal/supporterMockData';
import {
  downloadTextFile,
  generateImpactReportContent,
  generateCertificateContent,
  generateVaultArchiveContent,
} from '../services/vaultExportService';
import { getBundle3bSupporter } from '../lib/i18n/bundles/bundle3b';
import { formatI18nTemplate, resolveUiLang } from '../lib/i18n/bundles/bundle3a';

export interface UseSupporterVaultParams {
  isAr: boolean;
  lang?: Language;
  isGhostMode: boolean;
  supporterName: string;
  sponsoredPublisherIds: string[];
  sponsoredPublishers: Publisher[];
}

export function useSupporterVault({
  isAr,
  lang,
  isGhostMode,
  supporterName,
  sponsoredPublisherIds,
  sponsoredPublishers,
}: UseSupporterVaultParams) {
  const resolvedLang = resolveUiLang(lang, isAr);
  const s = getBundle3bSupporter(resolvedLang);

  const [inspectedChannel, setInspectedChannel] = useState<IntegrityChannelItem | null>(null);
  const [inspectedCertificate, setInspectedCertificate] = useState<SovereignCertificate | null>(null);
  const [vaultNoticeModal, setVaultNoticeModal] = useState<{
    title: string;
    message: string;
    sealHash: string;
    type?: 'archive' | 'report' | 'download';
  } | null>(null);

  // Purely presentational radar channels for IntegrityHealthRadar
  const radarChannelItems = useMemo(
    () => getRadarChannelItems(sponsoredPublishers),
    [sponsoredPublishers]
  );

  // Dynamically calculated overall purity score
  const overallPurityPercent = useMemo(() => {
    if (!radarChannelItems || radarChannelItems.length === 0) return 100;
    const total = radarChannelItems.reduce((acc, item) => acc + item.purityScore, 0);
    return Math.round(total / radarChannelItems.length);
  }, [radarChannelItems]);

  // Pure Presentational Data for Sovereign Vault Layer
  const supporterCertificates = useMemo(
    () => getSupporterCertificates(resolvedLang),
    [resolvedLang]
  );

  const supporterVaultRecords = useMemo(
    () => getSupporterVaultRecords(resolvedLang, isGhostMode),
    [resolvedLang, isGhostMode]
  );

  const handleExportImpactReport = useCallback(() => {
    const exporterIdentity = isGhostMode ? s.hkGhostIdentity : supporterName;

    const timestamp = new Date().toISOString();
    const checksumHash = `NA-SEAL-${Math.random().toString(36).substring(2, 10).toUpperCase()}-2026`;
    const sponsoredCount = sponsoredPublisherIds.length;

    const reportContent = generateImpactReportContent(
      resolvedLang === 'ar',
      isGhostMode,
      exporterIdentity,
      checksumHash,
      sponsoredCount,
      timestamp
    );

    downloadTextFile(`noor-impact-report-${checksumHash}.txt`, reportContent);

    setVaultNoticeModal({
      title: s.hkExportImpactTitle,
      message: formatI18nTemplate(s.hkExportImpactMsgTpl, { exporter: exporterIdentity }),
      sealHash: checksumHash,
      type: 'report',
    });
  }, [resolvedLang, s, isGhostMode, supporterName, sponsoredPublisherIds.length]);

  const handleInspectChannel = useCallback(
    (id: string) => {
      const target = radarChannelItems.find((c) => c.id === id);
      if (target) {
        setInspectedChannel(target);
      } else {
        setInspectedChannel({
          id,
          name: formatI18nTemplate(s.hkFallbackChannelTpl, { id }),
          status: 'clean',
          purityScore: 100,
          lastAuditDate: new Date().toISOString().split('T')[0],
          violationsCount: 0,
        });
      }
    },
    [radarChannelItems, s]
  );

  const handlePreviewCertificate = useCallback(
    (id: string) => {
      const cert = supporterCertificates.find((c) => c.id === id);
      if (cert) {
        setInspectedCertificate(cert);
      } else {
        setInspectedCertificate({
          id,
          certificateNo: `NA-CERT-2026-${id.toUpperCase().slice(0, 6)}`,
          title: formatI18nTemplate(s.hkFallbackCertTpl, { id }),
          issueDate: new Date().toISOString().split('T')[0],
          issuer: s.hkDefaultIssuer,
          status: 'verified',
          category: s.hkDefaultCertCategory,
          hashSignature: `SHA256-${Math.random().toString(36).substring(2, 14).toUpperCase()}`,
          watermarkSeal: `NA-CERT-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        });
      }
    },
    [supporterCertificates, s]
  );

  const handleDownloadCertificate = useCallback(
    (id: string) => {
      const cert = supporterCertificates.find((c) => c.id === id);
      const seal = cert?.watermarkSeal || `NA-CERT-2026-${id.toUpperCase().slice(0, 6)}`;
      const title = cert?.title || s.hkDefaultCertTitle;

      const fileText = generateCertificateContent(cert, seal, title);
      downloadTextFile(`certificate-${id}-${seal}.txt`, fileText);

      setVaultNoticeModal({
        title: s.hkDownloadCertTitle,
        message: formatI18nTemplate(s.hkDownloadCertMsgTpl, { title }),
        sealHash: seal,
        type: 'download',
      });
    },
    [supporterCertificates, s]
  );

  const handleExportVaultArchive = useCallback(() => {
    const archiveHash = `NA-ARCHIVE-${Math.random().toString(36).substring(2, 10).toUpperCase()}-2026`;
    const fileText = generateVaultArchiveContent(
      supporterCertificates,
      supporterVaultRecords,
      isGhostMode,
      archiveHash
    );

    downloadTextFile(`sovereign-vault-archive-${archiveHash}.txt`, fileText);

    setVaultNoticeModal({
      title: s.hkExportArchiveTitle,
      message: s.hkExportArchiveMsg,
      sealHash: archiveHash,
      type: 'archive',
    });
  }, [supporterCertificates, supporterVaultRecords, isGhostMode, s]);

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
    handleExportImpactReport,
    handleInspectChannel,
    handlePreviewCertificate,
    handleDownloadCertificate,
    handleExportVaultArchive,
  };
}
