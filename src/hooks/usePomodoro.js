import { useCallback, useEffect, useRef, useState } from "react";
import { createStudyFocusSession } from "../services/studyService";
import { getTimerRemaining } from "../utils/studyCalculations";
import { completePomodoroTimer, pausePomodoroTimer, resetPomodoroTimer, skipPomodoroBreak, startPomodoroTimer } from "../utils/pomodoroCalculations";
import { useStudyClock } from "./useStudyClock";

const DEFAULT_OPTIONS = { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 };

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function createInitialState(storageKey) {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved?.timer && saved?.options) {
      // A previous tab may have crashed. Never charge its unattended wall time.
      const timer = saved.timer.phase === "focus" && saved.timer.status === "running"
        ? pausePomodoroTimer(saved.timer, saved.timer.activeSince ?? saved.timer.startedAt)
        : saved.timer;
      return {
        ...saved,
        timer,
        pendingFocus: Array.isArray(saved.pendingFocus) ? saved.pendingFocus : saved.pendingFocus ? [saved.pendingFocus] : [],
      };
    }
  } catch {
    // Ignore unavailable or malformed local storage and use a clean timer.
  }
  return {
    options: DEFAULT_OPTIONS,
    timer: {
      phase: "focus", status: "idle", remainingSeconds: 25 * 60,
      durationSeconds: 25 * 60, endsAt: null, startedAt: null,
      completedFocuses: 0, subjectId: "", customTopic: "", sessionId: "",
      autoBreak: true, soundEnabled: false,
    },
    pendingFocus: [],
  };
}

