import type { SafeChannelField, SensitiveChannelField } from './types.ts';

export const SENSITIVE_CHANNEL_FIELDS: readonly SensitiveChannelField[] = [
  'name',
  'platform',
  'externalUrl',
  'contactEmail',
  'contactPhone',
  'entityType',
  'fieldProofType',
  'evidenceLinks',
];

export const SAFE_CHANNEL_FIELDS: readonly SafeChannelField[] = [
  'description',
  'location',
  'countryName',
  'continent',
  'geopoliticalRegion',
  'crisisNature',
  'evidenceNotes',
  'monetizationNeedsNote',
];

export function sanitizeChannelText(value: unknown, maxLen: number = 2000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[<>]/g, '').trim().slice(0, maxLen);
}
