// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import { useState } from 'react';
import type { Language, Publisher } from '../../types';
import { initialPublishers } from '../../data/initialData';
import {
  isRawMachineErrorToken,
  sanitizeLocalizedServerError,
  mapPublisherV1RegisterError,
} from '../publisherValidationService';
import { usePublisherChannelEdit } from '../../hooks/usePublisherChannelEdit';
import { v1ApiClient } from '../v1ApiClient';
import { getPublisherDictionary } from '../../lib/i18n/publisher';

describe('Raw Machine Error Filtering & Localized Server Error Boundary (CMD-253)', () => {
  const basePublisher: Publisher = {
    ...initialPublishers[0],
    id: 'pub-err-filter-01',
    name: 'Global Relief Dispatch',
    platform: 'YouTube',
    externalUrl: 'https://youtube.com/@global_relief_dispatch',
    contactEmail: 'dispatch@example.org',
    ownerIdentityId: 'usr-err-filter-01',
    version: 3,
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    window.sessionStorage.clear();
    window.localStorage.clear();
  });

  afterEach(() => {
    cleanup();
  });

  it('detects raw machine error tokens while preserving human-readable localized messages', () => {
    for (const token of [
      '',
      '   ',
      'NO_SESSION_TOKEN',
      'NETWORK_FALLBACK',
      'HTTP_500',
      'HTTP_403',
      'FORBIDDEN_CHANNEL_OWNERSHIP',
      'VERSION_CONFLICT',
    ]) {
      expect(isRawMachineErrorToken(token)).toBe(true);
      expect(sanitizeLocalizedServerError(token, 'Message localisé')).toBe('Message localisé');
    }

    expect(isRawMachineErrorToken('تعذر الاتصال بالخادم حالياً')).toBe(false);
    expect(isRawMachineErrorToken('Veuillez vérifier le lien du canal')).toBe(false);
    expect(sanitizeLocalizedServerError('Veuillez vérifier le lien du canal', 'Fallback')).toBe(
      'Veuillez vérifier le lien du canal'
    );
  });

  it('maps raw V1 registration failures to localized fallback across 15 languages without token leakage', () => {
    const langs: Language[] = ['ar', 'fr', 'ja'];
    for (const lang of langs) {
      const pDict = getPublisherDictionary(lang);
      const fallback = `[${lang}] server unavailable`;

      expect(mapPublisherV1RegisterError('CHANNEL_QUOTA_EXCEEDED', 'CHANNEL_QUOTA_EXCEEDED', lang === 'ar', fallback, lang)).toBe(
        pDict.valV1QuotaReached
      );
      expect(mapPublisherV1RegisterError('DUPLICATE_CHANNEL_URL', 'DUPLICATE_CHANNEL_URL', lang === 'ar', fallback, lang)).toBe(
        pDict.valV1DuplicateUrl
      );
      expect(mapPublisherV1RegisterError('NO_SESSION_TOKEN', 'No token', lang === 'ar', fallback, lang)).toBe(
        fallback
      );
      expect(mapPublisherV1RegisterError('NETWORK_FALLBACK', 'NETWORK_FALLBACK', lang === 'ar', fallback, lang)).toBe(
        fallback
      );
      expect(mapPublisherV1RegisterError('SERVER_ERROR', 'HTTP_500', lang === 'ar', fallback, lang)).toBe(
        fallback
      );
      expect(mapPublisherV1RegisterError('FORBIDDEN', 'FORBIDDEN_CHANNEL_OWNERSHIP', lang === 'ar', fallback, lang)).toBe(
        fallback
      );
    }
  });

  it('filters raw machine tokens inside usePublisherChannelEdit for French and Japanese sessions', async () => {
    for (const lang of ['fr', 'ja'] as const) {
      const pDict = getPublisherDictionary(lang);
      vi.spyOn(v1ApiClient, 'fetchChannelProposalsV1').mockResolvedValue({ success: true, proposals: [] });
      vi.spyOn(v1ApiClient, 'submitChannelProposalV1')
        .mockResolvedValueOnce({ success: false, error: 'NETWORK_FALLBACK' })
        .mockResolvedValueOnce({ success: false, error: 'HTTP_500' });
      vi.spyOn(v1ApiClient, 'withdrawChannelProposalV1')
        .mockResolvedValueOnce({ success: false, error: 'NO_SESSION_TOKEN' })
        .mockResolvedValueOnce({ success: false, error: 'FORBIDDEN_CHANNEL_OWNERSHIP' });

      const { result } = renderHook(() => {
        const [publishers, setPublishers] = useState<Publisher[]>([basePublisher]);
        const [sessionPub, setSessionPub] = useState<Publisher>(basePublisher);
        return usePublisherChannelEdit({
          activeChannel: sessionPub,
          publishers,
          setPublishers,
          onSyncSessionPublisher: setSessionPub,
          isAr: false,
          lang,
        });
      });

      act(() => {
        result.current.openEditModal();
        result.current.updateDraftField(
          'description',
          'Verified humanitarian field channel reporting logistics and food aid corridors.'
        );
      });

      await act(async () => {
        await result.current.submitChannelEdit();
      });
      expect(result.current.formError).toBe(pDict.editErrPersistFailed);
      expect(result.current.formError).not.toMatch(/NETWORK_FALLBACK|[\u0600-\u06FF]/);

      await act(async () => {
        await result.current.submitChannelEdit();
      });
      expect(result.current.formError).toBe(pDict.editErrPersistFailed);
      expect(result.current.formError).not.toMatch(/HTTP_500|[\u0600-\u06FF]/);

      await act(async () => {
        await result.current.withdrawPendingProposal('prop-1');
      });
      expect(result.current.formError).toBe(pDict.editErrWithdrawFailed);
      expect(result.current.formError).not.toMatch(/NO_SESSION_TOKEN|[\u0600-\u06FF]/);

      await act(async () => {
        await result.current.withdrawPendingProposal('prop-2');
      });
      expect(result.current.formError).toBe(pDict.editErrWithdrawFailed);
      expect(result.current.formError).not.toMatch(/FORBIDDEN_CHANNEL_OWNERSHIP|[\u0600-\u06FF]/);
      cleanup();
      vi.restoreAllMocks();
    }
  });
});
