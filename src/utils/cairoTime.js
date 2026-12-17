export const zone = "Africa/Cairo";
const dateFormat = new Intl.DateTimeFormat("sv-SE", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: zone, hourCycle: "h23", hour: "2-digit", minute: "2-digit" });
export const dayKey = (date = Date.now()) => dateFormat.format(new Date(date));
export const localTime = (date) => timeFormat.format(new Date(date));
export const localInput = (date) => date ? dayKey(date) + "T" + localTime(date) : "";
export const shift = (date, n) => new Date(Date.parse(date) + n * 86400000).toISOString().slice(0, 10);
export function fromInput(value) {
  if (!value) return null;
  const target = Date.parse(value + ":00Z");
  for (const offset of [-12, 12]) {
    const nearby = new Date(target + offset * 3600000);
    const candidate = new Date(target - (Date.parse(localInput(nearby) + ":00Z") - nearby));
    if (localInput(candidate) === value) return candidate.toISOString();
  }
  throw new Error("الساعة دي مش موجودة بتوقيت القاهرة. اختار وقت تاني.");
}

// Egypt advances the clock at midnight in spring. Use the first real hour
// for a calendar boundary, but keep rejecting missing times in user input.
export function startOfDay(year, month, day) {
  const date = new Date(Date.UTC(year, month - 1, day)).toISOString().slice(0, 10);
  try { return new Date(fromInput(date + "T00:00")); }
  catch { return new Date(fromInput(date + "T01:00")); }
}
