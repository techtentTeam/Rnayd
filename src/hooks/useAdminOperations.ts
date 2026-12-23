import { useState, useCallback, useRef, useEffect } from 'react';
import {
  Language,
  Publisher,
  FairEngineWeights,
  VerificationQueueItem,
  ReportItem,
  AuditLog,
  AuditActionCategory,
  RaedaSuccessArchive,
  RubricScores,
  VerificationTier,
} from '../types';
import { translations } from '../lib/i18n';
import { defaultFairEngineWeights } from '../lib/fairEngine';
import { runDormantChannelSweeper } from '../lib/dormantSweeper';
import { apiAdapter, type RuntimeSecurityPosture } from '../services/apiAdapter';
import {
  buildApprovedPublisherSnapshot,
  buildReactivatedPublisherSnapshot,
  persistReactivationToServer,
  persistVerificationApprovalToServer,
  syncDormantTransitionsToServer,
} from '../services/adminGovernanceActions';
import { sectorLifecycleApi } from '../services/sectorLifecycleApi';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { eventBus } from '../services/eventBus';
import { governanceAuthService } from '../services/governanceAuthService';
import { mergeServerPublishersWithLocal } from './useServerDirectorySync';

import type { AdminSubTab } from '../../shared/types';
export type { AdminSubTab };

const VALID_ADMIN_SUBTABS: readonly AdminSubTab[] = [
  'OVERVIEW',
  'SMART_FILTERS',
  'ACCOUNTS',
  'SUPERVISOR_DESKS',
  'INTL_RECOMMENDATIONS',
  'WEIGHTS',
  'AUDIT',
  'ENCRYPTION',
  'VERIFICATION',
  'CHANNEL_UPDATES',
  'REPORTS',
  'BROADCAST',
  'SWEEPER',
  'ERRORS',
  'FUTURE_EXTENSIONS',
  'TAXONOMY',
  'HUMANITARIAN_TAXONOMY',
];
const ADMIN_SUBTAB_STORAGE_KEY = 'noor_admin_active_subtab';

interface UseAdminOperationsProps {
  weights: FairEngineWeights;
  setWeights: React.Dispatch<React.SetStateAction<FairEngineWeights>>;
  verificationQueue: VerificationQueueItem[];
  setVerificationQueue: React.Dispatch<React.SetStateAction<VerificationQueueItem[]>>;
  reports: ReportItem[];
  setReports: React.Dispatch<React.SetStateAction<ReportItem[]>>;
  auditLogs: AuditLog[];
  setAuditLogs: React.Dispatch<React.SetStateAction<AuditLog[]>>;
  publishers: Publisher[];
  setPublishers: React.Dispatch<React.SetStateAction<Publisher[]>>;
  setRaedaArchive?: React.Dispatch<React.SetStateAction<RaedaSuccessArchive[]>>;
  lang?: Language;
  navigationContext?: Record<string, unknown> | null;
  onClearNavigationContext?: () => void;
}

