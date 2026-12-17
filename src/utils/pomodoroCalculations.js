import { getTimerRemaining } from "./studyCalculations.js";

export function startPomodoroTimer(timer, now, createId) {
  if (timer.status === "running") return timer;
  // The server accepts at most 12 hours between the start and finish of a session.
  if (timer.phase === "focus" && timer.startedAt != null &&
      now + (timer.remainingMs ?? timer.remainingSeconds * 1000) - timer.startedAt > 12 * 3600000) {
    timer = resetPomodoroTimer(timer);
  }
  const sessionId = timer.phase === "focus" && !timer.sessionId ? createId() : timer.sessionId;
  const startedAt = timer.phase === "focus" && !timer.startedAt ? now : timer.startedAt;
  return { ...timer, status: "running", endsAt: now + (timer.remainingMs ?? timer.remainingSeconds * 1000),
    startedAt, sessionId, activeSince: now };
}

export function pausePomodoroTimer(timer, now) {
  if (timer.status !== "running") return timer;
  if (timer.endsAt <= now) return timer;
  const intervals = [...(timer.intervals || [])];
  if (timer.phase === "focus" && timer.activeSince != null && now > timer.activeSince) {
    intervals.push({ start: new Date(timer.activeSince).toISOString(), end: new Date(now).toISOString() });
  }
  return { ...timer, status: "paused", remainingSeconds: getTimerRemaining(timer, now),
    remainingMs: timer.endsAt - now, activeSince: null, intervals, endsAt: null };
}

export function resetPomodoroTimer(timer) {
  return { ...timer, status: "idle", remainingSeconds: timer.durationSeconds, endsAt: null, startedAt: null,
    sessionId: "", intervals: [], activeSince: null, remainingMs: null };
}

export function skipPomodoroBreak(timer, focusMinutes) {
  if (timer.phase === "focus") return timer;
  const durationSeconds = focusMinutes * 60;
  return resetPomodoroTimer({ ...timer, phase: "focus", durationSeconds });
}

export function completePomodoroTimer(timer, options, now) {
  const completedFocus = timer.phase === "focus";
  const completedFocuses = timer.completedFocuses + (completedFocus ? 1 : 0);
  const phase = completedFocus ? (completedFocuses % 4 === 0 ? "longBreak" : "shortBreak") : "focus";
  const durationSeconds = phase === "focus"
    ? options.focusMinutes * 60
    : (phase === "longBreak" ? options.longBreakMinutes : options.shortBreakMinutes) * 60;
  let pendingFocus = null;
  if (completedFocus && timer.sessionId) {
    pendingFocus = {
      clientSessionId: timer.sessionId,
      ...(timer.activeSince != null ? { intervals: [...(timer.intervals || []), {
        start: new Date(timer.activeSince).toISOString(), end: new Date(timer.endsAt || now).toISOString(),
      }] } : {}),
      startedAt: new Date(timer.startedAt).toISOString(),
      endedAt: new Date(timer.endsAt || now).toISOString(),
      durationMinutes: Math.max(1, Math.round(timer.durationSeconds / 60)),
      subjectId: timer.subjectId || "",
      customTopic: timer.customTopic || "",
    };
  }
  // An old paused session can have elapsed time without precise pause boundaries.
  // Send the bounded legacy duration for that case.
  if (pendingFocus?.intervals && pendingFocus.intervals.reduce((sum, part) =>
    sum + (Date.parse(part.end) - Date.parse(part.start)), 0) !== timer.durationSeconds * 1000) {
    delete pendingFocus.intervals;
  }
  return {
    completedFocus,
    pendingFocus,
    timer: {
      ...timer,
      phase,
      status: completedFocus && timer.autoBreak ? "running" : "idle",
      durationSeconds,
      remainingSeconds: durationSeconds,
      endsAt: completedFocus && timer.autoBreak ? now + durationSeconds * 1000 : null,
      startedAt: null,
      activeSince: null, intervals: [], remainingMs: null,
      sessionId: "",
      completedFocuses,
    },
  };
}
