import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useWakeLock } from "@/features/kiosk/useWakeLock";

function installWakeLock() {
  const sentinels: Array<{ release: ReturnType<typeof vi.fn>; addEventListener: ReturnType<typeof vi.fn>; fireRelease: () => void }> = [];
  const request = vi.fn(async () => {
    let onRelease: (() => void) | undefined;
    const sentinel = {
      release: vi.fn(async () => onRelease?.()),
      addEventListener: vi.fn((_type: string, listener: () => void) => { onRelease = listener; }),
      fireRelease: () => onRelease?.(),
    };
    sentinels.push(sentinel);
    return sentinel;
  });
  Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request } });
  return { request, sentinels };
}

function setVisibility(state: DocumentVisibilityState) {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  document.dispatchEvent(new Event("visibilitychange"));
}

afterEach(() => {
  Reflect.deleteProperty(navigator, "wakeLock");
  Reflect.deleteProperty(document, "visibilityState");
});

describe("useWakeLock", () => {
  it("requests a screen wake lock while visible and releases it on unmount", async () => {
    const { request, sentinels } = installWakeLock();
    const { unmount } = renderHook(() => useWakeLock());
    await act(async () => {});
    expect(request).toHaveBeenCalledWith("screen");
    unmount();
    expect(sentinels[0].release).toHaveBeenCalled();
  });

  it("re-acquires the lock when the page becomes visible again", async () => {
    const { request, sentinels } = installWakeLock();
    renderHook(() => useWakeLock());
    await act(async () => {});
    await act(async () => {
      sentinels[0].fireRelease();
      setVisibility("hidden");
      setVisibility("visible");
    });
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("does nothing where the API is unsupported", () => {
    expect(() => renderHook(() => useWakeLock())).not.toThrow();
  });

  it("stays silent when the request is rejected", async () => {
    Object.defineProperty(navigator, "wakeLock", { configurable: true, value: { request: vi.fn(async () => { throw new Error("NotAllowedError"); }) } });
    renderHook(() => useWakeLock());
    await act(async () => {});
  });
});
