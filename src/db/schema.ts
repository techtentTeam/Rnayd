import { integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  role: text('role').notNull().default('SUPPORTER'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const publishers = pgTable('publishers', {
  id: text('id').primaryKey(),
  ownerIdentityId: text('owner_identity_id'),
  name: text('name').notNull(),
  platform: text('platform').notNull(),
  externalUrl: text('external_url').notNull(),
  status: text('status').notNull().default('PENDING'),
  verificationLevel: text('verification_level').notNull().default('BASIC'),
  lifecycleStage: text('lifecycle_stage').notNull().default('VERIFICATION_PENDING'),
  fairScore: integer('fair_score').notNull().default(50),
  trustScore: integer('trust_score').notNull().default(50),
  totalVisits: integer('total_visits').notNull().default(0),
  version: integer('version').notNull().default(1),
  payload: jsonb('payload').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const channelProposals = pgTable('channel_proposals', {
  id: text('id').primaryKey(),
  publisherId: text('publisher_id').notNull(),
  status: text('status').notNull().default('PENDING'),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const profiles = pgTable('profiles', {
  id: text('id').primaryKey(),
  role: text('role').notNull(),
  version: integer('version').notNull().default(1),
  payload: jsonb('payload').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  sequenceNumber: integer('sequence_number').notNull().unique(),
  serverTimestamp: text('server_timestamp').notNull(),
  actor: text('actor').notNull(),
  action: text('action').notNull(),
  details: jsonb('details').notNull(),
  previousHash: text('previous_hash').notNull(),
  recordHash: text('record_hash').notNull(),
});

export const reports = pgTable('reports', {
  id: text('id').primaryKey(),
  publisherId: text('publisher_id').notNull(),
  status: text('status').notNull().default('OPEN'),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const notifications = pgTable('notifications', {
  id: text('id').primaryKey(),
  targetRole: text('target_role').notNull().default('ALL'),
  recipientId: text('recipient_id'),
  payload: jsonb('payload').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const verificationQueue = pgTable('verification_queue', {
  id: text('id').primaryKey(),
  publisherId: text('publisher_id').notNull(),
  reviewStatus: text('review_status').notNull().default('PENDING'),
  revision: integer('revision').notNull().default(1),
  payload: jsonb('payload').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const sovereignKvState = pgTable('sovereign_kv_state', {
  key: text('key').primaryKey(),
  category: text('category').notNull(),
  payload: jsonb('payload').notNull(),
  updatedAt: timestamp('updated_at').defaultNow(),
});
