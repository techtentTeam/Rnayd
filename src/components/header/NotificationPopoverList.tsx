import React from 'react';
import {
  AlertTriangle,
  BellOff,
  ChevronLeft,
  ChevronRight,
  Info,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Language } from '../../types';
import { ScopedNotification } from '../../lib/notificationRoleUtils';
import { resolveLocalizedNotificationDisplay } from '../../lib/i18n/bundles/bundle3a/notifEventsResolver';

export interface NotificationPopoverListProps {
  notifications: ScopedNotification[];
  lang: Language;
  isRtl: boolean;
  emptyTitle: string;
  emptySubtitle: string;
  defaultActionLabel: string;
  scopePublicTag?: string;
  scopePrivateTag?: string;
  scopeVisitorTag?: string;
  canNavigateAction?: (msg: ScopedNotification) => boolean;
  onMarkAsRead: (id: string) => void;
  onActionClick: (e: React.MouseEvent, msg: ScopedNotification) => void;
  formatTime: (iso: string) => string;
}

const renderTypeBadge = (type?: string) => {
  switch (type) {
    case 'SUCCESS':
      return <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
    case 'WARNING':
      return <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />;
    case 'SYSTEM':
      return <Sparkles className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />;
    default:
      return <Info className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />;
  }
};

/**
 * Pure Dumb UI List Subcomponent for Dedicated Notification Center
 * Extracted from NotificationBell.tsx under Boundary Catalog Law (<= 200 lines) & Protocol 18.
 */
export const NotificationPopoverList: React.FC<NotificationPopoverListProps> = React.memo(({
  notifications,
  lang,
  isRtl,
  emptyTitle,
  emptySubtitle,
  defaultActionLabel,
  scopePublicTag = 'Public',
  scopePrivateTag = 'Scoped',
  scopeVisitorTag = 'Admin Notice',
  canNavigateAction,
  onMarkAsRead,
  onActionClick,
  formatTime,
}) => {
  return (
    <div className="max-h-[300px] overflow-y-auto divide-y divide-stone-200 dark:divide-slate-800/50">
      {notifications.length === 0 ? (
        <div className="p-8 text-center text-slate-500 space-y-2">
          <BellOff className="w-8 h-8 mx-auto text-stone-400 dark:text-slate-600 opacity-70" />
          <p className="text-xs font-medium text-slate-700 dark:text-slate-400">{emptyTitle}</p>
          <p className="text-[10px] text-slate-500 dark:text-slate-600">{emptySubtitle}</p>
        </div>
      ) : (
        notifications.map((msg) => {
          const localized = resolveLocalizedNotificationDisplay(msg, lang, defaultActionLabel);
          return (
            <div
              key={msg.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!msg.isRead) onMarkAsRead(msg.id);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !msg.isRead) onMarkAsRead(msg.id);
              }}
              className={`p-3 transition cursor-pointer flex items-start gap-2.5 ${
                msg.isRead
                  ? 'bg-[#FAF8F4]/80 hover:bg-stone-100/80 dark:bg-slate-950/60 dark:hover:bg-slate-900/40 opacity-80'
                  : `bg-emerald-50/70 hover:bg-emerald-50 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 ${
                      isRtl ? 'border-r-2' : 'border-l-2'
                    } border-emerald-600 dark:border-emerald-400`
              }`}
            >
              <div className="mt-0.5">{renderTypeBadge(msg.type)}</div>

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h4 className={`text-xs font-bold truncate ${msg.isRead ? 'text-slate-600 dark:text-slate-300' : 'text-slate-900 dark:text-white'}`}>
                      {localized.title}
                    </h4>
                  </div>
                  <span className="text-[9px] text-slate-500 font-mono shrink-0">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                  {localized.body}
                </p>

                <div className="pt-1 flex items-center justify-between gap-2">
                  <span
                    className={`text-[9px] px-1.5 py-0.5 rounded font-mono border ${
                      msg.targetRole === 'VISITOR'
                        ? 'border-sky-300 text-sky-800 bg-sky-50 dark:border-sky-500/30 dark:text-sky-300 dark:bg-sky-950/40'
                        : msg.targetRole === 'ALL'
                        ? 'border-stone-300 text-slate-600 bg-stone-100 dark:border-slate-700 dark:text-slate-400 dark:bg-slate-900/70'
                        : 'border-emerald-200 text-emerald-700 bg-emerald-50 dark:border-emerald-500/25 dark:text-emerald-400 dark:bg-emerald-950/40'
                    }`}
                  >
                    {msg.targetRole === 'VISITOR'
                      ? scopeVisitorTag
                      : msg.targetRole === 'ALL'
                      ? scopePublicTag
                      : scopePrivateTag}
                  </span>

                  {msg.actionTab && (canNavigateAction ? canNavigateAction(msg) : true) && (
                    <button
                      type="button"
                      onClick={(e) => onActionClick(e, msg)}
                      className="px-2 py-0.5 rounded-md bg-white hover:bg-emerald-50 dark:bg-slate-900 dark:hover:bg-emerald-950/60 border border-stone-300 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-500/40 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 transition flex items-center gap-1 cursor-pointer"
                    >
                      <span>{localized.actionLabel}</span>
                      {isRtl ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
});

NotificationPopoverList.displayName = 'NotificationPopoverList';
