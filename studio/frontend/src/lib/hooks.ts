import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

const noopSubscribe = () => () => {};

/** false khi prerender và lúc hydrate, true sau đó. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

function subscribeMinute(callback: () => void) {
  const id = window.setInterval(callback, 30_000);
  document.addEventListener("visibilitychange", callback);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", callback);
  };
}

/** Thời điểm hiện tại làm tròn theo phút; null khi prerender/hydrate để tránh lệch HTML. */
export function useNowMinute(): Date | null {
  const minute = useSyncExternalStore(
    subscribeMinute,
    () => Math.floor(Date.now() / 60_000),
    () => null,
  );
  return minute === null ? null : new Date(minute * 60_000);
}

function subscribeScroll(callback: () => void) {
  window.addEventListener("scroll", callback, { passive: true });
  window.addEventListener("resize", callback);
  return () => {
    window.removeEventListener("scroll", callback);
    window.removeEventListener("resize", callback);
  };
}

/** true khi đã cuộn quá `fraction` chiều cao màn hình (hoặc quá `minPx`). */
export function useScrolledPast(fraction: number, minPx = 0): boolean {
  return useSyncExternalStore(
    subscribeScroll,
    () => window.scrollY > Math.max(minPx, window.innerHeight * fraction),
    () => false,
  );
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/** Trả về true (một lần) khi phần tử đi vào gần vùng nhìn thấy. */
export function useNearViewport<T extends Element>(rootMargin = "300px"): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, rootMargin]);
  return [ref, near];
}

/** Khớp media query. Lúc prerender và lần render đầu luôn trả `false` (giao diện mobile). */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (callback: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", callback);
      return () => mq.removeEventListener("change", callback);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