export function useAdminOperations({
  weights,
  setWeights,
  verificationQueue,
  setVerificationQueue,
  reports,
  setReports,
  auditLogs,
  setAuditLogs,
  publishers,
  setPublishers,
  setRaedaArchive,
  lang = 'ar',
  navigationContext,
  onClearNavigationContext,
}: UseAdminOperationsProps) {
  const t = translations[lang] || translations.ar;
  // Login State (Requires both UI state flag AND verified governance session token)
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return (
        localStorage.getItem('noor_admin_logged_in') === 'true' &&
        governanceAuthService.isAuthorizedSession('ADMIN') &&
        Boolean(governanceAuthService.getAuthToken('ADMIN'))
      );
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
      return false;
    }
  });

  const [adminEmail, setAdminEmail] = useState('admin@nooralamani.gov');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [confirmAdminPasscode, setConfirmAdminPasscode] = useState('');
  const [setupRequired, setSetupRequired] = useState(false);
  const [singleStepPreviewMode, setSingleStepPreviewMode] = useState(false);
  const [mfaStep, setMfaStep] = useState<'PIN' | 'MFA'>('PIN');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);
  const [mfaDevPreview, setMfaDevPreview] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [adminActionError, setAdminActionError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  useEffect(() => {
    if (isLoggedIn) return;
    let active = true;
    void governanceAuthService.getGovernanceBootstrapStatus().then((status) => {
      if (!active || !status) return;
      setSetupRequired(status.setupRequired);
      setSingleStepPreviewMode(status.singleStepPreviewMode);
      if (status.claimedEmailHint) {
        setAdminEmail((prev) => (prev === 'admin@nooralamani.gov' ? status.claimedEmailHint! : prev));
      }
    });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);
  const [isCheckingSecurityPosture, setIsCheckingSecurityPosture] = useState(false);
  const [isDispatchingNotif, setIsDispatchingNotif] = useState(false);
  const [notifDispatchStatus, setNotifDispatchStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [dispatchedNotifsLog, setDispatchedNotifsLog] = useState<
    Array<{ id: string; title: string; body: string; targetRole: string; type: string; timestamp: string }>
  >([]);
  const [securityPosture, setSecurityPosture] = useState<RuntimeSecurityPosture>(() => {
    const proto =
      typeof window !== 'undefined' && window.location?.protocol
        ? window.location.protocol.replace(':', '').toUpperCase()
        : 'HTTPS';
    const httpsActive = proto === 'HTTPS';
    return {
      httpsActive,
      protocol: httpsActive ? 'HTTPS / TLS' : `${proto} (Local)`,
      sessionSigningConfigured: false,
      mfaRequiredForGovernance: true,
      xContentTypeOptions: 'nosniff',
      referrerPolicy: 'strict-origin-when-cross-origin',
      sweeperScheduleMode: 'checking',
      checkedAt: new Date().toISOString(),
      authoritySource: 'BROWSER_RUNTIME_FALLBACK',
      reachable: false,
    };
  });
  const weightSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAdminActionError = useCallback(() => setAdminActionError(null), []);

  // Verify active server governance session on mount so revoked/expired tokens cannot persist
  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    void governanceAuthService.verifyActiveSessionOnServer('ADMIN').then((status) => {
      if (!active || status.authenticated) return;
      setIsLoggedIn(false);
      try {
        localStorage.setItem('noor_admin_logged_in', 'false');
      } catch {
        // Ignore restricted local storage
      }
    });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  // Sub-tabs with session persistence and arterial context consumption
  const [activeSubTab, setActiveSubTab] = useState<AdminSubTab>(() => {
    if (typeof window === 'undefined') return 'OVERVIEW';
    try {
      const saved = window.sessionStorage.getItem(ADMIN_SUBTAB_STORAGE_KEY) as AdminSubTab | null;
      return saved && VALID_ADMIN_SUBTABS.includes(saved) ? saved : 'OVERVIEW';
    } catch {
      return 'OVERVIEW';
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(ADMIN_SUBTAB_STORAGE_KEY, activeSubTab);
    } catch {
      // Restricted session storage
    }
  }, [activeSubTab]);

  useEffect(() => {
    if (!navigationContext) return;
    const requestedTab = navigationContext.targetAdminTab;
    if (
      typeof requestedTab === 'string' &&
      VALID_ADMIN_SUBTABS.includes(requestedTab as AdminSubTab)
    ) {
      setActiveSubTab(requestedTab as AdminSubTab);
    }
    onClearNavigationContext?.();
  }, [navigationContext, onClearNavigationContext]);

  // Audit filters
  const [auditSearchQuery, setAuditSearchQuery] = useState('');
  const [selectedAuditCategory, setSelectedAuditCategory] = useState<'ALL' | AuditActionCategory | 'SENSITIVE'>('ALL');
  const [auditTimeRange, setAuditTimeRange] = useState<'ALL' | 'TODAY' | 'WEEK' | 'MONTH'>('ALL');
  const [showSectorChart, setShowSectorChart] = useState<boolean>(true);


  // Sweeper State
  const [sweeperRunning, setSweeperRunning] = useState(false);
  const [lastSweeperReport, setLastSweeperReport] = useState<{
    status: string;
    serverSynced: boolean;
    cleanedRecordsCount: number;
    purgedCacheEntries: number;
    localCleanedCount: number;
    activeAntiFraudKeysRemaining: number;
    executionTimeMs: number;
    timestamp: string;
    ssotReference: string;
    descriptionAr: string;
    schedulerMode?: string;
    details?: Record<string, unknown>;
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (!isLoggedIn) return;
    let active = true;
    void apiAdapter.fetchSecurityPosture().then((posture) => {
      if (active) setSecurityPosture(posture);
    });
    void apiAdapter.fetchVerificationQueue().then((res) => {
      if (active && res.success && Array.isArray(res.items)) {
        setVerificationQueue(res.items);
      }
    });
    return () => {
      active = false;
    };
  }, [isLoggedIn, setVerificationQueue]);

  useEffect(() => {
    if (!isLoggedIn || activeSubTab !== 'VERIFICATION') return;
    let active = true;
    void Promise.all([
      apiAdapter.fetchVerificationQueue(),
      apiAdapter.fetchPublicPublishers(),
    ]).then(([queueRes, dirRes]) => {
      if (!active) return;
      if (queueRes.success && Array.isArray(queueRes.items)) {
        setVerificationQueue(queueRes.items);
      }
      if (dirRes.status === 'ok' && Array.isArray(dirRes.publishers) && dirRes.publishers.length > 0) {
        const authoritativeList = dirRes.publishers;
        setPublishers((prev) => mergeServerPublishersWithLocal(prev, authoritativeList));
      }
    });
    return () => {
      active = false;
    };
  }, [isLoggedIn, activeSubTab, setVerificationQueue, setPublishers]);

  // Log Category Helper
  const getLogCategory = useCallback((log: AuditLog): AuditActionCategory => {
    if (log.category) return log.category;
    const text = (log.action + ' ' + log.details + ' ' + log.actor).toLowerCase();
    if (
      text.includes('تشفير') ||
      text.includes('أمن') ||
      text.includes('دخول') ||
      text.includes('وصول') ||
      text.includes('حماية') ||
      text.includes('كلمة') ||
      text.includes('مفتاح') ||
      text.includes('security')
    ) {
      return 'SECURITY';
    }
    if (
      text.includes('نظام') ||
      text.includes('خادم') ||
      text.includes('تطهير') ||
      text.includes('ذاكرة') ||
      text.includes('أداء') ||
      text.includes('مزامنة') ||
      text.includes('مكنسة') ||
      text.includes('sweeper') ||
      text.includes('technical')
    ) {
      return 'TECHNICAL';
    }
    return 'PROCEDURAL';
  }, []);

  const resetMfaStep = useCallback(() => {
    setMfaStep('PIN');
    setMfaCode('');
    setMfaChallengeId(null);
    setMfaDevPreview(null);
    setAuthError(null);
  }, []);

  const handleAdminLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError(t.adminGateInvalidEmailErr);
      return;
    }
    setIsAuthenticating(true);
    try {
      const authRes = setupRequired
        ? await governanceAuthService.claimAdminPin({
            email: cleanEmail,
            pin: adminPasscode,
            confirmPin: confirmAdminPasscode,
          })
        : await governanceAuthService.authenticateGovernanceSession(
            'ADMIN',
            adminPasscode,
            mfaStep === 'MFA'
              ? {
                  challengeId: mfaChallengeId || undefined,
                  mfaCode,
                  recipientId: cleanEmail,
                }
              : { recipientId: cleanEmail }
          );

      if (authRes.mfaRequired) {
        setSetupRequired(false);
        setMfaStep('MFA');
        setMfaChallengeId(authRes.challengeId || null);
        setMfaDevPreview(authRes.devOtpPreview || null);
        setMfaCode('');
        return;
      }

      if (!authRes.success) {
        if (authRes.errorCode === 'ADMIN_ALREADY_CONFIGURED') {
          setSetupRequired(false);
        }
        if (authRes.errorCode === 'GOVERNANCE_PIN_NOT_CONFIGURED') {
          setSetupRequired(true);
        }
        const mappedErr =
          authRes.errorCode === 'GOVERNANCE_PIN_NOT_CONFIGURED'
            ? 'لم يتم تعيين رمز دخول للإدارة بعد. اختر رمز دخول خاص بك الآن ثم اضغط للمتابعة.'
            : authRes.errorCode === 'HTTP_429' ||
              authRes.errorCode === 'RATE_LIMITED' ||
              authRes.errorCode === 'GOVERNANCE_PIN_LOCKED' ||
              authRes.errorCode === 'MFA_LOCKED'
            ? t.authErrRateLimited
            : authRes.errorCode === 'INVALID_MFA_CODE'
            ? t.authVerifyErrInvalidCode
            : authRes.errorCode === 'MFA_CHALLENGE_EXPIRED'
            ? t.authVerifyErrExpired
            : authRes.error || t.adminGateAuthFailedErr;
        setAuthError(mappedErr);
        return;
      }

      setIsLoggedIn(true);
      setSetupRequired(false);
      setAdminPasscode('');
      setConfirmAdminPasscode('');
      setMfaCode('');
      setMfaChallengeId(null);
      setMfaDevPreview(null);
      setMfaStep('PIN');
      try {
        localStorage.setItem('noor_admin_logged_in', 'true');
      } catch (err) {
        console.error("Error in Noor Al-Amani Module:", err);
      }

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: `مدير النظام (${adminEmail || 'System Admin'})`,
        role: 'ADMIN',
        action: setupRequired
          ? 'تعيين رمز دخول الإدارة لأول مرة والدخول الموثق إلى غرفة العمليات'
          : 'تسجيل دخول موثق إلى غرفة عمليات التحكم في النظام',
        details: setupRequired
          ? 'تم حفظ رمز دخول الإدارة مشفراً في الخادم وإصدار جلسة موقعة مباشرة.'
          : 'تم الدخول إلى غرفة العمليات بعد التحقق من الخادم وإصدار جلسة موقعة.',
        category: 'SECURITY',
      };
      setAuditLogs((prev) => [log, ...prev]);
      apiAdapter.syncAuditLog(log).catch((err) => {
        console.error("Error in Noor Al-Amani Module:", err);
      });
    } finally {
      setIsAuthenticating(false);
    }
  }, [adminEmail, adminPasscode, confirmAdminPasscode, mfaChallengeId, mfaCode, mfaStep, setAuditLogs, setupRequired, t]);

  const handleAdminLogout = useCallback(() => {
    governanceAuthService.clearGovernanceSession();
    setIsLoggedIn(false);
    setAuthError(null);
    setMfaStep('PIN');
    setMfaCode('');
    setMfaChallengeId(null);
    setMfaDevPreview(null);
    try {
      localStorage.setItem('noor_admin_logged_in', 'false');
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }
  }, []);

  // Honest Read-Only Runtime Security Posture Refresh
  const handleRefreshSecurityPosture = useCallback(async () => {
    setIsCheckingSecurityPosture(true);
    try {
      const posture = await apiAdapter.fetchSecurityPosture();
      setSecurityPosture(posture);
      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'مدير العمليات السيادية',
        role: 'ADMIN',
        action: `فحص وضع أمن النقل والجلسات [${posture.protocol}]`,
        details: `تحقق مباشر من /api/health — توقيع الخادم: ${
          posture.sessionSigningConfigured ? 'مكوّن' : 'افتراضي/مؤقت'
        }، MFA الحوكمة: ${posture.mfaRequiredForGovernance ? 'إلزامي' : 'معطّل'}.`,
        category: 'SECURITY',
      };
      setAuditLogs((logs) => [log, ...logs]);
      void apiAdapter.syncAuditLog(log);
    } finally {
      setIsCheckingSecurityPosture(false);
    }
  }, [setAuditLogs]);

  // Sweeper Execution (Server + Local + Dormant FSM + Server SSOT Sync)
  const handleRunSweeper = useCallback(async () => {
    setSweeperRunning(true);
    setAdminActionError(null);
    try {
      const report = await apiAdapter.triggerCronSweeper();
      setLastSweeperReport(report);

      const dormantSummary = runDormantChannelSweeper(publishers);
      const dormantSyncRes = await syncDormantTransitionsToServer(
        publishers,
        dormantSummary.updatedPublishers
      );

      let activePublishersList = dormantSummary.updatedPublishers;
      let archiveMigratedCount = 0;
      try {
        const syncRes = await sectorLifecycleApi.syncRaedaArchiveV1(activePublishersList);
        if (syncRes.success && Array.isArray(syncRes.archive)) {
          archiveMigratedCount = syncRes.migratedCount;
          setRaedaArchive?.(syncRes.archive);
          eventBus.publish('RAEDA_ARCHIVE_UPDATED', {
            archive: syncRes.archive,
            dalalChannels: syncRes.dalalChannels,
          });
          if (syncRes.graduatedPublisherIds.length > 0) {
            const graduatedSet = new Set(syncRes.graduatedPublisherIds);
            activePublishersList = activePublishersList.filter((p) => !graduatedSet.has(p.id));
          }
        }
      } catch (archiveErr) {
        console.error('Error in Noor Al-Amani Archive Sync Module:', archiveErr);
      }

      setPublishers(activePublishersList);

      if (!report.serverSynced || dormantSyncRes.failedIds.length > 0) {
        setAdminActionError(
          !report.serverSynced
            ? report.descriptionAr
            : `تعذّر مزامنة حالة الخمول على الخادم للقنوات: ${dormantSyncRes.failedIds.join(', ')}`
        );
      }

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'المكنسة البرمجية ومزامنة الأرشيف (Sovereign Sweeper & Archive Sync)',
        role: 'ADMIN',
        action: 'تطهير السجلات المنتهية ومزامنة القنوات الخاملة وأرشيف رائدة',
        details: `تطهير فعلي: ${report.cleanedRecordsCount} سجلاً (خادم: ${report.purgedCacheEntries}، محلي: ${report.localCleanedCount}). فحص القنوات: تخفيض ${dormantSummary.demotedCount} خاملة، وتنشيط ${dormantSummary.reactivatedCount} (مزامنة خادمية: ${dormantSyncRes.syncedCount}). ترحيل ${archiveMigratedCount} إلى أرشيف رائدة.`,
        category: 'TECHNICAL',
      };

      const newAuditLogs = [log, ...dormantSummary.auditLogs];
      setAuditLogs((prev) => [...newAuditLogs, ...prev]);
      void apiAdapter.syncAuditLog(log);
    } catch (err) {
      console.error('Error in Noor Al-Amani Module:', err);
      setAdminActionError('تعذّر إكمال دورة المكنسة البرمجية.');
    } finally {
      setSweeperRunning(false);
    }
  }, [publishers, setAuditLogs, setPublishers, setRaedaArchive]);

  // Reactivate Publisher (FSM + Fail-Closed Server SSOT Sync with Rollback)
  const handleReactivatePublisher = useCallback(
    async (publisherId: string) => {
      setAdminActionError(null);
      const targetPub = publishers.find((p) => p.id === publisherId);
      if (!targetPub) return;

      const reactivatedAt = new Date().toISOString();
      const snapshot = buildReactivatedPublisherSnapshot(targetPub, reactivatedAt);
      if (!snapshot.isLegal || !snapshot.updatedPublisher) {
        setAdminActionError(snapshot.error || 'لا يمكن إعادة تنشيط القناة من حالتها الحالية.');
        return;
      }

      const previousPublishers = publishers;
      const updatedPub = snapshot.updatedPublisher;
      setPublishers((prev) => prev.map((p) => (p.id === publisherId ? updatedPub : p)));

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'مدير النظام (Admin)',
        role: 'ADMIN',
        action: `إعادة تنشيط يدوية للقناة الخاملة (${targetPub.name})`,
        details: `تم إلغاء تصنيف الخمول يدوياً وتجديد تاريخ النشاط ومزامنته مع الخادم.`,
        category: 'SECURITY',
        targetId: publisherId,
        targetType: 'PUBLISHER',
      };

      const syncRes = await persistReactivationToServer(publisherId, reactivatedAt, log);
      if (!syncRes.ok) {
        setPublishers(previousPublishers);
        setAdminActionError(`فشلت مزامنة إعادة تنشيط القناة (${targetPub.name}) مع الخادم: ${syncRes.error}`);
        return;
      }

      setAuditLogs((prev) => [log, ...prev]);
    },
    [publishers, setAuditLogs, setPublishers]
  );

  // Weight Sliders (Debounced sync to server FairEngine Governance authority)
  const handleWeightChange = useCallback((key: keyof FairEngineWeights, value: number) => {
    const previousWeights = { ...weights };
    const nextWeights = { ...weights, [key]: value };
    setWeights(nextWeights);
    sectorInterconnector.notifyFairWeightsCalibrated(nextWeights);

    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'مدير النظام (Admin)',
      role: 'ADMIN',
      action: `تعديل وزن خوارزمية محرك العدالة (${key})`,
      details: `تم تحديث الوزن المحدد لخوارزمية توزيع الفرص الخوارزمية إلى القيمة (${value}).`,
      category: 'PROCEDURAL',
      targetId: key,
      targetType: 'FAIR_ENGINE',
    };
    setAuditLogs((prev) => [log, ...prev]);

    if (weightSyncTimerRef.current) {
      clearTimeout(weightSyncTimerRef.current);
    }
    weightSyncTimerRef.current = setTimeout(async () => {
      const res = await apiAdapter.updateFairEngineWeights(
        nextWeights,
        previousWeights,
        `تعديل وزن ${key} إلى ${value} من غرفة العمليات`
      );
      if (!res.success) {
        setWeights(previousWeights);
        sectorInterconnector.notifyFairWeightsCalibrated(previousWeights);
        setAdminActionError(`تعذّر حفظ أوزان محرك العدالة على الخادم: ${res.error || 'خطأ غير متوقع'}`);
      }
    }, 450);
  }, [weights, setAuditLogs, setWeights]);

  const handleResetWeights = useCallback(async () => {
    setAdminActionError(null);
    const previousWeights = { ...weights };
    setWeights(defaultFairEngineWeights);
    sectorInterconnector.notifyFairWeightsCalibrated(defaultFairEngineWeights);
    const res = await apiAdapter.updateFairEngineWeights(
      defaultFairEngineWeights,
      previousWeights,
      'استعادة الأوزان القياسية لمحرك العدالة من غرفة العمليات'
    );
    if (!res.success) {
      setWeights(previousWeights);
      sectorInterconnector.notifyFairWeightsCalibrated(previousWeights);
      setAdminActionError(`تعذّر استعادة أوزان محرك العدالة على الخادم: ${res.error || 'خطأ غير متوقع'}`);
      return;
    }
    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'مدير النظام (Admin)',
      role: 'ADMIN',
      action: 'استعادة الأوزان القياسية لمحرك العدالة',
      details: 'تمت إعادة ضبط كافة أوزان الخوارزمية للقيم الافتراضية.',
      category: 'PROCEDURAL',
      targetId: 'DEFAULT_WEIGHTS',
      targetType: 'FAIR_ENGINE',
    };
    setAuditLogs((prev) => [log, ...prev]);
  }, [weights, setAuditLogs, setWeights]);

  // Verification Queue Decision Handlers (Fail-Closed Awaited Server Sync + Rollback)
  const handleApproveVerification = useCallback(
    async (item: VerificationQueueItem, customNote?: string, rubricScores?: RubricScores) => {
      setAdminActionError(null);
      const isIncomplete =
        item.dataCompletenessScore < 70 || !item.emailVerified || !item.channelUrlValid;

      const totalRubric = rubricScores
        ? rubricScores.identityAuthenticity +
          rubricScores.fieldPresenceProof +
          rubricScores.channelIntegrity +
          rubricScores.humanitarianAlignment
        : undefined;

      const previousQueue = verificationQueue;
      const previousPublishers = publishers;

      const updatedQueue = verificationQueue.map((v) =>
        v.id === item.id
          ? {
              ...v,
              reviewStatus: 'APPROVED' as const,
              reviewerNotes:
                customNote ||
                (isIncomplete
                  ? 'اعتماد استثنائي تجاوز نسبة اكتمال البيانات'
                  : 'تم التدقيق والاعتماد القياسي'),
              rubricScores: rubricScores || v.rubricScores,
              totalRubricScore: totalRubric !== undefined ? totalRubric : v.totalRubricScore,
            }
          : v
      );

      let approvedTier: VerificationTier = 'GOLD';
      if (totalRubric !== undefined) {
        if (totalRubric >= 90) approvedTier = 'PLATINUM';
        else if (totalRubric >= 70) approvedTier = 'GOLD';
        else approvedTier = 'BASIC';
      }

      setVerificationQueue(updatedQueue);
      setPublishers((prev) =>
        prev.map((p) =>
          p.id === item.publisherId
            ? buildApprovedPublisherSnapshot(p, approvedTier, totalRubric, rubricScores)
            : p
        )
      );

      const effectiveNote =
        customNote ||
        (isIncomplete
          ? 'اعتماد استثنائي تجاوز نسبة اكتمال البيانات'
          : 'تم التدقيق والاعتماد القياسي');

      const syncRes = await persistVerificationApprovalToServer({
        item,
        updatedQueue,
        approvedTier,
        reviewerNotes: effectiveNote,
        totalRubric,
        rubricScores,
      });

      if (!syncRes.ok) {
        setVerificationQueue(
          syncRes.conflict && Array.isArray(syncRes.items) ? syncRes.items : previousQueue
        );
        setPublishers(previousPublishers);
        setAdminActionError(
          syncRes.conflict
            ? `تعارض تزامن على طابور التحقق (${item.publisherName}): تم تحديث القائمة من الخادم، يرجى إعادة المحاولة.`
            : `تعذّر اعتماد التوثيق على الخادم (${item.publisherName}): ${syncRes.error}`
        );
        return;
      }

      if (Array.isArray(syncRes.items)) {
        setVerificationQueue(syncRes.items);
      }
      if (syncRes.publisher) {
        const authoritativePub = syncRes.publisher;
        setPublishers((prev) =>
          prev.map((p) => (p.id === item.publisherId ? { ...p, ...authoritativePub } : p))
        );
      }

      const logAction = isIncomplete
        ? '⚠️ اعتماد توثيق ناشر [استثناء إداري حوكمي - اكتمال منخفض]'
        : `اعتماد توثيق ناشر وترقية الشارة (${totalRubric !== undefined ? `تقييم رباعي: ${totalRubric}/100` : 'قياسي'})`;

      const logDetails = isIncomplete
        ? `تمت الموافقة الاستثنائية على طلب الناشر (${item.publisherName}) بنسبة اكتمال بيانات (${item.dataCompletenessScore}%). ملاحظات المراجع: ${customNote || 'تجاوز استثنائي بقرار سيادي مبرر'}.`
        : `تمت الموافقة الرسمية والاعتماد لطلب الناشر (${item.publisherName}) وترقيته للقوائم النشطة بقطاع دلال/رائدة. ${
            totalRubric !== undefined
              ? `التقييم الرباعي: أصالة الهوية (${rubricScores?.identityAuthenticity}/25)، التوثيق الميداني (${rubricScores?.fieldPresenceProof}/25)، نزاهة القناة (${rubricScores?.channelIntegrity}/25)، المواءمة الإنسانية (${rubricScores?.humanitarianAlignment}/25). المجموع: ${totalRubric}/100.`
              : ''
          }`;

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'لجنة التحقق والحوكمة (Reviewer Committee)',
        role: 'ADMIN',
        action: logAction,
        details: logDetails,
        category: isIncomplete ? 'SECURITY' : 'PROCEDURAL',
        targetId: item.publisherId || item.id,
        targetType: 'VERIFICATION_QUEUE',
      };

      setAuditLogs((prev) => [log, ...prev]);
      eventBus.publish('VERIFICATION_DECISION_MADE', {
        decision: 'APPROVED',
        publisherId: item.publisherId,
        publisherName: item.publisherName,
        note: customNote,
      });
      void apiAdapter.syncAuditLog(log);
    },
    [verificationQueue, publishers, setVerificationQueue, setPublishers, setAuditLogs]
  );

  const handleRejectVerification = useCallback(
    async (item: VerificationQueueItem, reason: string) => {
      setAdminActionError(null);
      const previousQueue = verificationQueue;
      const effectiveReason = reason || 'رفض الطلب لعدم استيفاء الشروط السيادية';
      const updatedQueue = verificationQueue.map((v) =>
        v.id === item.id
          ? {
              ...v,
              reviewStatus: 'REJECTED' as const,
              reviewerNotes: effectiveReason,
            }
          : v
      );
      setVerificationQueue(updatedQueue);

      const decisionRes = await apiAdapter.decideVerificationQueueItem({
        itemId: item.id,
        decision: 'REJECTED',
        reviewerNotes: effectiveReason,
      });
      if (!decisionRes.success) {
        setVerificationQueue(
          decisionRes.conflict && Array.isArray(decisionRes.items) ? decisionRes.items : previousQueue
        );
        setAdminActionError(
          decisionRes.conflict
            ? 'تعارض تزامن على طابور التحقق: تم تحديث القائمة من الخادم، يرجى إعادة المحاولة.'
            : `تعذّر حفظ قرار الرفض على الخادم: ${decisionRes.error}`
        );
        return;
      }
      if (Array.isArray(decisionRes.items)) {
        setVerificationQueue(decisionRes.items);
      }

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'لجنة التحقق والحوكمة (Reviewer Committee)',
        role: 'ADMIN',
        action: '🚨 رفض طلب توثيق ناشر وتوثيق سبب الاستبعاد',
        details: `تم رفض طلب التوثيق للناشر (${item.publisherName}). سبب الرفض الحوكمي: ${reason || 'عدم كفاية الأدلة المرفقة'}.`,
        category: 'PROCEDURAL',
        targetId: item.publisherId || item.id,
        targetType: 'VERIFICATION_QUEUE',
      };

      setAuditLogs((prev) => [log, ...prev]);
      eventBus.publish('VERIFICATION_DECISION_MADE', {
        decision: 'REJECTED',
        publisherId: item.publisherId,
        publisherName: item.publisherName,
        note: reason,
      });
      void apiAdapter.syncAuditLog(log);
    },
    [verificationQueue, setVerificationQueue, setAuditLogs]
  );

  const handleRequestInfoVerification = useCallback(
    async (item: VerificationQueueItem, infoNeeded: string) => {
      setAdminActionError(null);
      const previousQueue = verificationQueue;
      const effectiveNote = infoNeeded || 'طلب معلومات وإثباتات إضافية';
      const updatedQueue = verificationQueue.map((v) =>
        v.id === item.id
          ? {
              ...v,
              reviewStatus: 'NEEDS_INFO' as const,
              reviewerNotes: effectiveNote,
            }
          : v
      );
      setVerificationQueue(updatedQueue);

      const decisionRes = await apiAdapter.decideVerificationQueueItem({
        itemId: item.id,
        decision: 'NEEDS_INFO',
        reviewerNotes: effectiveNote,
      });
      if (!decisionRes.success) {
        setVerificationQueue(
          decisionRes.conflict && Array.isArray(decisionRes.items) ? decisionRes.items : previousQueue
        );
        setAdminActionError(
          decisionRes.conflict
            ? 'تعارض تزامن على طابور التحقق: تم تحديث القائمة من الخادم، يرجى إعادة المحاولة.'
            : `تعذّر حفظ طلب استكمال البيانات على الخادم: ${decisionRes.error}`
        );
        return;
      }
      if (Array.isArray(decisionRes.items)) {
        setVerificationQueue(decisionRes.items);
      }

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'لجنة التحقق والحوكمة (Reviewer Committee)',
        role: 'ADMIN',
        action: 'طلب استكمال بيانات وتحفظ حوكمي مؤقت',
        details: `تم تعليق طلب التوثيق للناشر (${item.publisherName}) بانتظار توفير المعلومات التالية: ${infoNeeded || 'تحديث البيانات'}.`,
        category: 'PROCEDURAL',
        targetId: item.publisherId || item.id,
        targetType: 'VERIFICATION_QUEUE',
      };

      setAuditLogs((prev) => [log, ...prev]);
      eventBus.publish('VERIFICATION_DECISION_MADE', {
        decision: 'NEEDS_INFO',
        publisherId: item.publisherId,
        publisherName: item.publisherName,
        note: infoNeeded,
      });
      void apiAdapter.syncAuditLog(log);
    },
    [verificationQueue, setVerificationQueue, setAuditLogs]
  );

  // Report Resolution (Fail-Closed Awaited Server Sync + Rollback)
  const handleResolveReport = useCallback(async (reportId: string) => {
    setAdminActionError(null);
    const timestamp = new Date().toISOString();
    let previousSnapshot: ReportItem[] | null = null;
    setReports((prev) => {
      previousSnapshot = prev;
      return prev.map((r) => {
        if (r.id === reportId) {
          const newHistoryItem = {
            id: `rh-${Date.now()}`,
            reportId: r.id,
            previousStatus: r.status,
            newStatus: 'RESOLVED' as const,
            adminDecision: 'معالجة البلاغ وتأكيد النتيجة الحوكمية وإتاحة الاستمرار العادل للناشر',
            changedBy: 'مدير النظام (Admin)',
            createdAt: timestamp,
          };
          return {
            ...r,
            status: 'RESOLVED' as const,
            history: [...(r.history || []), newHistoryItem],
          };
        }
        return r;
      });
    });

    const resolveRes = await apiAdapter.resolveReport(reportId);
    if (!resolveRes.success) {
      if (previousSnapshot) {
        setReports(previousSnapshot);
      }
      setAdminActionError(`تعذّر حفظ قرار معالجة البلاغ على الخادم: ${resolveRes.error || 'خطأ غير متوقع'}`);
      return;
    }

    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp,
      actor: 'إدارة الحوكمة والبلاغات',
      role: 'ADMIN',
      action: 'معالجة بلاغ وتحديث سجل التسلسل التاريخي',
      details: `تمت معالجة البلاغ رقم (${reportId}) وتسجيل قرار الإدارة بالكامل في سجل التاريخ.`,
      category: 'PROCEDURAL',
    };
    setAuditLogs((prev) => [log, ...prev]);
    eventBus.publish('REPORT_RESOLVED', { reportId });
  }, [setReports, setAuditLogs]);

  const clearNotifDispatchStatus = useCallback(() => setNotifDispatchStatus(null), []);

  const handleDispatchAdminNotification = useCallback(
    async (payload: {
      targetRole: 'VISITOR' | 'ALL' | 'CONTENT_SUPPORTER' | 'PUBLISHER' | 'SUPPORTER' | 'SPONSOR' | 'AUDITOR';
      title: string;
      body: string;
      type: 'INFO' | 'SUCCESS' | 'WARNING' | 'SYSTEM';
    }): Promise<boolean> => {
      setIsDispatchingNotif(true);
      setNotifDispatchStatus(null);
      try {
        const res = await apiAdapter.dispatchAdminNotification(payload);
        if (!res.success) {
          setNotifDispatchStatus({
            ok: false,
            message: res.error || 'تعذر إرسال الإشعار عبر الخادم؛ تأكد من جلسة المشرف.',
          });
          return false;
        }
        const serverRecord = (res.notification || {}) as {
          id?: string;
          timestamp?: string;
        };
        const timestamp = serverRecord.timestamp || new Date().toISOString();
        const noticeRecord = {
          id: serverRecord.id || `adm-msg-${Date.now()}`,
          title: payload.title,
          body: payload.body,
          timestamp,
          isRead: false,
          type: payload.type,
          targetRole: payload.targetRole,
        };
        eventBus.publish('ADMIN_NOTIFICATION_DISPATCHED', noticeRecord);
        setDispatchedNotifsLog((prev) => [noticeRecord, ...prev].slice(0, 30));

        const auditEntry: AuditLog = {
          id: `aud-${Date.now()}`,
          timestamp,
          actor: 'مدير المنظومة (Admin)',
          role: 'ADMIN',
          action: `بث إشعار موجه (${payload.targetRole})`,
          details: `${payload.title}: ${payload.body}`,
          category: 'PROCEDURAL',
        };
        setAuditLogs((prev) => [auditEntry, ...prev]);
        void apiAdapter.syncAuditLog(auditEntry);
        setNotifDispatchStatus({
          ok: true,
          message: `تم إرسال الإشعار بنجاح إلى جرس (${payload.targetRole === 'VISITOR' ? 'الزوار' : payload.targetRole}).`,
        });
        return true;
      } finally {
        setIsDispatchingNotif(false);
      }
    },
    [setAuditLogs]
  );

  return {
    isLoggedIn,
    adminEmail,
    setAdminEmail,
    adminPasscode,
    setAdminPasscode,
    confirmAdminPasscode,
    setConfirmAdminPasscode,
    setupRequired,
    singleStepPreviewMode,
    mfaStep,
    mfaCode,
    setMfaCode,
    mfaDevPreview,
    resetMfaStep,
    authError,
    adminActionError,
    clearAdminActionError,
    isAuthenticating,
    securityPosture,
    isCheckingSecurityPosture,
    activeSubTab,
    setActiveSubTab,
    auditSearchQuery,
    setAuditSearchQuery,
    selectedAuditCategory,
    setSelectedAuditCategory,
    auditTimeRange,
    setAuditTimeRange,
    showSectorChart,
    setShowSectorChart,
    sweeperRunning,
    lastSweeperReport,
    isDispatchingNotif,
    notifDispatchStatus,
    dispatchedNotifsLog,
    getLogCategory,
    handleAdminLogin,
    handleAdminLogout,
    handleRefreshSecurityPosture,
    handleRunSweeper,
    handleReactivatePublisher,
    handleWeightChange,
    handleResetWeights,
    handleApproveVerification,
    handleRejectVerification,
    handleRequestInfoVerification,
    handleResolveReport,
    handleDispatchAdminNotification,
    clearNotifDispatchStatus,
  };
}
