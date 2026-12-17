import { describe, it, expect, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { getDatabaseConfig, probeDatabaseHealth } from '../../../server/dbConfig';
import { BUNDLE_3C_CORE_LOCALES } from '../../lib/i18n/bundles/bundle3c';
import { SUPPORTED_LANGUAGES } from '../../lib/i18n/translator';

const PROJECT_ROOT = path.resolve(__dirname, '../../..');

describe('Cloud SQL & P2 Consolidation Regression Guard (CMD-256)', () => {
  const savedEnv = {
    SQL_HOST: process.env.SQL_HOST,
    SQL_USER: process.env.SQL_USER,
    SQL_PASSWORD: process.env.SQL_PASSWORD,
    SQL_DB_NAME: process.env.SQL_DB_NAME,
    DATABASE_URL: process.env.DATABASE_URL,
  };

  afterEach(() => {
    for (const [k, v] of Object.entries(savedEnv)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it('falls back safely to LOCAL_ATOMIC_JSON without opening sockets when SQL_* env vars are absent', async () => {
    delete process.env.SQL_HOST;
    delete process.env.SQL_USER;
    delete process.env.SQL_PASSWORD;
    delete process.env.SQL_DB_NAME;
    delete process.env.DATABASE_URL;

    const cfg = getDatabaseConfig();
    expect(cfg.storageMode).toBe('LOCAL_ATOMIC_JSON');
    expect(cfg.status).toBe('NOT_CONFIGURED');

    const health = await probeDatabaseHealth();
    expect(health.connected).toBe(false);
    expect(health.storageMode).toBe('LOCAL_ATOMIC_JSON');
    expect(health.status).toBe('NOT_CONFIGURED');
  });

  it('masks SQL credentials cleanly when Cloud SQL SQL_* parameters are provided', () => {
    process.env.SQL_HOST = '127.0.0.1';
    process.env.SQL_USER = 'noor_app';
    process.env.SQL_PASSWORD = 'super-secret-value';
    process.env.SQL_DB_NAME = 'noor_db';

    const cfg = getDatabaseConfig();
    expect(cfg.isConfigured).toBe(true);
    expect(cfg.driverAvailable).toBe(true);
    expect(cfg.storageMode).toBe('POSTGRESQL');
    expect(cfg.maskedDatabaseUrl).toContain('noor_app:******@');
    expect(cfg.maskedDatabaseUrl).not.toContain('super-secret-value');
  });

  it('enforces <= 400 lines and zero direct sessionStorage inside HomeScreenView and split admin taxonomy files', () => {
    const guardedPaths = [
      'src/components/HomeScreenView.tsx',
      'src/hooks/useHomeBlogsAccordion.ts',
      'src/components/admin/AdminCreatorTaxonomyManager.tsx',
      'src/components/admin/AdminCreatorTaxonomyTable.tsx',
      'src/components/admin/AdminCreatorTaxonomyModal.tsx',
      'src/components/admin/AdminHumanitarianTaxonomyManager.tsx',
      'src/components/admin/AdminHumanitarianRegistryAndAxes.tsx',
      'src/components/marketplace/opportunity/OpportunityLifecycleBanner.tsx',
      'src/components/marketplace/CompactNearMonetizationCard.tsx',
      'src/components/marketplace/SpotlightPublisherCard.tsx',
      'src/db/schema.ts',
      'src/db/sovereignPersistence.ts',
    ];

    for (const rel of guardedPaths) {
      const content = fs.readFileSync(path.join(PROJECT_ROOT, rel), 'utf8');
      expect(content.split('\n').length, `${rel} exceeded 400 lines`).toBeLessThanOrEqual(400);
    }

    const homeContent = fs.readFileSync(
      path.join(PROJECT_ROOT, 'src/components/HomeScreenView.tsx'),
      'utf8'
    );
    expect(homeContent).not.toMatch(/sessionStorage/);
  });

  it('guarantees all 14 lifecycle/monetization/spotlight keys across all 15 locales and zero isAr ternaries in P2 cards', () => {
    const newKeys = [
      'olAuditTitle',
      'olAuditDesc',
      'olAuditBadge',
      'olDalalHeader',
      'olRaedaTitle',
      'olRaedaDesc',
      'olRaedaBadge',
      'olFairTitle',
      'nmProgressLabel',
      'nmNeedsDefault',
      'nmViewCoreTitle',
      'nmViewCoreShort',
      'nmFinalBoostBtn',
      'spStagePrefix',
    ] as const;

    for (const lang of SUPPORTED_LANGUAGES) {
      const dict = BUNDLE_3C_CORE_LOCALES[lang];
      for (const k of newKeys) {
        expect(dict[k].trim().length, `Missing ${lang}.${k}`).toBeGreaterThan(0);
      }
    }

    for (const cardPath of [
      'src/components/marketplace/opportunity/OpportunityLifecycleBanner.tsx',
      'src/components/marketplace/CompactNearMonetizationCard.tsx',
      'src/components/marketplace/SpotlightPublisherCard.tsx',
    ]) {
      const src = fs.readFileSync(path.join(PROJECT_ROOT, cardPath), 'utf8');
      expect(src, `${cardPath} still has isAr ternary`).not.toMatch(/\bisAr\s+\?/);
    }
  });
});
