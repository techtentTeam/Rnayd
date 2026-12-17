import type {
  Language,
  NotificationActionLabelKey,
  NotificationTemplateKey,
} from '../../../../types';
import type { ScopedNotification } from '../../../notificationRoleUtils';
import { NOTIF_EVENTS_CORE, type NotificationEventCopySchema } from './notifEventsCore';
import { NOTIF_EVENTS_EUROPE } from './notifEventsEurope';
import { NOTIF_EVENTS_INTL } from './notifEventsIntl';

export const NOTIF_EVENT_LOCALES: Record<Language, NotificationEventCopySchema> = {
  ...NOTIF_EVENTS_CORE,
  ...NOTIF_EVENTS_EUROPE,
  ...NOTIF_EVENTS_INTL,
};

function interpolateCopy(template: string, params: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => params[key] ?? '');
}

export function getNotificationEventLocale(lang: Language): NotificationEventCopySchema {
  return NOTIF_EVENT_LOCALES[lang] || NOTIF_EVENT_LOCALES.en;
}

export function formatNotificationEventTemplate(
  lang: Language,
  templateKey: NotificationTemplateKey,
  params: Record<string, string> = {}
): { title: string; body: string } {
  const dict = getNotificationEventLocale(lang);
  const raw = dict.events[templateKey] || NOTIF_EVENT_LOCALES.en.events[templateKey];
  const mergedParams: Record<string, string> = {
    name: params.name || dict.defaultChannelName,
    reason: params.reason || dict.defaultReason,
    note: params.note || dict.defaultGovernanceNote,
    reportId: params.reportId || 'N/A',
    ...params,
  };
  return {
    title: interpolateCopy(raw.title, mergedParams),
    body: interpolateCopy(raw.body, mergedParams),
  };
}

export function resolveNotificationActionByKey(
  actionLabelKey: NotificationActionLabelKey,
  lang: Language
): string {
  const dict = getNotificationEventLocale(lang);
  return dict.actionLabels[actionLabelKey] || NOTIF_EVENT_LOCALES.en.actionLabels[actionLabelKey];
}

export function resolveLocalizedNotificationDisplay(
  msg: ScopedNotification,
  lang: Language,
  defaultActionLabel: string
): { title: string; body: string; actionLabel: string } {
  const templated = msg.templateKey
    ? formatNotificationEventTemplate(lang, msg.templateKey, msg.templateParams || {})
    : null;

  let actionLabel = defaultActionLabel;
  if (msg.actionLabelKey) {
    actionLabel = resolveNotificationActionByKey(msg.actionLabelKey, lang);
  } else if (lang === 'ar') {
    actionLabel = msg.actionLabelAr || defaultActionLabel;
  } else if (lang === 'en') {
    actionLabel = msg.actionLabelEn || defaultActionLabel;
  }

  return {
    title: templated?.title || msg.title,
    body: templated?.body || msg.body,
    actionLabel,
  };
}
