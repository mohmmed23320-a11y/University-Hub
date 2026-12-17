import { zone, fromInput, startOfDay, localInput } from "./cairoTime.js";
export const STUDY_TIME_ZONE = zone;

export function cairoDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: STUDY_TIME_ZONE,
    year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
}

export function cairoInputToIso(value) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value || "")) return "";
  try { return fromInput(value); }
  catch { return ""; }
}

export function cairoDateTimeInput(value) {
  const date = new Date(value);
  return Number.isFinite(+date) ? localInput(date) : "";
}

export function cairoDateKey(date = new Date()) {
  const { year, month, day } = cairoDateParts(date);
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function cairoDateStart(date = new Date()) {
  const { year, month, day } = cairoDateParts(date);
  return startOfDay(year, month, day);
}

export function getSaturdayWeek(value = new Date()) {
  const { year, month, day } = cairoDateParts(value);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const offset = (weekday - 6 + 7) % 7;
  const saturday = new Date(Date.UTC(year, month - 1, day - offset));
  const startParts = { year: saturday.getUTCFullYear(), month: saturday.getUTCMonth() + 1, day: saturday.getUTCDate() };
  const start = startOfDay(startParts.year, startParts.month, startParts.day);
  const next = new Date(saturday);
  next.setUTCDate(next.getUTCDate() + 7);
  const end = startOfDay(next.getUTCFullYear(), next.getUTCMonth() + 1, next.getUTCDate());
  const days = Array.from({ length: 7 }, (_, index) => {
    const item = new Date(saturday);
    item.setUTCDate(item.getUTCDate() + index);
    return startOfDay(item.getUTCFullYear(), item.getUTCMonth() + 1, item.getUTCDate());
  });
  return { start, end, days };
}

export function calculateProgress(completed, total) {
  if (!Number.isFinite(total) || total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((completed / total) * 100)));
}

export function getCountdown(value, now = Date.now()) {
  const delta = new Date(value).getTime() - now;
  if (!Number.isFinite(delta) || delta <= 0) return { past: true, days: 0, hours: 0, minutes: 0, within72Hours: false };
  const totalMinutes = Math.floor(delta / 60000);
  return {
    past: false,
    days: Math.floor(totalMinutes / 1440),
    hours: Math.floor((totalMinutes % 1440) / 60),
    minutes: totalMinutes % 60,
    within72Hours: delta <= 72 * 60 * 60 * 1000,
  };
}

export function getTimerRemaining(timer, now = Date.now()) {
  if (timer?.status !== "running" || !timer.endsAt) return Math.max(0, timer?.remainingSeconds || 0);
  return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
}
