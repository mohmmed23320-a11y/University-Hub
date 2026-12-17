import { dayKey, zone, shift } from "./cairoTime.js";
export { dayKey, zone, shift, localTime, localInput, fromInput } from "./cairoTime.js";
import { resourceLink } from "./librarySearch.js";

export const resume = (row) => row ? resourceLink(row._id, row.progress?.currentPage, row.fileVersion) : "/study";
export const semesters = { First: "الفصل الأول", Second: "الفصل الثاني", Summer: "الفصل الصيفي" };
const departments = { chemistry: "الكيمياء", physics: "الفيزياء", mathematics: "الرياضيات", biology: "الأحياء" };
const years = { "first year": "الفرقة الأولى", "second year": "الفرقة الثانية", "third year": "الفرقة الثالثة", "fourth year": "الفرقة الرابعة" };
export function affiliation(student) {
  return [departments[student.department?.toLowerCase()] || student.department, years[student.academicYear?.toLowerCase()] ||
    student.academicYear, semesters[student.semester] || student.semester].filter(Boolean).join(" · ");
}

export const widgets = {
  continue: ["كمل من حيث توقفت", "bookmark-check"], schedule: ["جدول النهارده", "calendar3-week"],
  tasks: ["مهامي وتكليفاتي", "check2-square"], goals: ["هدفك النهارده", "bullseye"],
  activity: ["نشاطك الدراسي", "bar-chart-line"], calendar: ["التقويم الدراسي", "calendar3"],
  resources: ["أحدث الملفات", "folder2-open"], academic: ["ملخصك الأكاديمي", "mortarboard"], quick: ["وصول سريع", "grid"],
};
export const categories = { study: "مذاكرة", assignment: "تكليف", project: "مشروع", review: "مراجعة", exam: "امتحان", other: "أخرى" };
export const priorities = { High: "عالية", Medium: "متوسطة", Low: "منخفضة" };
export const groups = { overdue: "متأخرة", today: "اليوم", upcoming: "القادمة", undated: "بدون موعد", completed: "المكتملة" };
export const dateLabel = (date, options = { day: "numeric", month: "short" }) =>
  new Date(date).toLocaleDateString("ar-EG", { timeZone: zone, ...options });
export const timeLabel = (date) => new Date(date).toLocaleTimeString("ar-EG", { timeZone: zone, hour: "numeric", minute: "2-digit" });
export function calendarRange(day, weekly) {
  const first = weekly ? day : day.slice(0, 7) + "-01";
  const start = shift(first, -((new Date(first).getUTCDay() + 1) % 7));
  const count = weekly ? 7 : Math.ceil((new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7), 0)).getUTCDate() +
    (Date.parse(first) - Date.parse(start)) / 86400000) / 7) * 7;
  return Array.from({ length: count }, (_, i) => shift(start, i));
}
export function taskGroup(item, now = Date.now()) {
  if (item.status === "Completed") return "completed";
  if (!item.dueDate) return "undated";
  if (Date.parse(item.dueDate) < +now) return "overdue";
  return dayKey(item.dueDate) === dayKey(now) ? "today" : "upcoming";
}
export function duration(n) {
  return n < 60 ? n + " د" : Math.floor(n / 60) + " س" + (n % 60 ? " و" + n % 60 + " د" : "");
}
export const percent = (done, total) => total ? Math.min(100, Math.floor(100 * done / total)) : 0;
export function reorder(list, index, delta) {
  const copy = [...list];
  if (index + delta >= 0 && index + delta < list.length) copy.splice(index + delta, 0, copy.splice(index, 1)[0]);
  return copy;
}
export function sessionState(row, now) {
  return Date.parse(row.endsAt) <= now ? "انتهت" : Date.parse(row.startsAt) <= now ? "جارية الآن" : "القادمة";
}
export const message = (error) => {
  const text = error.response?.data?.message || error.message;
  return /[ء-ي]/.test(text) ? text : "تعذّر حفظ أو تحميل البيانات. راجع الاتصال وحاول تاني.";
};
