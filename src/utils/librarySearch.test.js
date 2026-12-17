import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeLibraryText, highlightMatch, calculateReadingPercentage, initialPage, validPage, resourceLink } from "./librarySearch.js";
import { createPageSaver } from "./libraryReader.js";

test("Arabic normalization folds diacritics, accents, digits and whitespace", () => {
  assert.equal(normalizeLibraryText(" أَسَاسـِيَّاتُ   الكِيميَاءِ ۱۲٣ ى ة "), "اساسيات الكيمياء 123 ي ه");
  assert.equal(normalizeLibraryText("CHM-۱۰۱"), "chm-101");
});

test("highlighting preserves source text and handles regex characters and markup literally", () => {
  const source = "<b>إِمْتِحَان</b> ١٢ + [a] امتحان";
  const segments = highlightMatch(source, "امتحان 12 + [a]");
  assert.equal(segments.map((part) => part.text).join(""), source);
  assert.deepEqual(segments.filter((part) => part.match).map((part) => part.text), ["إِمْتِحَان", "١٢", "+", "[a]", "امتحان"]);
  assert.deepEqual(highlightMatch(source, " "), [{ text: source, match: false }]);
});

test("reading percentage follows the highest page and handles unknown totals", () => {
  assert.equal(calculateReadingPercentage(2, 6), 33);
  assert.equal(calculateReadingPercentage(20, 10), 100);
  assert.equal(calculateReadingPercentage(8, 0), 0);
});

test("resume, explicit matching page and version reset", () => {
  assert.equal(initialPage(null, { currentPage: 6 }, 10), 6);
  assert.equal(initialPage("٣", { currentPage: 6 }, 10), 3);
  assert.equal(initialPage(11, { currentPage: 6, versionChanged: true }, 10), 1);
  for (const page of [0, -1, 1.5, "11", "2p", null, NaN]) assert.equal(validPage(page, 10, 4), 4);
  assert.equal(resourceLink("abc", 5, 2), "/library?resource=abc&page=5&v=2");
});

test("debounce keeps the furthest visited page, flushes once, and does not set completion", async () => {
  const saves = [];
  const saver = createPageSaver((progress) => saves.push(progress));
  saver.visit(1, 12);
  saver.visit(12, 12);
  saver.visit(4, 12);
  assert.equal(saves.length, 0);
  await saver.flush();
  await saver.flush();
  assert.deepEqual(saves, [{ currentPage: 4, highestPage: 12, totalPages: 12 }]);
});

test("page writes run sequentially even if another save is still pending", async () => {
  const done = [];
  let release;
  const first = new Promise((resolve) => { release = resolve; });
  const saver = createPageSaver(async ({ currentPage }) => {
    if (currentPage === 9) await first;
    done.push(currentPage);
  });
  saver.visit(9, 20);
  const pending = saver.flush();
  saver.visit(2, 20);
  const last = saver.flush();
  release();
  await Promise.all([pending, last]);
  assert.deepEqual(done, [9, 2]);
});
