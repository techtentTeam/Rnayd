// Vault Export & Document Generation Service (Order 066 Decoupling)
// Handles watermarked file generation using server-signed hashes and live domain metrics.

import { SovereignCertificate, SovereignVaultRecord } from '../types';

export interface ImpactReportMetrics {
  engagementHours: number;
  outboundVisits: number;
  autonomyGrowthPercent: number;
  purityPercent: number;
  hmacSignature?: string;
}

export const downloadTextFile = (filename: string, content: string): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return true;
  } catch (err) {
    console.error('Error exporting vault document:', err);
    return false;
  }
};

export const generateImpactReportContent = (
  isAr: boolean,
  isGhostMode: boolean,
  exporterIdentity: string,
  checksumHash: string,
  sponsoredCount: number,
  timestamp: string = new Date().toISOString(),
  metrics: ImpactReportMetrics = {
    engagementHours: 0,
    outboundVisits: 0,
    autonomyGrowthPercent: 0,
    purityPercent: 0,
  }
): string => {
  const sigLine = metrics.hmacSignature || checksumHash;
  if (isAr) {
    return `=== منصة نور الأماني - تقرير الأثر التراكمي الموثق مائياً ===
رمز الختم الرقمي: ${checksumHash}
توقيع الخادم المشفر (HMAC-SHA256): ${sigLine}
تاريخ التصدير: ${timestamp}
هوية الكفيل المستخرج: ${exporterIdentity}
الحالة الرقمية: ${isGhostMode ? 'مُقنّع بحماية الشبح الصامت (100% Privacy)' : 'معلن محلياً'}

[مؤشرات الأثر التراكمي للجناح السيادي]:
- ساعات التفاعل المباشرة: ${metrics.engagementHours} ساعة
- إجمالي زيارات التحويل المباشر: ${metrics.outboundVisits} زيارة
- سلامة النقاء الرقمي: ${metrics.purityPercent}%
- مؤشر النمو والتكافؤ: ${metrics.autonomyGrowthPercent}%
- عدد القنوات المشمولة بالكفالة: ${sponsoredCount} قناة إغاثية

وثيقة موثقة خادمياً بتوقيع تشفيري حقيقي • منصة نور الأماني • بروتوكول 88`;
  }

  return `=== NOOR AL-AMANI PLATFORM - WATERMARKED CUMULATIVE IMPACT REPORT ===
Digital Seal Hash: ${checksumHash}
Server Cryptographic Signature (HMAC-SHA256): ${sigLine}
Export Timestamp: ${timestamp}
Exporter Identity: ${exporterIdentity}
Digital Mode: ${isGhostMode ? 'Masked with Silent Ghost Mode (100% Privacy)' : 'Locally Declared'}

[SOVEREIGN CUMULATIVE IMPACT METRICS]:
- Direct Engagement Hours: ${metrics.engagementHours} hrs
- Outbound Direct Visits: ${metrics.outboundVisits} visits
- Integrity Health Rating: ${metrics.purityPercent}%
- Autonomy Growth Index: ${metrics.autonomyGrowthPercent}%
- Sponsored Channels Count: ${sponsoredCount} channels

Server-Signed Digital Certificate • Noor Al-Amani Sovereign Platform • Protocol 88`;
};

export const generateCertificateContent = (
  cert: SovereignCertificate,
  seal: string,
  title: string
): string => {
  return `=== NOOR AL-AMANI PLATFORM - SERVER-SIGNED DIGITAL CERTIFICATE ===
Certificate No: ${cert.certificateNo || seal}
Title: ${title}
Status: ${cert.status.toUpperCase()}
Issue Date: ${cert.issueDate}
Issuer: ${cert.issuer}
Server Cryptographic Signature: ${cert.hashSignature}
Watermark Seal: ${seal}

Issued and signed by Noor Al-Amani Sovereign Trust Ledger under Protocol 88.`;
};

export const generateVaultArchiveContent = (
  certificates: SovereignCertificate[],
  vaultRecords: SovereignVaultRecord[],
  isGhostMode: boolean,
  archiveHash: string,
  hmacSignature?: string
): string => {
  return `=== NOOR AL-AMANI PLATFORM - SOVEREIGN VAULT ARCHIVE ===
Archive Seal Hash: ${archiveHash}
Server Cryptographic Signature: ${hmacSignature || archiveHash}
Generated At: ${new Date().toISOString()}
Certificates Count: ${certificates.length}
Vault Records Count: ${vaultRecords.length}
Privacy Shield: ${isGhostMode ? 'ACTIVE (Silent Ghost Mode)' : 'DECLARED LOCAL'}

Summary of Verified Sovereign Certificates:
${certificates.map((c) => `- [${c.certificateNo}] ${c.title} (${c.issueDate}) [${c.hashSignature}]`).join('\n')}

Summary of Vault Integrity Logs:
${vaultRecords.map((r) => `- [${r.recordNo}] ${r.type} -> ${r.targetChannel} (${r.timestamp})`).join('\n')}

Server-Signed Digital Vault Archive • Noor Al-Amani Sovereign Platform • Protocol 88`;
};
