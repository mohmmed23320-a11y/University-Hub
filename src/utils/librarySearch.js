const digitMap = new Map([...[..."٠١٢٣٤٥٦٧٨٩"].map((x, i) => [x, String(i)]), ...[..."۰۱۲۳۴۵۶۷۸۹"].map((x, i) => [x, String(i)])]);

export function normalizeLibraryText(value) {
  return String(value || "")
    .normalize("NFKC")
    .toLocaleLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩۰-۹]/g, (digit) => digitMap.get(digit))
    .replace(/\s+/g, " ")
    .trim();
}

// React renders the pieces as text nodes, retaining original accents and digits.
export function highlightMatch(text, query) {
  const source = String(text || "");
  const needle = normalizeLibraryText(query);
  if (!needle) return [{ text: source, match: false }];
  const variants = { ا: "[اأإآٱ]", ه: "[هة]", ي: "[يى]" };
  const words = needle.split(" ").map((word) => [...word].map((char) => {
    if (/\d/.test(char)) return "[" + char + "٠١٢٣٤٥٦٧٨٩"[char] + "۰۱۲۳۴۵۶۷۸۹"[char] + "]";
    return variants[char] || char.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  }).join("[ً-ٰٟـ]*"));
  return source.split(new RegExp("(" + words.join("|") + ")", "giu"))
    .map((part, index) => ({ text: part, match: index % 2 === 1 }));
}

export function validPage(value, total, fallback = 1) {
  const page = Number(normalizeLibraryText(value));
  return Number.isInteger(page) && page > 0 && page <= total ? page : fallback;
}

export function initialPage(requested, progress, total) {
  const saved = progress?.versionChanged ? 1 : validPage(progress?.currentPage, total);
  return validPage(requested, total, saved);
}

export function formatOf(item) {
  return item.fileName.split(".").pop().toLowerCase();
}

export function resourceLink(id, page, version) {
  const params = new URLSearchParams({ resource: id });
  if (page) params.set("page", page);
  if (version) params.set("v", version);
  return "/library?" + params;
}

export function calculateReadingPercentage(highestPage, totalPages) {
  const total = Number(totalPages);
  const highest = Number(highestPage);
  if (!Number.isInteger(total) || total < 1 || !Number.isFinite(highest) || highest < 1) return 0;
  return Math.round(Math.min(highest, total) / total * 100);
}
