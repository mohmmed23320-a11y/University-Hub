import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateProgress,
  cairoDateKey,
  cairoDateTimeInput,
  cairoInputToIso,
  getCountdown,
  getSaturdayWeek,
  getTimerRemaining,
} from "./studyCalculations.js";

test("progress handles zero and caps complete sessions", () => {
  assert.equal(calculateProgress(0, 0), 0);
  assert.equal(calculateProgress(2, 4), 50);
  assert.equal(calculateProgress(5, 4), 100);
});

test("Cairo datetime-local values round-trip through UTC", () => {
  for (const input of ["2026-01-15T10:30", "2026-06-15T10:30"]) {
    const iso = cairoInputToIso(input);
    assert.ok(iso.endsWith("Z"));
    assert.equal(cairoDateTimeInput(iso), input);
  }
  assert.equal(cairoInputToIso("not-a-date"), "");
});

test("Cairo date keys and Saturday-first week boundaries use local calendar dates", () => {
  assert.equal(cairoDateKey(new Date("2026-06-15T00:00:00.000Z")), "2026-06-15");
  const week = getSaturdayWeek(new Date("2026-06-17T12:00:00.000Z"));
  assert.equal(week.days.length, 7);
  assert.equal(cairoDateKey(week.days[0]), "2026-06-13");
  assert.equal(cairoDateKey(week.days[6]), "2026-06-19");
  assert.equal(week.end - week.start, 7 * 24 * 60 * 60 * 1000);
});

test("countdown classifies past and near exams", () => {
  const now = Date.parse("2026-06-15T00:00:00Z");
  assert.deepEqual(getCountdown("2026-06-15T01:30:00Z", now), {
    past: false, days: 0, hours: 1, minutes: 30, within72Hours: true,
  });
  assert.equal(getCountdown("2026-06-14T00:00:00Z", now).past, true);
});

test("timer remaining follows an absolute end timestamp", () => {
  assert.equal(getTimerRemaining({ status: "running", endsAt: 9000 }, 1000), 8);
  assert.equal(getTimerRemaining({ status: "running", endsAt: 500 }, 1000), 0);
  assert.equal(getTimerRemaining({ status: "paused", remainingSeconds: 120 }, 1000), 120);
});
test("study planner keeps Friday when Cairo skips midnight and resolves autumn like the dashboard", () => {
  const days = getSaturdayWeek(new Date("2026-04-24T12:00:00Z")).days.map(cairoDateKey);
  assert.equal(new Set(days).size, 7);
  assert.equal(days.at(-1), "2026-04-24");
  assert.equal(cairoInputToIso("2026-04-24T00:15"), "");
  assert.equal(cairoInputToIso("2026-10-29T23:30"), "2026-10-29T20:30:00.000Z");
});
