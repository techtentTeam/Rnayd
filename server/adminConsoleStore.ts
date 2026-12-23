import fs from 'fs';
import path from 'path';
import { desc, eq } from 'drizzle-orm';
import { atomicWriteJsonSync } from './atomicFileStore.ts';
import { db, isCloudSqlConfigured } from './db/index.ts';
import {
  accountRestrictions,
  internationalRecommendations,
  savedAdminFilterPresets,
  supervisorAssignments,
  supervisorDesks,
} from './db/schema.ts';
import type {
  AccountRestrictionRecord,
  InternationalRecommendationRecord,
  RestrictionTargetRole,
  RestrictionType,
  SavedAdminFilterPreset,
  SupervisorAssignment,
  SupervisorDesk,
} from '../shared/types.ts';

export interface AdminConsoleSnapshot {
  desks: SupervisorDesk[];
  assignments: SupervisorAssignment[];
  restrictions: AccountRestrictionRecord[];
  recommendations: InternationalRecommendationRecord[];
  filterPresets: SavedAdminFilterPreset[];
}

const DEFAULT_STATE_FILE = path.resolve(process.cwd(), '.sovereign_admin_console.json');

const SEED_DESKS: SupervisorDesk[] = [
  {
    id: 'desk-arabic-mena',
    nameAr: 'مكتب النطاق العربي (الشرق الأوسط وشمال أفريقيا)',
    nameEn: 'Arabic Desk (MENA & Nile)',
    languages: ['ar'],
    continents: ['ASIA', 'AFRICA'],
    regions: ['MIDDLE_EAST_LEVANT', 'ARABIAN_PENINSULA', 'NORTH_AFRICA_NILE'],
    countries: [],
    status: 'ACTIVE',
    priority: 'HIGH',
    description: 'يجمع الدول الناطقة بالعربية في المشرق وشبه الجزيرة وحوض النيل لتوحيد الإشراف بأقل عدد من المشرفين.',
    version: 1,
    createdBy: 'SYSTEM_SEED',
    createdAt: '2026-08-28T00:00:00.000Z',
    updatedAt: '2026-08-28T00:00:00.000Z',
  },
  {
    id: 'desk-francophone-africa',
    nameAr: 'مكتب النطاق الفرنسي (غرب ووسط أفريقيا والكاريبي)',
    nameEn: 'Francophone Desk (West/Central Africa & Caribbean)',
    languages: ['fr'],
    continents: ['AFRICA', 'NORTH_AMERICA'],
    regions: ['WEST_AFRICA_SAHEL', 'CENTRAL_AFRICA', 'CARIBBEAN'],
    countries: [],
    status: 'ACTIVE',
    priority: 'HIGH',
    description: 'مكتب لغة مشتركة يغطي بؤر غرب ووسط أفريقيا والهايتي بكفاءة إشرافية عالية.',
    version: 1,
    createdBy: 'SYSTEM_SEED',
    createdAt: '2026-08-28T00:00:00.000Z',
    updatedAt: '2026-08-28T00:00:00.000Z',
  },
  {
    id: 'desk-anglophone-global',
    nameAr: 'مكتب النطاق الإنجليزي (شرق أفريقيا وآسيا)',
    nameEn: 'Anglophone Desk (East Africa & South/SE Asia)',
    languages: ['en', 'sw'],
    continents: ['AFRICA', 'ASIA'],
    regions: ['HORN_OF_AFRICA', 'EAST_SOUTHERN_AFRICA', 'SOUTH_ASIA', 'SOUTHEAST_ASIA'],
    countries: [],
    status: 'ACTIVE',
    priority: 'NORMAL',
    description: 'يشرف على القنوات الميدانية الناطقة بالإنجليزية والسواحيلية في شرق أفريقيا وجنوب آسيا.',
    version: 1,
    createdBy: 'SYSTEM_SEED',
    createdAt: '2026-08-28T00:00:00.000Z',
    updatedAt: '2026-08-28T00:00:00.000Z',
  },
  {
    id: 'desk-hispanic-americas',
    nameAr: 'مكتب النطاق الإسباني والبرتغالي (الأمريكيتان)',
    nameEn: 'Hispanic & Lusophone Desk (Americas)',
    languages: ['es', 'pt'],
    continents: ['NORTH_AMERICA', 'SOUTH_AMERICA'],
    regions: ['CENTRAL_AMERICA', 'ANDEAN_REGION', 'SOUTHERN_CONE_BRAZIL'],
    countries: [],
    status: 'ACTIVE',
    priority: 'NORMAL',
    description: 'يجمع دول أمريكا الوسطى والجنوبية ذات اللغة المشتركة داخل مكتب إشراف واحد.',
    version: 1,
    createdBy: 'SYSTEM_SEED',
    createdAt: '2026-08-28T00:00:00.000Z',
    updatedAt: '2026-08-28T00:00:00.000Z',
  },
];

