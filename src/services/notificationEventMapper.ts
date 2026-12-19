import type {
  Language,
  NotificationTemplateKey,
  UserRole,
} from '../types';
import type { SectorEvent } from './eventBus';
import type { ScopedNotification } from '../lib/notificationRoleUtils';
import {
  readSupporterNotifyMinStorage,
  resolveActiveSettingsScope,
} from '../lib/appSettingsConfig';
import {
  formatNotificationEventTemplate,
  getNotificationEventLocale,
  resolveNotificationActionByKey,
} from '../lib/i18n/bundles/bundle3a/notifEventsResolver';

export type NewScopedNotification = Omit<ScopedNotification, 'id' | 'timestamp' | 'isRead'>;

export interface MappedNotificationEvent {
  notification: NewScopedNotification;
  pushAlert?: {
    title: string;
    body: string;
    tag: string;
  };
}

export function buildPublisherVisitedNotice(
  event: SectorEvent,
  lang: Language,
  activeRole: UserRole,
  recipientId?: string,
  isGuestMode: boolean = false,
  settingsScope?: string
): NewScopedNotification | null {
  const resolvedScope = settingsScope || resolveActiveSettingsScope(activeRole).scope;
  if (isGuestMode || !readSupporterNotifyMinStorage(resolvedScope)) return null;
  if (activeRole !== 'CONTENT_SUPPORTER' && activeRole !== 'SUPPORTER' && activeRole !== 'CELEBRITY') {
    return null;
  }
  const copy = getNotificationEventLocale(lang);
  const data = (event.payload || {}) as {
    publisherName?: string;
    channelName?: string;
    publisher?: { name?: string };
  };
  const name = data.channelName || data.publisherName || data.publisher?.name || copy.defaultChannelName;
  const params = { name };
  const text = formatNotificationEventTemplate(lang, 'PUBLISHER_VISITED', params);
  const isContentSupporter = activeRole === 'CONTENT_SUPPORTER';
  return {
    ...text,
    templateKey: 'PUBLISHER_VISITED',
    templateParams: params,
    type: 'SUCCESS',
    targetRole: isContentSupporter ? 'CONTENT_SUPPORTER' : 'SUPPORTER',
    actionTab: isContentSupporter ? 'contentSupporter' : 'supporter',
    recipientId,
    actionLabelKey: 'mySupportLog',
    actionLabelAr: resolveNotificationActionByKey('mySupportLog', 'ar'),
    actionLabelEn: resolveNotificationActionByKey('mySupportLog', 'en'),
  };
}

export function buildFairWeightsUpdatedNotice(lang: Language): NewScopedNotification {
  const text = formatNotificationEventTemplate(lang, 'FAIR_WEIGHTS_UPDATED');
  return {
    ...text,
    templateKey: 'FAIR_WEIGHTS_UPDATED',
    type: 'SYSTEM',
    targetRole: 'PUBLISHER',
    actionTab: 'publisher',
    actionLabelKey: 'publisherPortal',
    actionLabelAr: resolveNotificationActionByKey('publisherPortal', 'ar'),
    actionLabelEn: resolveNotificationActionByKey('publisherPortal', 'en'),
  };
}

export function buildReportSubmittedNotice(
  event: SectorEvent,
  lang: Language
): NewScopedNotification {
  const copy = getNotificationEventLocale(lang);
  const data = (event.payload || {}) as { reason?: string };
  const params = { reason: data.reason || copy.defaultReason };
  const text = formatNotificationEventTemplate(lang, 'REPORT_SUBMITTED', params);
  return {
    ...text,
    templateKey: 'REPORT_SUBMITTED',
    templateParams: params,
    type: 'WARNING',
    targetRole: 'ADMIN',
    actionTab: 'admin',
    actionContext: { targetAdminTab: 'REPORTS' },
    actionLabelKey: 'auditLog',
    actionLabelAr: resolveNotificationActionByKey('auditLog', 'ar'),
    actionLabelEn: resolveNotificationActionByKey('auditLog', 'en'),
  };
}

export function buildVerificationAddedNotice(
  event: SectorEvent,
  lang: Language
): MappedNotificationEvent {
  const copy = getNotificationEventLocale(lang);
  const data = (event.payload || {}) as { publisherName?: string; channelName?: string };
  const channelName = data.publisherName || data.channelName || copy.defaultChannelName;
  const params = { name: channelName };
  const text = formatNotificationEventTemplate(lang, 'VERIFICATION_REQUEST_ADDED', params);
  return {
    notification: {
      ...text,
      templateKey: 'VERIFICATION_REQUEST_ADDED',
      templateParams: params,
      type: 'INFO',
      targetRole: 'ADMIN',
      actionTab: 'admin',
      actionContext: { targetAdminTab: 'VERIFICATION' },
      actionLabelKey: 'verificationQueue',
      actionLabelAr: resolveNotificationActionByKey('verificationQueue', 'ar'),
      actionLabelEn: resolveNotificationActionByKey('verificationQueue', 'en'),
    },
    pushAlert: {
      title: copy.verificationPushTitle,
      body: copy.verificationPushBody.replace('{name}', channelName),
      tag: 'verification-queue-alert',
    },
  };
}

export function buildVerificationDecisionNotice(
  event: SectorEvent,
  lang: Language
): NewScopedNotification {
  const copy = getNotificationEventLocale(lang);
  const d = (event.payload || {}) as { decision?: string; publisherName?: string; note?: string };
  const keyMap: Record<string, NotificationTemplateKey> = {
    APPROVED: 'VERIFICATION_DECISION_APPROVED',
    REJECTED: 'VERIFICATION_DECISION_REJECTED',
    NEEDS_INFO: 'VERIFICATION_DECISION_NEEDS_INFO',
  };
  const templateKey = keyMap[d.decision || ''] || 'VERIFICATION_DECISION_DEFAULT';
  const params = {
    name: d.publisherName || copy.defaultFieldChannel,
    note: d.note || copy.defaultGovernanceNote,
  };
  const text = formatNotificationEventTemplate(lang, templateKey, params);
  return {
    ...text,
    templateKey,
    templateParams: params,
    type: d.decision === 'APPROVED' ? 'SUCCESS' : d.decision === 'REJECTED' ? 'WARNING' : 'INFO',
    targetRole: 'PUBLISHER',
    actionTab: 'publisher',
    actionLabelKey: 'publisherPortal',
    actionLabelAr: resolveNotificationActionByKey('publisherPortal', 'ar'),
    actionLabelEn: resolveNotificationActionByKey('publisherPortal', 'en'),
  };
}

export function buildReportResolvedNotice(
  event: SectorEvent,
  lang: Language
): NewScopedNotification {
  const d = (event.payload || {}) as { reportId?: string };
  const params = { reportId: d.reportId || 'N/A' };
  const text = formatNotificationEventTemplate(lang, 'REPORT_RESOLVED', params);
  return {
    ...text,
    templateKey: 'REPORT_RESOLVED',
    templateParams: params,
    type: 'SUCCESS',
    targetRole: 'AUDITOR',
    actionTab: 'analytics',
    actionLabelKey: 'integrityAnalytics',
    actionLabelAr: resolveNotificationActionByKey('integrityAnalytics', 'ar'),
    actionLabelEn: resolveNotificationActionByKey('integrityAnalytics', 'en'),
  };
}
