import { useCallback, useSyncExternalStore } from "react";

let currentTime = Date.now();
let intervalId = null;
let intervalMs = null;
const listeners = new Map();

const getSnapshot = () => currentTime;

function restartClock() {
  const nextInterval = listeners.size ? Math.min(...[...listeners.values()].map((item) => item.intervalMs)) : null;
  if (nextInterval === intervalMs) return;
  if (intervalId) window.clearInterval(intervalId);
  intervalId = null;
  intervalMs = nextInterval;
  if (nextInterval) {
    currentTime = Date.now();
    intervalId = window.setInterval(() => {
      currentTime = Date.now();
      listeners.forEach((item) => {
        if (currentTime - item.lastNotifiedAt >= item.intervalMs) {
          item.lastNotifiedAt = currentTime;
          item.notify();
        }
      });
    }, nextInterval);
  }
}

function subscribeClock(listener, requestedInterval) {
  listeners.set(listener, { notify: listener, intervalMs: requestedInterval, lastNotifiedAt: Date.now() });
  restartClock();
  return () => {
    listeners.delete(listener);
    restartClock();
  };
}

export function useStudyClock(enabled = true, requestedInterval = 60000) {
  const subscribe = useCallback(
    (listener) => enabled ? subscribeClock(listener, requestedInterval) : () => {},
    [enabled, requestedInterval]
  );
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}
