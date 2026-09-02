/**
 * Noor Al-Amani Architecture Decision Record - Software Boundary Catalog
 * كتالوج ترسيم وتعيين الحدود البرمجية الشامل للمشروع (NA-SOFTWARE-BOUNDARIES-002 v2.0)
 * [CMD-2026-CATALOG-MASTER-REORGANIZATION-001]
 * 
 * يحدد هذا الكتالوج حدود المسؤوليات والاعتماديات بين الطبقات الأربع مع الفصل الصارم بين مساري:
 * - Frontend (واجهات العرض، المكونات العرضية، الخطافات المخصصة، إدارة التفاعل)
 * - Backend (نقاط النهاية، منطق الخادم، محركات المعالجة، قواعد الأمان، إدارة الحالة والتخزين)
 */

import * as SupporterSector from './supporter';
import * as PlatformSector from './platform';
import * as JasmineSector from './jasmine';
import * as DalalSector from './dalal';
import * as PublisherSector from './publisher';
import * as AnalyticsSector from './analytics';
import * as AIAssistantSector from './ai-assistant';

import {
  SYSTEM_DOMAINS_CATALOG,
  SystemDomainTrackBoundary,
} from './system-domains';

import {
  DATABASE_DOMAIN_CATALOG,
  DatabaseBoundaryDefinition,
} from './database-domain';

import {
  TECHNICAL_FILES_DOMAIN_CATALOG,
  TechnicalFilesBoundaryDefinition,
} from './technical-files-domain';

import {
  SUPPORTING_TOOLS_DOMAIN_CATALOG,
  SupportingToolsBoundaryDefinition,
} from './supporting-tools-domain';

// --- Domain Type Exports ---
export type {
  SystemDomainTrackBoundary,
  DatabaseBoundaryDefinition,
  TechnicalFilesBoundaryDefinition,
  SupportingToolsBoundaryDefinition,
};

// --- Domain Catalog Exports ---
export {
  SYSTEM_DOMAINS_CATALOG,
  DATABASE_DOMAIN_CATALOG,
  TECHNICAL_FILES_DOMAIN_CATALOG,
  SUPPORTING_TOOLS_DOMAIN_CATALOG,
};

/**
 * الكتالوج الشامل المجمع لجميع الحدود البرمجية (Master Software Boundary Catalog)
 */
export const SOFTWARE_BOUNDARY_CATALOG = {
  systemDomains: SYSTEM_DOMAINS_CATALOG,
  databaseDomain: DATABASE_DOMAIN_CATALOG,
  technicalFilesDomain: TECHNICAL_FILES_DOMAIN_CATALOG,
  supportingToolsDomain: SUPPORTING_TOOLS_DOMAIN_CATALOG,
} as const;

/**
 * Backward compatibility definitions for legacy consumers
 */
export interface SectorBoundaryDefinition {
  id: string;
  nameArabic: string;
  nameEnglish: string;
  mandate: string;
  frontendModules: string[];
  backendModules: string[];
}

export const SECTOR_BOUNDARIES_CATALOG: Record<string, SectorBoundaryDefinition> = Object.entries(
  SYSTEM_DOMAINS_CATALOG
).reduce((acc, [key, domain]) => {
  acc[key] = {
    id: domain.id,
    nameArabic: domain.nameArabic,
    nameEnglish: domain.nameEnglish,
    mandate: domain.mandate,
    frontendModules: [
      ...domain.frontendTrack.viewsAndContainers,
      ...domain.frontendTrack.dumbComponents,
    ],
    backendModules: [
      ...domain.backendTrack.endpoints,
      ...domain.backendTrack.servicesAndEngines,
    ],
  };
  return acc;
}, {} as Record<string, SectorBoundaryDefinition>);

export { apiAdapter } from '../services/apiAdapter';
export { eventBus } from '../services/eventBus';

export {
  SupporterSector,
  PlatformSector,
  JasmineSector,
  DalalSector,
  PublisherSector,
  AnalyticsSector,
  AIAssistantSector,
};

