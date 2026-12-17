import test from "node:test";
import assert from "node:assert/strict";
import { completePomodoroTimer, pausePomodoroTimer, resetPomodoroTimer, startPomodoroTimer } from "./pomodoroCalculations.js";

const focusTimer = () => ({
  phase: "focus", status: "idle", durationSeconds: 25 * 60,
  remainingSeconds: 25 * 60, endsAt: null, startedAt: null,
  completedFocuses: 0, subjectId: "subject-1", customTopic: "", sessionId: "",
  autoBreak: false, soundEnabled: false,
});
const options = { focusMinutes: 25, shortBreakMinutes: 5, longBreakMinutes: 15 };

test("Pomodoro pause and resume retain remaining time using deadlines", () => {
  const started = startPomodoroTimer(focusTimer(), 1000, () => "client-session-1");
  assert.equal(started.endsAt, 1501000);
  const paused = pausePomodoroTimer(started, 301000);
  assert.equal(paused.remainingSeconds, 1200);
  assert.equal(paused.status, "paused");
  const resumed = startPomodoroTimer(paused, 900000, () => "unused");
  assert.equal(resumed.endsAt, 2100000);
  assert.equal(resumed.sessionId, "client-session-1");
  assert.equal(resumed.startedAt, 1000);
});

test("completed focus creates one idempotent payload and break time is never recorded", () => {
  const started = startPomodoroTimer(focusTimer(), 1000, () => "client-session-1");
  const done = completePomodoroTimer(started, options, started.endsAt);
  const replay = completePomodoroTimer(started, options, started.endsAt);
  assert.equal(done.pendingFocus.clientSessionId, replay.pendingFocus.clientSessionId);
  assert.equal(done.pendingFocus.durationMinutes, 25);
  assert.equal(done.timer.phase, "shortBreak");
  assert.equal(done.timer.status, "idle");
  const breakDone = completePomodoroTimer({ ...done.timer, status: "completed" }, options, started.endsAt + 300000);
  assert.equal(breakDone.pendingFocus, null);
  assert.equal(breakDone.timer.phase, "focus");
});

test("fourth focus advances to a long break and reset discards an unfinished focus", () => {
  const fourth = { ...focusTimer(), completedFocuses: 3, sessionId: "client-session-4", startedAt: 1000, status: "completed" };
  const done = completePomodoroTimer(fourth, options, 1501000);
  assert.equal(done.timer.phase, "longBreak");
  assert.equal(done.timer.durationSeconds, 900);
  assert.equal(resetPomodoroTimer(fourth).sessionId, "");
  assert.equal(resetPomodoroTimer(fourth).completedFocuses, 3);
});
test("subsecond pauses survive snapshots and a late tick stops at the original deadline", () => {
  const start = startPomodoroTimer(focusTimer(), 10000, () => "session-with-pauses");
  const paused = pausePomodoroTimer(start, 10213);
  assert.equal(paused.remainingMs, 1499787);
  const restored = JSON.parse(JSON.stringify(paused));
  const resumed = startPomodoroTimer(restored, 92105, () => "unused");
  const result = completePomodoroTimer(resumed, options, resumed.endsAt + 23000);
  assert.equal(Date.parse(result.pendingFocus.endedAt), resumed.endsAt);
  assert.equal(result.pendingFocus.intervals.length, 2);
  assert.equal(result.pendingFocus.intervals.reduce((n, p) =>
    n + (Date.parse(p.end) - Date.parse(p.start)), 0), 1500000);
  assert.equal(result.timer.remainingMs, null);
});

test("a timer outside the recording window starts a fresh session without crediting idle hours", () => {
  const paused = pausePomodoroTimer(startPomodoroTimer(focusTimer(), 10000, () => "old"), 71000);
  const next = startPomodoroTimer(paused, 86400000, () => "fresh");
  assert.equal(next.sessionId, "fresh");
  assert.deepEqual(next.intervals, []);
  assert.equal(next.endsAt - next.startedAt, 25 * 60000);
});