function isTestEnv(): boolean {
  return process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';
}

export class AdminConsoleStore {
  private filePath: string | null;
  private desks = new Map<string, SupervisorDesk>();
  private assignments = new Map<string, SupervisorAssignment>();
  private restrictions = new Map<string, AccountRestrictionRecord>();
  private recommendations = new Map<string, InternationalRecommendationRecord>();
  private filterPresets = new Map<string, SavedAdminFilterPreset>();
  private hydratedFromSql = false;
  private onRestrictionExpired?: (expired: AccountRestrictionRecord) => void;

  setOnRestrictionExpired(callback: (expired: AccountRestrictionRecord) => void): void {
    this.onRestrictionExpired = callback;
  }

  constructor(customFilePath?: string | null) {
    this.filePath = customFilePath !== undefined ? customFilePath : isTestEnv() ? null : DEFAULT_STATE_FILE;
    this.loadFromDisk();
    if (this.desks.size === 0) {
      for (const desk of SEED_DESKS) {
        this.desks.set(desk.id, { ...desk });
      }
    }
  }

  private loadFromDisk(): void {
    if (!this.filePath || !fs.existsSync(this.filePath)) return;
    try {
      const raw = JSON.parse(fs.readFileSync(this.filePath, 'utf-8')) as Partial<AdminConsoleSnapshot>;
      if (Array.isArray(raw.desks)) {
        for (const d of raw.desks) if (d?.id) this.desks.set(d.id, d);
      }
      if (Array.isArray(raw.assignments)) {
        for (const a of raw.assignments) if (a?.id) this.assignments.set(a.id, a);
      }
      if (Array.isArray(raw.restrictions)) {
        for (const r of raw.restrictions) if (r?.id) this.restrictions.set(r.id, r);
      }
      if (Array.isArray(raw.recommendations)) {
        for (const rec of raw.recommendations) if (rec?.id) this.recommendations.set(rec.id, rec);
      }
      if (Array.isArray(raw.filterPresets)) {
        for (const fp of raw.filterPresets) if (fp?.id) this.filterPresets.set(fp.id, fp);
      }
    } catch (err) {
      console.warn('[ADMIN CONSOLE STORE] Disk load warning:', err);
    }
  }

  private persistToDisk(): void {
    if (!this.filePath) return;
    try {
      atomicWriteJsonSync(this.filePath, this.exportSnapshot(), { mode: 0o600 });
    } catch (err) {
      console.error('[ADMIN CONSOLE STORE] Disk persist failed:', err);
    }
  }

  exportSnapshot(): AdminConsoleSnapshot {
    return {
      desks: this.listDesks(),
      assignments: this.listAssignments(),
      restrictions: this.listRestrictions(),
      recommendations: this.listRecommendations(),
      filterPresets: this.listFilterPresets(),
    };
  }

