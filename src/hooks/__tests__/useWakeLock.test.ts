// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act, waitFor, cleanup } from '@testing-library/react';
import { useWakeLock } from '../useWakeLock';

describe('useWakeLock — Isolated Screen Wake Lock Hook', () => {
  let releaseMock: ReturnType<typeof vi.fn>;
  let requestMock: ReturnType<typeof vi.fn>;
  let releaseHandler: (() => void) | null = null;
  let visibilityStateValue: DocumentVisibilityState = 'visible';

  beforeEach(() => {
    visibilityStateValue = 'visible';
    releaseHandler = null;
    releaseMock = vi.fn().mockImplementation(async () => {
      releaseHandler?.();
    });
    requestMock = vi.fn().mockImplementation(async () => ({
      released: false,
      release: releaseMock,
      addEventListener: (event: string, listener: () => void) => {
        if (event === 'release') releaseHandler = listener;
      },
    }));

    Object.defineProperty(navigator, 'wakeLock', {
      configurable: true,
      value: { request: requestMock },
    });
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => visibilityStateValue,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('acquires wakeLock only when enabled, recovers on visibilitychange, and releases on disable/unmount', async () => {
    const { result, rerender, unmount } = renderHook(
      ({ enabled }: { enabled: boolean }) => useWakeLock(enabled),
      { initialProps: { enabled: false } }
    );

    expect(result.current.isSupported).toBe(true);
    expect(requestMock).not.toHaveBeenCalled();

    rerender({ enabled: true });
    await waitFor(() => {
      expect(requestMock).toHaveBeenCalledTimes(1);
      expect(result.current.isWakeLockActive).toBe(true);
    });

    // Simulate tab hidden -> release, then visible -> re-acquire
    act(() => {
      visibilityStateValue = 'hidden';
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(() => {
      expect(releaseMock).toHaveBeenCalledTimes(1);
      expect(result.current.isWakeLockActive).toBe(false);
    });

    act(() => {
      visibilityStateValue = 'visible';
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await waitFor(() => {
      expect(requestMock).toHaveBeenCalledTimes(2);
      expect(result.current.isWakeLockActive).toBe(true);
    });

    unmount();
    expect(releaseMock).toHaveBeenCalledTimes(2);
  });

  it('releases late-resolving sentinel immediately when tab becomes hidden mid-request', async () => {
    let resolvePending!: (val: { released: boolean; release: typeof releaseMock }) => void;
    requestMock.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolvePending = resolve;
        })
    );

    const { result } = renderHook(() => useWakeLock(true));
    expect(requestMock).toHaveBeenCalledTimes(1);

    act(() => {
      visibilityStateValue = 'hidden';
      document.dispatchEvent(new Event('visibilitychange'));
    });

    await act(async () => {
      resolvePending({ released: false, release: releaseMock });
      await Promise.resolve();
    });

    expect(releaseMock).toHaveBeenCalledTimes(1);
    expect(result.current.isWakeLockActive).toBe(false);
  });
});
