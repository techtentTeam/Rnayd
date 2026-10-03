/**
 * Noor Al-Amani Platform - Core Seed Data Facade (SSOT Re-export)
 * [CMD-2026-0828-HCDS-SOVEREIGN-LAW-001]
 * [CMD-2026-1002-SOVP-INITIAL-DATA-DECOMPOSITION-175]
 * 
 * Boundary Catalog Law & Single Responsibility Principle (SRP):
 * Decomposed from 1264 lines into clean, specialized modular seed modules.
 * Pure transparent re-export facade with ZERO breaking changes across the entire app.
 */

// 1. Rescued Livelihoods Stories (أنقذت رزقي)
export * from './seed/rescuedStoriesData';

// 2. Verified Publishers & Field Channels Directory
export * from './seed/publishersData';

// 3. Specialized Sectors (Jasmine, Dalal, Raeda)
export * from './seed/sectorsData';

// 4. Governance, Verification Queue, Reports, & Audit Logs
export * from './seed/governanceData';

// 5. Sovereign Command Registry
export * from './seed/registryData';