  async hydrateFromCloudSql(): Promise<void> {
    if (this.hydratedFromSql || !isCloudSqlConfigured() || isTestEnv()) return;
    try {
      const [deskRows, assignRows, restRows, recRows, presetRows] = await Promise.all([
        db.select().from(supervisorDesks).orderBy(desc(supervisorDesks.updatedAt)),
        db.select().from(supervisorAssignments).orderBy(desc(supervisorAssignments.updatedAt)),
        db.select().from(accountRestrictions).orderBy(desc(accountRestrictions.createdAt)),
        db.select().from(internationalRecommendations).orderBy(desc(internationalRecommendations.updatedAt)),
        db.select().from(savedAdminFilterPresets).orderBy(desc(savedAdminFilterPresets.updatedAt)),
      ]);

      if (deskRows.length > 0) {
        this.desks.clear();
        for (const r of deskRows) {
          const item = r.payload as SupervisorDesk;
          if (item?.id) this.desks.set(item.id, item);
        }
      } else {
        for (const desk of this.desks.values()) {
          void this.persistDeskRow(desk);
        }
      }

      if (assignRows.length > 0) {
        this.assignments.clear();
        for (const r of assignRows) {
          const item = r.payload as SupervisorAssignment;
          if (item?.id) this.assignments.set(item.id, item);
        }
      }

      if (restRows.length > 0) {
        this.restrictions.clear();
        for (const r of restRows) {
          const item = r.payload as AccountRestrictionRecord;
          if (item?.id) this.restrictions.set(item.id, item);
        }
      }

      if (recRows.length > 0) {
        this.recommendations.clear();
        for (const r of recRows) {
          const item = r.payload as InternationalRecommendationRecord;
          if (item?.id) this.recommendations.set(item.id, item);
        }
      }

      if (presetRows.length > 0) {
        this.filterPresets.clear();
        for (const r of presetRows) {
          const item = r.payload as SavedAdminFilterPreset;
          if (item?.id) this.filterPresets.set(item.id, item);
        }
      }

      this.hydratedFromSql = true;
      this.persistToDisk();
    } catch (err) {
      console.warn('[ADMIN CONSOLE STORE] Cloud SQL hydration skipped:', err);
    }
  }

