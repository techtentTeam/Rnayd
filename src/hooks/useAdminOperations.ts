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
import { transitionPublisherState } from '../lib/publisherStateMachine';
import { apiAdapter } from '../services/apiAdapter';
import { runArchiveSyncJob } from '../services/archiveSyncService';
import { sectorInterconnector } from '../services/sectorInterconnector';
import { eventBus } from '../services/eventBus';
import { governanceAuthService } from '../services/governanceAuthService';

export type AdminSubTab =
  | 'WEIGHTS'
  | 'AUDIT'
  | 'ENCRYPTION'
  | 'VERIFICATION'
  | 'CHANNEL_UPDATES'
  | 'REPORTS'
  | 'SWEEPER'
  | 'ERRORS'
  | 'FUTURE_EXTENSIONS'
  | 'TAXONOMY'
  | 'HUMANITARIAN_TAXONOMY';

const VALID_ADMIN_SUBTABS: readonly AdminSubTab[] = [
  'WEIGHTS',
  'AUDIT',
  'ENCRYPTION',
  'VERIFICATION',
  'CHANNEL_UPDATES',
  'REPORTS',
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
  const [mfaStep, setMfaStep] = useState<'PIN' | 'MFA'>('PIN');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);
  const [mfaDevPreview, setMfaDevPreview] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isEncryptionActive, setIsEncryptionActive] = useState<boolean>(true);
  const weightSyncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    if (typeof window === 'undefined') return 'WEIGHTS';
    try {
      const saved = window.sessionStorage.getItem(ADMIN_SUBTAB_STORAGE_KEY) as AdminSubTab | null;
      return saved && VALID_ADMIN_SUBTABS.includes(saved) ? saved : 'WEIGHTS';
    } catch {
      return 'WEIGHTS';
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

  // Verification Queue Decision Modal State
  const [activeVerificationItem, setActiveVerificationItem] = useState<VerificationQueueItem | null>(null);
  const [verificationModalType, setVerificationModalType] = useState<
    'APPROVE_STANDARD' | 'APPROVE_EXCEPTION' | 'REJECT' | 'NEEDS_INFO' | null
  >(null);
  const [verificationNoteInput, setVerificationNoteInput] = useState<string>('');

  // Sweeper State
  const [sweeperRunning, setSweeperRunning] = useState(false);
  const [lastSweeperReport, setLastSweeperReport] = useState<{
    status: string;
    purgedCacheEntries: number;
    activeAntiFraudKeysRemaining: number;
    executionTimeMs: number;
    timestamp: string;
    ssotReference: string;
    descriptionAr: string;
  } | null>(null);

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
      const authRes = await governanceAuthService.authenticateGovernanceSession(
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
        setMfaStep('MFA');
        setMfaChallengeId(authRes.challengeId || null);
        setMfaDevPreview(authRes.devOtpPreview || null);
        setMfaCode('');
        return;
      }

      if (!authRes.success) {
        const mappedErr =
          authRes.errorCode === 'HTTP_429' ||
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
      setAdminPasscode('');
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
        action: 'تسجيل دخول موثق (PIN + MFA) إلى غرفة عمليات التحكم في النظام',
        details: 'تم الدخول إلى غرفة العمليات بعد اجتياز التحقق الثنائي (PIN + OTP/TOTP) وإصدار جلسة موقعة من الخادم.',
        category: 'SECURITY',
      };
      setAuditLogs((prev) => [log, ...prev]);
      apiAdapter.syncAuditLog(log).catch((err) => {
        console.error("Error in Noor Al-Amani Module:", err);
      });
    } finally {
      setIsAuthenticating(false);
    }
  }, [adminEmail, adminPasscode, mfaChallengeId, mfaCode, mfaStep, setAuditLogs, t]);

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

  // Encryption Toggle
  const handleToggleEncryption = useCallback(() => {
    setIsEncryptionActive((prev) => {
      const nextState = !prev;
      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'مدير العمليات السيادية',
        role: 'ADMIN',
        action: `تعديل بروتوكول تشفير الاتصالات إلى [${nextState ? 'مشفّر سيادياً TLS 1.3 / Quantum Shield' : 'تشفير قياسي'}]`,
        details: `تم تغيير حالة تشفير الربط والشبكة عبر غرفة التحكم والسيطرة المباشرة.`,
        category: 'SECURITY',
      };
      setAuditLogs((logs) => [log, ...logs]);
      return nextState;
    });
  }, [setAuditLogs]);

  // Sweeper Execution
  const handleRunSweeper = useCallback(async () => {
    setSweeperRunning(true);
    try {
      const report = await apiAdapter.triggerCronSweeper();
      setLastSweeperReport(report);

      const dormantSummary = runDormantChannelSweeper(publishers);
      
      // Sovereign Archive Sync & Graduation (Protocol 20 & Raeda Self-Sufficiency)
      let activePublishersList = dormantSummary.updatedPublishers;
      let archiveMigratedCount = 0;
      try {
        const savedArchive = localStorage.getItem('noor_raeda_archive');
        const currentArchive = savedArchive ? JSON.parse(savedArchive) : [];
        const archiveResult = runArchiveSyncJob(activePublishersList, currentArchive);
        if (archiveResult.report.migratedCount > 0) {
          archiveMigratedCount = archiveResult.report.migratedCount;
          localStorage.setItem('noor_raeda_archive', JSON.stringify(archiveResult.newArchive));
          setRaedaArchive?.(archiveResult.newArchive);
          eventBus.publish('RAEDA_ARCHIVE_UPDATED', { archive: archiveResult.newArchive });
          activePublishersList = archiveResult.updatedPublishers;
        }
      } catch (archiveErr) {
        console.error("Error in Noor Al-Amani Archive Sync Module:", archiveErr);
      }

      setPublishers(activePublishersList);

      const log: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actor: 'المكنسة البرمجية ومزامنة الأرشيف (Sovereign Sweeper & Archive Sync)',
        role: 'ADMIN',
        action: 'تطهير السجلات العالقة وترحيل المكتفين إلى أرشيف رائدة',
        details: `حذف ${report.purgedCacheEntries} سجلاً عالقاً. فحص القنوات: تخفيض ${dormantSummary.demotedCount} خاملة، وتنشيط ${dormantSummary.reactivatedCount}. ترحيل ${archiveMigratedCount} إلى أرشيف رائدة.`,
        category: 'TECHNICAL',
      };

      const newAuditLogs = [log, ...dormantSummary.auditLogs];
      setAuditLogs((prev) => [...newAuditLogs, ...prev]);
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    } finally {
      setSweeperRunning(false);
    }
  }, [publishers, setAuditLogs, setPublishers, setRaedaArchive]);

  // Reactivate Publisher
  const handleReactivatePublisher = useCallback((publisherId: string) => {
    setPublishers((prev) =>
      prev.map((p) => {
        if (p.id === publisherId) {
          return {
            ...p,
            status: 'VERIFIED',
            dormantReason: undefined,
            lastPublishDate: new Date().toISOString(),
          };
        }
        return p;
      })
    );

    const pub = publishers.find((p) => p.id === publisherId);
    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'مدير النظام (Admin)',
      role: 'ADMIN',
      action: `إعادة تنشيط يدوية للقناة الخاملة (${pub?.name || publisherId})`,
      details: `تم إلغاء تصنيف الخمول يدوياً وتجديد تاريخ النشاط.`,
      category: 'SECURITY',
      targetId: publisherId,
      targetType: 'PUBLISHER',
    };
    setAuditLogs((prev) => [log, ...prev]);
  }, [publishers, setAuditLogs, setPublishers]);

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
    weightSyncTimerRef.current = setTimeout(() => {
      void apiAdapter.updateFairEngineWeights(
        nextWeights,
        previousWeights,
        `تعديل وزن ${key} إلى ${value} من غرفة العمليات`
      );
    }, 450);
  }, [weights, setAuditLogs, setWeights]);

  const handleResetWeights = useCallback(() => {
    const previousWeights = { ...weights };
    setWeights(defaultFairEngineWeights);
    sectorInterconnector.notifyFairWeightsCalibrated(defaultFairEngineWeights);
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
    void apiAdapter.updateFairEngineWeights(
      defaultFairEngineWeights,
      previousWeights,
      'استعادة الأوزان القياسية لمحرك العدالة من غرفة العمليات'
    );
  }, [weights, setAuditLogs, setWeights]);

  // Verification Queue Decision Handlers
  const handleApproveVerification = useCallback(
    (item: VerificationQueueItem, customNote?: string, rubricScores?: RubricScores) => {
      const isIncomplete =
        item.dataCompletenessScore < 70 || !item.phoneVerified || !item.emailVerified || !item.channelUrlValid;

      const totalRubric = rubricScores
        ? rubricScores.identityAuthenticity +
          rubricScores.fieldPresenceProof +
          rubricScores.channelIntegrity +
          rubricScores.humanitarianAlignment
        : undefined;

      const updatedQueue = verificationQueue.map((v) => {
        if (v.id === item.id) {
          return {
            ...v,
            reviewStatus: 'APPROVED' as const,
            reviewerNotes:
              customNote ||
              (isIncomplete
                ? 'اعتماد استثنائي تجاوز نسبة اكتمال البيانات'
                : 'تم التدقيق والاعتماد القياسي'),
            rubricScores: rubricScores || v.rubricScores,
            totalRubricScore: totalRubric !== undefined ? totalRubric : v.totalRubricScore,
          };
        }
        return v;
      });
      setVerificationQueue(updatedQueue);
      try {
        apiAdapter.syncVerificationQueue(updatedQueue);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }

      setPublishers((prev) =>
        prev.map((p) => {
          if (p.id === item.publisherId) {
            let verificationLevel: VerificationTier = 'GOLD';
            if (totalRubric !== undefined) {
              if (totalRubric >= 90) verificationLevel = 'PLATINUM';
              else if (totalRubric >= 70) verificationLevel = 'GOLD';
              else verificationLevel = 'BASIC';
            }

            const transition = transitionPublisherState(p, 'VERIFIED', {
              actorRole: 'REVIEWER',
              reason: 'اعتماد رسمي صادر من لجنة التحقق والحوكمة',
            });

            const baseUpdated = transition.isLegal && transition.updatedPublisher ? transition.updatedPublisher : p;

            return {
              ...baseUpdated,
              status: 'VERIFIED',
              verificationLevel,
              lifecycleStage: 'ACTIVE_SUPPORT',
              trustScore: totalRubric !== undefined ? totalRubric : p.trustScore || 85,
              rubricScores: rubricScores || p.rubricScores,
            };
          }
          return p;
        })
      );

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
        role: 'REVIEWER',
        action: logAction,
        details: logDetails,
        category: isIncomplete ? 'SECURITY' : 'PROCEDURAL',
        targetId: item.publisherId || item.id,
        targetType: 'VERIFICATION_QUEUE',
      };

      setAuditLogs((prev) => [log, ...prev]);
      eventBus.publish('VERIFICATION_DECISION_MADE', { decision: 'APPROVED', publisherId: item.publisherId, publisherName: item.publisherName, note: customNote });
      try {
        apiAdapter.syncAuditLog(log);
      } catch (err) {
        console.error('Error in Noor Al-Amani Module:', err);
      }
    },
    [verificationQueue, setVerificationQueue, setPublishers, setAuditLogs]
  );

  const handleRejectVerification = useCallback((item: VerificationQueueItem, reason: string) => {
    const updatedQueue = verificationQueue.map((v) => {
      if (v.id === item.id) {
        return {
          ...v,
          reviewStatus: 'REJECTED' as const,
          reviewerNotes: reason || 'رفض الطلب لعدم استيفاء الشروط السيادية',
        };
      }
      return v;
    });
    setVerificationQueue(updatedQueue);
    try {
      apiAdapter.syncVerificationQueue(updatedQueue);
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }

    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'لجنة التحقق والحوكمة (Reviewer Committee)',
      role: 'REVIEWER',
      action: '🚨 رفض طلب توثيق ناشر وتوثيق سبب الاستبعاد',
      details: `تم رفض طلب التوثيق للناشر (${item.publisherName}). سبب الرفض الحوكمي: ${reason || 'عدم كفاية الأدلة المرفقة'}.`,
      category: 'PROCEDURAL',
      targetId: item.publisherId || item.id,
      targetType: 'VERIFICATION_QUEUE',
    };

    setAuditLogs((prev) => [log, ...prev]);
    eventBus.publish('VERIFICATION_DECISION_MADE', { decision: 'REJECTED', publisherId: item.publisherId, publisherName: item.publisherName, note: reason });
    try {
      apiAdapter.syncAuditLog(log);
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }
  }, [verificationQueue, setVerificationQueue, setAuditLogs]);

  const handleRequestInfoVerification = useCallback((item: VerificationQueueItem, infoNeeded: string) => {
    const updatedQueue = verificationQueue.map((v) => {
      if (v.id === item.id) {
        return {
          ...v,
          reviewStatus: 'NEEDS_INFO' as const,
          reviewerNotes: infoNeeded || 'طلب معلومات وإثباتات إضافية',
        };
      }
      return v;
    });
    setVerificationQueue(updatedQueue);
    try {
      apiAdapter.syncVerificationQueue(updatedQueue);
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }

    const log: AuditLog = {
      id: `aud-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: 'لجنة التحقق والحوكمة (Reviewer Committee)',
      role: 'REVIEWER',
      action: 'طلب استكمال بيانات وتحفظ حوكمي مؤقت',
      details: `تم تعليق طلب التوثيق للناشر (${item.publisherName}) بانتظار توفير المعلومات التالية: ${infoNeeded || 'تحديث البيانات'}.`,
      category: 'PROCEDURAL',
      targetId: item.publisherId || item.id,
      targetType: 'VERIFICATION_QUEUE',
    };

    setAuditLogs((prev) => [log, ...prev]);
    eventBus.publish('VERIFICATION_DECISION_MADE', { decision: 'NEEDS_INFO', publisherId: item.publisherId, publisherName: item.publisherName, note: infoNeeded });
    try {
      apiAdapter.syncAuditLog(log);
    } catch (err) {
      console.error("Error in Noor Al-Amani Module:", err);
    }
  }, [verificationQueue, setVerificationQueue, setAuditLogs]);

  // Report Resolution
  const handleResolveReport = useCallback((reportId: string) => {
    const timestamp = new Date().toISOString();
    setReports((prev) =>
      prev.map((r) => {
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
      })
    );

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
    void apiAdapter.resolveReport(reportId);
  }, [setReports, setAuditLogs]);

  return {
    isLoggedIn,
    adminEmail,
    setAdminEmail,
    adminPasscode,
    setAdminPasscode,
    mfaStep,
    mfaCode,
    setMfaCode,
    mfaDevPreview,
    resetMfaStep,
    authError,
    isAuthenticating,
    isEncryptionActive,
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
    activeVerificationItem,
    setActiveVerificationItem,
    verificationModalType,
    setVerificationModalType,
    verificationNoteInput,
    setVerificationNoteInput,
    sweeperRunning,
    lastSweeperReport,
    getLogCategory,
    handleAdminLogin,
    handleAdminLogout,
    handleToggleEncryption,
    handleRunSweeper,
    handleReactivatePublisher,
    handleWeightChange,
    handleResetWeights,
    handleApproveVerification,
    handleRejectVerification,
    handleRequestInfoVerification,
    handleResolveReport,
  };
}
