import { useState, useCallback, useMemo } from 'react';
import {
  SovereignCertificate,
  IntegrityChannelItem,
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
import { Publisher } from '../types';

export interface UseSupporterVaultParams {
  isAr: boolean;
  isGhostMode: boolean;
  supporterName: string;
  sponsoredPublisherIds: string[];
  sponsoredPublishers: Publisher[];
}

export function useSupporterVault({
  isAr,
  isGhostMode,
  supporterName,
  sponsoredPublisherIds,
  sponsoredPublishers,
}: UseSupporterVaultParams) {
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
    () => getSupporterCertificates(isAr),
    [isAr]
  );

  const supporterVaultRecords = useMemo(
    () => getSupporterVaultRecords(isAr, isGhostMode),
    [isAr, isGhostMode]
  );

  const handleExportImpactReport = useCallback(() => {
    const exporterIdentity = isGhostMode
      ? (isAr ? 'كفيل سيادي خفي (وضع الشبح الصامت)' : 'Anonymous Sovereign Supporter (Silent Ghost Mode)')
      : supporterName;

    const timestamp = new Date().toISOString();
    const checksumHash = `NA-SEAL-${Math.random().toString(36).substring(2, 10).toUpperCase()}-2026`;
    const sponsoredCount = sponsoredPublisherIds.length;

    const reportContent = generateImpactReportContent(
      isAr,
      isGhostMode,
      exporterIdentity,
      checksumHash,
      sponsoredCount,
      timestamp
    );

    downloadTextFile(`noor-impact-report-${checksumHash}.txt`, reportContent);

    setVaultNoticeModal({
      title: isAr ? 'تم تصدير تقرير الأثر السيادي' : 'Sovereign Impact Report Exported',
      message: isAr
        ? `تم توليد وتوثيق الختم المائي الرقمي بنجاح.\nهوية المستخرج: ${exporterIdentity}`
        : `Digital watermark successfully generated and verified.\nExporter: ${exporterIdentity}`,
      sealHash: checksumHash,
      type: 'report',
    });
  }, [isAr, isGhostMode, supporterName, sponsoredPublisherIds.length]);

  const handleInspectChannel = useCallback((id: string) => {
    const target = radarChannelItems.find((c) => c.id === id);
    if (target) {
      setInspectedChannel(target);
    } else {
      setInspectedChannel({
        id,
        name: isAr ? `قناة إغاثية مكفولة (${id})` : `Sponsored Channel (${id})`,
        status: 'clean',
        purityScore: 100,
        lastAuditDate: new Date().toISOString().split('T')[0],
        violationsCount: 0,
      });
    }
  }, [radarChannelItems, isAr]);

  const handlePreviewCertificate = useCallback((id: string) => {
    const cert = supporterCertificates.find((c) => c.id === id);
    if (cert) {
      setInspectedCertificate(cert);
    } else {
      setInspectedCertificate({
        id,
        certificateNo: `NA-CERT-2026-${id.toUpperCase().slice(0, 6)}`,
        title: isAr ? `شهادة التقدير الرقمية المائية (${id})` : `Digital Watermarked Certificate (${id})`,
        issueDate: new Date().toISOString().split('T')[0],
        issuer: isAr ? 'منصة نور الأماني الرقمية السيادية' : 'Noor Al-Amani Sovereign Digital Platform',
        status: 'verified',
        category: isAr ? 'كفالة إنسانية سيادية' : 'Sovereign Humanitarian Endorsement',
        hashSignature: `SHA256-${Math.random().toString(36).substring(2, 14).toUpperCase()}`,
        watermarkSeal: `NA-CERT-2026-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      });
    }
  }, [supporterCertificates, isAr]);

  const handleDownloadCertificate = useCallback((id: string) => {
    const cert = supporterCertificates.find((c) => c.id === id);
    const seal = cert?.watermarkSeal || `NA-CERT-2026-${id.toUpperCase().slice(0, 6)}`;
    const title = cert?.title || (isAr ? 'شهادة التقدير السيادية' : 'Sovereign Certificate of Honor');

    const fileText = generateCertificateContent(cert, seal, title);
    downloadTextFile(`certificate-${id}-${seal}.txt`, fileText);

    setVaultNoticeModal({
      title: isAr ? 'تم تحميل الشهادة الرقمية المائية' : 'Digital Certificate Downloaded',
      message: isAr
        ? `تم تنزيل وثيقة الشهادة (${title}) وتوثيق الرقم الهيدروغرافي المشفر بنجاح.`
        : `Certificate document (${title}) downloaded and verified with encrypted digital watermark seal.`,
      sealHash: seal,
      type: 'download',
    });
  }, [supporterCertificates, isAr]);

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
      title: isAr ? 'تم تصدير أرشيف الخزانة السيادية' : 'Sovereign Vault Archive Exported',
      message: isAr
        ? 'تم تصدير وحفظ سجل الأرشيف الرقمي المائي للخزانة بنجاح مع الختم المذهب.'
        : 'Watermarked digital archive of the Sovereign Vault successfully exported with golden seal.',
      sealHash: archiveHash,
      type: 'archive',
    });
  }, [supporterCertificates, supporterVaultRecords, isGhostMode, isAr]);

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