  private async persistDeskRow(desk: SupervisorDesk): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db
        .insert(supervisorDesks)
        .values({
          id: desk.id,
          nameAr: desk.nameAr,
          nameEn: desk.nameEn,
          status: desk.status,
          priority: desk.priority,
          version: desk.version,
          payload: desk as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: supervisorDesks.id,
          set: {
            nameAr: desk.nameAr,
            nameEn: desk.nameEn,
            status: desk.status,
            priority: desk.priority,
            version: desk.version,
            payload: desk as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    } catch (err) {
      console.error('[CloudSQL] persistDeskRow failed:', err);
    }
  }

  private async deleteDeskRow(id: string): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db.delete(supervisorDesks).where(eq(supervisorDesks.id, id));
    } catch (err) {
      console.error('[CloudSQL] deleteDeskRow failed:', err);
    }
  }

  private async persistAssignmentRow(item: SupervisorAssignment): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db
        .insert(supervisorAssignments)
        .values({
          id: item.id,
          accountId: item.accountId,
          email: item.email,
          deskRole: item.deskRole,
          status: item.status,
          version: item.version,
          payload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: supervisorAssignments.id,
          set: {
            email: item.email,
            deskRole: item.deskRole,
            status: item.status,
            version: item.version,
            payload: item as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    } catch (err) {
      console.error('[CloudSQL] persistAssignmentRow failed:', err);
    }
  }

  private async persistRestrictionRow(item: AccountRestrictionRecord): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db
        .insert(accountRestrictions)
        .values({
          id: item.id,
          targetRole: item.targetRole,
          targetId: item.targetId,
          restrictionType: item.restrictionType,
          status: item.status,
          version: item.version || 1,
          payload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: accountRestrictions.id,
          set: {
            status: item.status,
            version: item.version || 1,
            payload: item as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    } catch (err) {
      console.error('[CloudSQL] persistRestrictionRow failed:', err);
    }
  }

  private async persistRecommendationRow(item: InternationalRecommendationRecord): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db
        .insert(internationalRecommendations)
        .values({
          id: item.id,
          orgCategory: item.orgCategory,
          agencyCode: item.agencyCode,
          countryName: item.countryName,
          geopoliticalRegion: item.geopoliticalRegion,
          status: item.status,
          urgencyLevel: item.urgencyLevel,
          version: item.version,
          payload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: internationalRecommendations.id,
          set: {
            orgCategory: item.orgCategory,
            agencyCode: item.agencyCode,
            countryName: item.countryName,
            geopoliticalRegion: item.geopoliticalRegion,
            status: item.status,
            urgencyLevel: item.urgencyLevel,
            version: item.version,
            payload: item as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    } catch (err) {
      console.error('[CloudSQL] persistRecommendationRow failed:', err);
    }
  }

  private async persistFilterPresetRow(item: SavedAdminFilterPreset): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db
        .insert(savedAdminFilterPresets)
        .values({
          id: item.id,
          name: item.name,
          screenProfile: item.screenProfile,
          createdBy: item.createdBy,
          payload: item as unknown as Record<string, unknown>,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: savedAdminFilterPresets.id,
          set: {
            name: item.name,
            screenProfile: item.screenProfile,
            payload: item as unknown as Record<string, unknown>,
            updatedAt: new Date(),
          },
        });
    } catch (err) {
      console.error('[CloudSQL] persistFilterPresetRow failed:', err);
    }
  }

  private async deleteFilterPresetRow(id: string): Promise<void> {
    if (!isCloudSqlConfigured() || isTestEnv()) return;
    try {
      await db.delete(savedAdminFilterPresets).where(eq(savedAdminFilterPresets.id, id));
    } catch (err) {
      console.error('[CloudSQL] deleteFilterPresetRow failed:', err);
    }
  }

  // --- Expiration sweep ---
  purgeExpiredRestrictions(nowMs: number = Date.now()): number {
    const expiredRecords: AccountRestrictionRecord[] = [];
    for (const [id, r] of this.restrictions.entries()) {
      if (r.status === 'ACTIVE' && r.expiresAt) {
        const expMs = Date.parse(r.expiresAt);
        if (Number.isFinite(expMs) && expMs <= nowMs) {
          const updated: AccountRestrictionRecord = {
            ...r,
            status: 'EXPIRED',
            version: (r.version || 1) + 1,
            updatedAt: new Date(nowMs).toISOString(),
          };
          this.restrictions.set(id, updated);
          void this.persistRestrictionRow(updated);
          expiredRecords.push(updated);
        }
      }
    }
    if (expiredRecords.length > 0) {
      this.persistToDisk();
      if (this.onRestrictionExpired) {
        for (const expired of expiredRecords) {
          this.onRestrictionExpired(expired);
        }
      }
    }
    return expiredRecords.length;
  }

  // --- Desks ---
  listDesks(): SupervisorDesk[] {
    return Array.from(this.desks.values()).sort((a, b) => a.nameAr.localeCompare(b.nameAr, 'ar'));
  }

  getDesk(id: string): SupervisorDesk | undefined {
    return this.desks.get(id);
  }

  upsertDesk(desk: SupervisorDesk): SupervisorDesk {
    this.desks.set(desk.id, desk);
    this.persistToDisk();
    void this.persistDeskRow(desk);
    return desk;
  }

  deleteDeskWithCascade(id: string): { deleted: boolean; unlinkedSupervisorIds: string[] } {
    const deleted = this.desks.delete(id);
    const unlinkedSupervisorIds: string[] = [];
    if (deleted) {
      // Remove deskId from assignments cleanly and capture affected supervisor IDs
      for (const [aId, assignment] of this.assignments.entries()) {
        if (assignment.deskIds.includes(id)) {
          const updated: SupervisorAssignment = {
            ...assignment,
            deskIds: assignment.deskIds.filter((d) => d !== id),
            version: assignment.version + 1,
            updatedAt: new Date().toISOString(),
          };
          this.assignments.set(aId, updated);
          unlinkedSupervisorIds.push(assignment.id);
          void this.persistAssignmentRow(updated);
        }
      }
      this.persistToDisk();
      void this.deleteDeskRow(id);
    }
    return { deleted, unlinkedSupervisorIds };
  }

  deleteDesk(id: string): boolean {
    return this.deleteDeskWithCascade(id).deleted;
  }

  // --- Supervisor Assignments ---
  listAssignments(): SupervisorAssignment[] {
    return Array.from(this.assignments.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  getAssignment(id: string): SupervisorAssignment | undefined {
    return this.assignments.get(id);
  }

  upsertAssignment(item: SupervisorAssignment): SupervisorAssignment {
    this.assignments.set(item.id, item);
    this.persistToDisk();
    void this.persistAssignmentRow(item);
    return item;
  }

  // --- Account Restrictions ---
  listRestrictions(nowMs: number = Date.now()): AccountRestrictionRecord[] {
    return Array.from(this.restrictions.values())
      .map((r) => {
        if (r.status === 'ACTIVE' && r.expiresAt) {
          const expMs = Date.parse(r.expiresAt);
          if (Number.isFinite(expMs) && expMs <= nowMs) {
            return { ...r, status: 'EXPIRED' as const };
          }
        }
        return r;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getRestriction(id: string): AccountRestrictionRecord | undefined {
    return this.restrictions.get(id);
  }

  listActiveRestrictionsForTarget(
    targetId: string,
    targetRole?: RestrictionTargetRole,
    nowMs: number = Date.now()
  ): AccountRestrictionRecord[] {
    return this.listRestrictions(nowMs).filter(
      (r) =>
        r.targetId === targetId &&
        (!targetRole || r.targetRole === targetRole) &&
        r.status === 'ACTIVE'
    );
  }

  hasActiveRestriction(
    targetRole: RestrictionTargetRole,
    targetId: string,
    restrictionType: RestrictionType,
    nowMs: number = Date.now()
  ): boolean {
    if (!targetId) return false;
    return this.listRestrictions(nowMs).some(
      (r) =>
        r.status === 'ACTIVE' &&
        r.targetRole === targetRole &&
        r.targetId === targetId &&
        r.restrictionType === restrictionType
    );
  }

  getHiddenPublisherIds(nowMs: number = Date.now()): Set<string> {
    const hidden = new Set<string>();
    for (const r of this.listRestrictions(nowMs)) {
      if (
        r.status === 'ACTIVE' &&
        r.targetRole === 'PUBLISHER' &&
        r.restrictionType === 'HIDE_FROM_DIRECTORY'
      ) {
        hidden.add(r.targetId);
      }
    }
    return hidden;
  }

  findAssignmentByIdOrEmail(identifier: string): SupervisorAssignment | undefined {
    const trimmed = identifier.trim().toLowerCase();
    if (!trimmed) return undefined;
    for (const assignment of this.assignments.values()) {
      if (
        assignment.id.toLowerCase() === trimmed ||
        assignment.accountId.toLowerCase() === trimmed ||
        assignment.email.toLowerCase() === trimmed
      ) {
        return assignment;
      }
    }
    return undefined;
  }

  upsertRestriction(item: AccountRestrictionRecord): AccountRestrictionRecord {
    this.restrictions.set(item.id, item);
    this.persistToDisk();
    void this.persistRestrictionRow(item);
    return item;
  }

  // --- International Recommendations ---
  listRecommendations(): InternationalRecommendationRecord[] {
    return Array.from(this.recommendations.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  listApprovedRadarRecommendations(): InternationalRecommendationRecord[] {
    const nowMs = Date.now();
    return this.listRecommendations().filter((rec) => {
      if (rec.status !== 'APPROVED_LINKED') return false;
      if (rec.expiresAt) {
        const expMs = Date.parse(rec.expiresAt);
        if (Number.isFinite(expMs) && expMs <= nowMs) return false;
      }
      return true;
    });
  }

  getRecommendation(id: string): InternationalRecommendationRecord | undefined {
    return this.recommendations.get(id);
  }

  upsertRecommendation(item: InternationalRecommendationRecord): InternationalRecommendationRecord {
    this.recommendations.set(item.id, item);
    this.persistToDisk();
    void this.persistRecommendationRow(item);
    return item;
  }

  // --- Filter Presets ---
  listFilterPresets(): SavedAdminFilterPreset[] {
    return Array.from(this.filterPresets.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  upsertFilterPreset(item: SavedAdminFilterPreset): SavedAdminFilterPreset {
    this.filterPresets.set(item.id, item);
    this.persistToDisk();
    void this.persistFilterPresetRow(item);
    return item;
  }

  deleteFilterPreset(id: string): boolean {
    const deleted = this.filterPresets.delete(id);
    if (deleted) {
      this.persistToDisk();
      void this.deleteFilterPresetRow(id);
    }
    return deleted;
  }
}

export const adminConsoleStore = new AdminConsoleStore();
