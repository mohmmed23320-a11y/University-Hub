import test from "node:test";
import assert from "node:assert/strict";
import { contextWarning, dateGroup, fahimLink, initialContext, quickActions, readEvents } from "./fahim.js";

test("viewer link keeps the version and return position but only page explanation scopes retrieval", () => {
  const item = { _id: "A", fileVersion: 2 };
  const link = (action) => new URL(fahimLink(item, action, 9), "https://local.test").searchParams;
  const params = link("summary");
  assert.equal(params.get("v"), "2");
  assert.equal(params.get("returnPage"), "9");
  assert.deepEqual(initialContext(params), { mode: "resource", resourceIds: ["A"] });
  assert.equal(initialContext(link("page")).page, 9);
  assert.equal(initialContext(new URLSearchParams()).mode, "general");
});

test("academic selector distinguishes missing, incomplete, failed and ready selections", () => {
  const subject = { _id: "chem" };
  const catalog = { resources: [{ _id: "A", subject, ready: true }, { _id: "B", subject, indexingStatus: "pending" }] };
  const selected = { mode: "multiple", resourceIds: ["A"] };
  assert.match(contextWarning(selected, catalog), /محاضرتين/);
  selected.resourceIds.push("B");
  assert.match(contextWarning(selected, catalog), /جاري/);
  catalog.resources[1].indexingStatus = "failed";
  assert.match(contextWarning(selected, catalog), /فشلت/);
  catalog.resources[1].ready = true;
  assert.equal(contextWarning(selected, catalog), "");
  assert.equal(contextWarning({ mode: "subject", subjectId: "chem" }, catalog), "");
  catalog.resources.pop();
  assert.match(contextWarning(selected, catalog), /اتحذف/);
  assert.match(contextWarning(selected, { resources: [] }), /PDF/);
});

test("quick actions follow academic and page mode", () => {
  assert.ok(quickActions({ mode: "multiple" }).includes("compare"));
  assert.ok(quickActions({ mode: "resource" }).includes("summary"));
  assert.ok(!quickActions({ mode: "resource", page: 2 }).includes("summary"));
  assert.ok(!quickActions({ mode: "general" }).includes("definitions"));
});

test("Arabic history groups use Cairo calendar dates", () => {
  const now = new Date("2026-01-04T22:40:00Z");
  const label = (day, pinned) => dateGroup({ updatedAt: day + "T21:00:00Z", pinned }, now);
  assert.equal(label("2026-01-05"), "اليوم");
  assert.equal(label("2026-01-04"), "أمس");
  assert.equal(label("2026-01-02"), "آخر 7 أيام");
  assert.equal(label("2025-12-20"), "الأقدم");
  assert.equal(label("2025-12-20", true), "المثبتة");
});

function events(text) {
  return new ReadableStream({ start(controller) {
    for (const byte of new TextEncoder().encode(text)) controller.enqueue(new Uint8Array([byte]));
    controller.close();
  } });
}

test("stream parser handles UTF-8 fragments and returns only the committed turn", async () => {
  const chunks = [];
  const turn = await readEvents(events('{"type":"delta","text":"فهيم"}\n{"type":"done","turn":{"answer":"كامل"}}\n'),
    new AbortController().signal, (e) => chunks.push(e.text));
  assert.deepEqual(chunks, ["فهيم"]);
  assert.equal(turn.answer, "كامل");
});

test("truncated streams and provider errors are never treated as success", async () => {
  const read = (text) => readEvents(events(text), new AbortController().signal, () => {});
  await assert.rejects(read('{"type":"start"}\n'), /اتقطع/);
  await assert.rejects(read('{"type":"error","message":"الحد","status":429}\n'), { status: 429, message: "الحد" });
});

test("stop cancels the underlying stream while waiting for the next event", async () => {
  let cancelled = false;
  const stream = new ReadableStream({ cancel() { cancelled = true; } });
  const controller = new AbortController();
  const result = readEvents(stream, controller.signal, () => {});
  controller.abort();
  await assert.rejects(result, { name: "AbortError" });
  assert.ok(cancelled);
  assert.equal(stream.locked, false);
});