export function usePomodoro(userId, onFocusSaved) {
  const storageKey = `study-pomodoro:${userId}`;
  const [stored, setStored] = useState(() => createInitialState(storageKey));
  const now = useStudyClock(stored.timer.status === "running", 1000);
  const [saveError, setSaveError] = useState("");
  const current = useRef(stored);
  const inFlight = useRef(null);
  const [retry, setRetry] = useState(0);
  const { timer, options } = stored;
  const remainingSeconds = getTimerRemaining(timer, now);

  // Store a resumable checkpoint. Only the tab that started the timer runs it.
  // Writing synchronously also covers pagehide and React route unmounts.
  const persist = useCallback((state, time) => {
    const t = state.timer;
    const snapshot = t.phase === "focus" && t.status === "running" ? pausePomodoroTimer(t, time) : t;
    try { localStorage.setItem(storageKey, JSON.stringify({ ...state, timer: snapshot })); }
    catch { /* Keep the live timer in memory if storage is unavailable. */ }
  }, [storageKey]);
  const change = useCallback((update) => {
    const time = Date.now();
    const next = update(current.current, time);
    if (next === current.current) return;
    current.current = next;
    persist(next, time);
    setStored(next);
  }, [persist]);

  const finish = useCallback(() => {
    const t = current.current.timer;
    if (t.status !== "running" || t.endsAt > Date.now()) return;
    change((state, time) => {
      const result = completePomodoroTimer(t, state.options, time);
      return { ...state, timer: result.timer, pendingFocus: result.pendingFocus
        ? [...state.pendingFocus, result.pendingFocus] : state.pendingFocus };
    });
    if (t.phase !== "focus") return;
    if (t.soundEnabled) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const audio = new AudioContextClass();
        const oscillator = audio.createOscillator();
        oscillator.connect(audio.destination);
        oscillator.frequency.value = 880;
        oscillator.start();
        oscillator.stop(audio.currentTime + 0.18);
        oscillator.onended = () => audio.close();
      } catch { /* Audio is optional. */ }
    }
    if (t.notificationEnabled && typeof Notification !== "undefined" && Notification.permission === "granted") {
      try { new Notification("انتهت جلسة التركيز", { body: "خد استراحة قصيرة قبل الجلسة التالية." }); }
      catch { /* Some mobile browsers do not support the constructor. */ }
    }
  }, [change]);

  useEffect(() => {
    if (timer.status !== "running") return;
    if (!remainingSeconds) finish();
    else if (timer.phase === "focus" && remainingSeconds % 5 === 0 && now >= timer.activeSince) {
      persist(current.current, now);
    }
  }, [timer, remainingSeconds, finish, persist, now]);

  const pause = useCallback(() => {
    const t = current.current.timer;
    if (t.status !== "running") return;
    if (t.endsAt <= Date.now()) return finish();
    change((state, time) => ({ ...state, timer: pausePomodoroTimer(t, time) }));
  }, [change, finish]);

  useEffect(() => {
    function suspend() {
      if (current.current.timer.phase === "focus") pause();
    }
    function sync(event) {
      if (event && event.key !== storageKey && event.key !== null) return;
      const latest = createInitialState(storageKey);
      current.current = latest;
      setStored(latest);
    }
    function visibility() { if (document.hidden) suspend(); }
    function restore(event) { if (event.persisted) sync(); }
    document.addEventListener("visibilitychange", visibility);
    document.addEventListener("freeze", suspend);
    window.addEventListener("pagehide", suspend);
    window.addEventListener("pageshow", restore);
    window.addEventListener("storage", sync);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      document.removeEventListener("freeze", suspend);
      window.removeEventListener("pagehide", suspend);
      window.removeEventListener("pageshow", restore);
      window.removeEventListener("storage", sync);
      suspend();
    };
  }, [pause, storageKey]);

  // An invalid older submission must not block subsequent completed sessions.
  const pending = stored.pendingFocus.find((item) => !item.rejected);
  const retrySave = useCallback(() => {
    change((state) => state.pendingFocus.some((item) => item.rejected)
      ? { ...state, pendingFocus: state.pendingFocus.map((item) => ({ ...item, rejected: false })) }
      : state);
    setRetry((n) => n + 1);
  }, [change]);
  useEffect(() => {
    if (!pending || document.hidden || inFlight.current === pending.clientSessionId) return;
    inFlight.current = pending.clientSessionId;
    createStudyFocusSession(pending).then(() => {
      setSaveError("");
      change((state) => ({ ...state, pendingFocus: state.pendingFocus.filter(
        (item) => item.clientSessionId !== pending.clientSessionId) }));
      onFocusSaved?.();
    }).catch((error) => {
      if ([400, 403, 404].includes(error.response?.status)) {
        change((state) => ({ ...state, pendingFocus: state.pendingFocus.map((item) =>
          item.clientSessionId === pending.clientSessionId ? { ...item, rejected: true } : item) }));
      }
      setSaveError(error.response?.status === 400 ? "بيانات الجلسة غير صالحة أو أقدم من 24 ساعة." :
        "اكتملت الجلسة، لكن تعذّر حفظها. هنحتفظ بيها على الجهاز لإعادة المحاولة.");
    }).finally(() => { inFlight.current = null; });
  }, [pending, onFocusSaved, change, retry]);
  useEffect(() => {
    const visible = () => { if (!document.hidden) setRetry((n) => n + 1); };
    window.addEventListener("online", retrySave);
    document.addEventListener("visibilitychange", visible);
    return () => {
      window.removeEventListener("online", retrySave);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [retrySave]);

  const begin = useCallback((focusOnly) => {
    if (document.hidden) return;
    change((state, time) => {
      const t = focusOnly ? skipPomodoroBreak(state.timer, state.options.focusMinutes) : state.timer;
      return { ...state, timer: startPomodoroTimer(t, time, createId) };
    });
  }, [change]);
  const startFocus = useCallback(() => begin(true), [begin]);
  const start = () => begin(false);
  const reset = () => change((s) => ({ ...s, timer: resetPomodoroTimer(s.timer) }));
  const skipBreak = () => change((s) => ({ ...s, timer: skipPomodoroBreak(s.timer, s.options.focusMinutes) }));
  const updateSettings = (values) => change((s) => ({ ...s, timer: { ...s.timer, ...values } }));
  const updateOptions = (values) => change((s) => {
    const next = { ...s.options, ...values };
    const idle = s.timer.status === "idle" && s.timer.phase === "focus";
    return { ...s, options: next, timer: idle
      ? resetPomodoroTimer({ ...s.timer, durationSeconds: next.focusMinutes * 60 }) : s.timer };
  });
  const formattedTime = `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`;
  return { timer, options, remainingSeconds, formattedTime, saveError, start, startFocus, pause, reset, skipBreak, updateOptions, updateSettings, retrySave };
}
