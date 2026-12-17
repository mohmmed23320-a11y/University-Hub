import test from "node:test";
import assert from "node:assert/strict";
import { calendarRange, dayKey, fromInput, localInput, reorder, resume, taskGroup, sessionState } from "./dashboard.js";

test("Cairo dates reject missing spring times and choose the first repeated autumn time", () => {
  assert.throws(() => fromInput("2026-04-24T00:30"));
  assert.equal(fromInput("2026-10-29T23:30"), "2026-10-29T20:30:00.000Z");
  assert.equal(localInput("2026-10-29T21:30:00Z"), "2026-10-29T23:30");
  assert.equal(dayKey("2026-04-23T22:00:00Z"), "2026-04-24");
  assert.equal(fromInput(""), null);
});

test("week and month show whole Saturday-first weeks, including leap day and year rollover", () => {
  const week = calendarRange("2026-01-01", true);
  assert.equal(week.length, 7);
  assert.equal(week[0], "2025-12-27");
  for (const day of ["2024-02-29", "2026-04-24", "2026-10-29", "2026-12-31"]) {
    const days = calendarRange(day, false);
    assert.ok(days.includes(day));
    assert.equal(new Date(days[0]).getUTCDay(), 6);
    assert.equal(new Date(days.at(-1)).getUTCDay(), 5);
    assert.ok(days.length <= 42);
  }
});

test("task and lecture states use the deadline instant and Cairo day", () => {
  const now = Date.parse("2026-06-01T21:01Z");
  const task = { dueDate: "2026-06-01T22:00Z" };
  assert.equal(taskGroup(task, now), "today");
  assert.equal(taskGroup(task, now + 3600000), "overdue");
  assert.equal(taskGroup({ ...task, status: "Completed" }, now + 3600000), "completed");
  assert.equal(taskGroup({}, now), "undated");
  assert.equal(sessionState({ startsAt: "2026-06-01T21:01Z", endsAt: task.dueDate }, now), "جارية الآن");
});

test("section moves preserve the saved order until submission and reading links retain file version and page", () => {
  const order = ["tasks", "activity", "goals"];
  assert.deepEqual(reorder(order, 1, -1), ["activity", "tasks", "goals"]);
  assert.deepEqual(reorder(order, 0, -1), order);
  assert.equal(order[0], "tasks");
  assert.equal(resume({ _id: "one", progress: { currentPage: 7 }, fileVersion: 3 }), "/library?resource=one&page=7&v=3");
  assert.equal(resume(null), "/study");
});
