import { useMemo } from 'react';
import { AuditLog, AuditActionCategory } from '../types';

interface UseAuditLogFiltersParams {
  auditLogs: AuditLog[];
  auditSearchQuery: string;
  selectedAuditCategory: 'ALL' | AuditActionCategory | 'SENSITIVE';
  auditTimeRange: 'ALL' | 'TODAY' | 'WEEK' | 'MONTH';
  getLogCategory: (log: AuditLog) => AuditActionCategory;
}

export function useAuditLogFilters({
  auditLogs,
  auditSearchQuery,
  selectedAuditCategory,
  auditTimeRange,
  getLogCategory,
}: UseAuditLogFiltersParams) {
  const isSecurityLog = (log: AuditLog): boolean => {
    const cat = getLogCategory(log);
    if (cat === 'SECURITY') return true;
    const text = (log.action + ' ' + log.details).toLowerCase();
    return (
      text.includes('أمني') ||
      text.includes('تشفير') ||
      text.includes('مفتاح') ||
      text.includes('اختراق') ||
      text.includes('مشبوه') ||
      text.includes('حظر') ||
      text.includes('جدار')
    );
  };

  const isSensitiveProcedural = (log: AuditLog): boolean => {
    if (isSecurityLog(log)) return false;
    const text = (log.action + ' ' + log.details).toLowerCase();
    return (
      text.includes('حساس') ||
      text.includes('تعديل أوزان') ||
      text.includes('تعديل الوزن') ||
      text.includes('تجميد') ||
      text.includes('إلغاء اعتماد') ||
      text.includes('صلاحيات') ||
      text.includes('مخاطر') ||
      text.includes('استثناء') ||
      text.includes('طوارئ') ||
      text.includes('ترقية درجة') ||
      text.includes('انتقال')
    );
  };

  const categoryCounts = useMemo(() => {
    return {
      ALL: auditLogs.length,
      SECURITY: auditLogs.filter((l) => getLogCategory(l) === 'SECURITY').length,
      PROCEDURAL: auditLogs.filter((l) => getLogCategory(l) === 'PROCEDURAL').length,
      TECHNICAL: auditLogs.filter((l) => getLogCategory(l) === 'TECHNICAL').length,
      SENSITIVE: auditLogs.filter((l) => isSecurityLog(l) || isSensitiveProcedural(l)).length,
    };
  }, [auditLogs, getLogCategory]);

  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const cat = getLogCategory(log);
      const isSec = isSecurityLog(log);
      const isSens = isSensitiveProcedural(log);

      if (selectedAuditCategory === 'SENSITIVE') {
        if (!isSec && !isSens) return false;
      } else if (selectedAuditCategory !== 'ALL' && cat !== selectedAuditCategory) {
        return false;
      }

      if (auditTimeRange !== 'ALL') {
        const logTime = new Date(log.timestamp).getTime();
        const now = Date.now();
        const diffDays = (now - logTime) / (1000 * 60 * 60 * 24);
        if (auditTimeRange === 'TODAY' && diffDays > 1.5) return false;
        if (auditTimeRange === 'WEEK' && diffDays > 7.5) return false;
        if (auditTimeRange === 'MONTH' && diffDays > 30.5) return false;
      }

      if (!auditSearchQuery.trim()) return true;
      const q = auditSearchQuery.toLowerCase().trim();

      const isoDate = log.timestamp ? log.timestamp.toLowerCase() : '';
      const arabicDate = log.timestamp ? new Date(log.timestamp).toLocaleString('ar-EG').toLowerCase() : '';
      const standardDate = log.timestamp ? new Date(log.timestamp).toLocaleDateString().toLowerCase() : '';

      return (
        log.actor.toLowerCase().includes(q) ||
        log.role.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.details.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q) ||
        isoDate.includes(q) ||
        arabicDate.includes(q) ||
        standardDate.includes(q)
      );
    });
  }, [auditLogs, auditSearchQuery, selectedAuditCategory, auditTimeRange, getLogCategory]);

  return {
    isSecurityLog,
    isSensitiveProcedural,
    categoryCounts,
    filteredLogs,
  };
}
