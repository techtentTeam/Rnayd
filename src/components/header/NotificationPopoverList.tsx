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
import { ScopedNotification } from '../../lib/notificationRoleUtils';

export interface NotificationPopoverListProps {
  notifications: ScopedNotification[];
  isAr: boolean;
  isRtl: boolean;
  emptyTitle: string;
  emptySubtitle: string;
  defaultActionLabel: string;
  scopePublicTag?: string;
  scopePrivateTag?: string;
  canNavigateAction?: (msg: ScopedNotification) => boolean;
  onMarkAsRead: (id: string) => void;
  onActionClick: (e: React.MouseEvent, msg: ScopedNotification) => void;
  formatTime: (iso: string) => string;
}

const renderTypeBadge = (type?: string) => {
  switch (type) {
    case 'SUCCESS':
      return <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />;
    case 'WARNING':
      return <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />;
    case 'SYSTEM':
      return <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />;
    default:
      return <Info className="w-4 h-4 text-teal-400 shrink-0" />;
  }
};

/**
 * Pure Dumb UI List Subcomponent for Dedicated Notification Center
 * Extracted from NotificationBell.tsx under Boundary Catalog Law (<= 200 lines) & Protocol 18.
 */
export const NotificationPopoverList: React.FC<NotificationPopoverListProps> = React.memo(({
  notifications,
  isAr,
  isRtl,
  emptyTitle,
  emptySubtitle,
  defaultActionLabel,
  scopePublicTag = 'Public',
  scopePrivateTag = 'Scoped',
  canNavigateAction,
  onMarkAsRead,
  onActionClick,
  formatTime,
}) => {
  return (
    <div className="max-h-[300px] overflow-y-auto divide-y divide-slate-800/50">
      {notifications.length === 0 ? (
        <div className="p-8 text-center text-slate-500 space-y-2">
          <BellOff className="w-8 h-8 mx-auto text-slate-600 opacity-60" />
          <p className="text-xs font-medium">{emptyTitle}</p>
          <p className="text-[10px] text-slate-600">{emptySubtitle}</p>
        </div>
      ) : (
        notifications.map((msg) => (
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
                ? 'bg-slate-950/60 hover:bg-slate-900/40 opacity-75'
                : `bg-emerald-950/20 hover:bg-emerald-950/40 ${
                    isRtl ? 'border-r-2' : 'border-l-2'
                  } border-emerald-400`
            }`}
          >
            <div className="mt-0.5">{renderTypeBadge(msg.type)}</div>

            <div className="flex-1 min-w-0 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h4 className={`text-xs font-bold truncate ${msg.isRead ? 'text-slate-300' : 'text-white'}`}>
                    {msg.title}
                  </h4>
                </div>
                <span className="text-[9px] text-slate-500 font-mono shrink-0">
                  {formatTime(msg.timestamp)}
                </span>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-2">
                {msg.body}
              </p>

              <div className="pt-1 flex items-center justify-between gap-2">
                <span
                  className={`text-[9px] px-1.5 py-0.5 rounded font-mono border ${
                    msg.targetRole === 'ALL'
                      ? 'border-slate-700 text-slate-400 bg-slate-900/70'
                      : 'border-emerald-500/25 text-emerald-400 bg-emerald-950/40'
                  }`}
                >
                  {msg.targetRole === 'ALL' ? scopePublicTag : scopePrivateTag}
                </span>

                {msg.actionTab && (canNavigateAction ? canNavigateAction(msg) : true) && (
                  <button
                    type="button"
                    onClick={(e) => onActionClick(e, msg)}
                    className="px-2 py-0.5 rounded-md bg-slate-900 hover:bg-emerald-950/60 border border-slate-800 hover:border-emerald-500/40 text-[10px] font-bold text-emerald-300 transition flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {isAr ? (msg.actionLabelAr || defaultActionLabel) : (msg.actionLabelEn || defaultActionLabel)}
                    </span>
                    {isRtl ? <ChevronLeft className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
});

NotificationPopoverList.displayName = 'NotificationPopoverList';
