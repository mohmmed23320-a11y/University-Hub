import { unzipSync, strFromU8 } from "fflate";

// Read only the main Word document / numbered slides, without external viewers.
export function readOfficeText(bytes) {
  let remaining = 8 * 1024 * 1024;
  const entries = unzipSync(bytes, {
    filter({ name, originalSize }) {
      if (!/^(word\/document|ppt\/slides\/slide\d+)\.xml$/.test(name)) return false;
      remaining -= originalSize;
      if (remaining < 0) throw new Error("Preview too large");
      return true;
    },
  });
  const parser = new DOMParser();
  const text = Object.keys(entries).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map((key) => {
    const xml = parser.parseFromString(strFromU8(entries[key]), "application/xml");
    return Array.from(xml.getElementsByTagNameNS("*", "p"), (p) => p.textContent.trim()).filter(Boolean).join("\n");
  }).join("\n\n").trim();
  if (!text) throw new Error("No readable text");
  return text;
}
