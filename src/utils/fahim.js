export const modes = {
  general: "سؤال عام", resource: "محاضرة محددة", subject: "مادة كاملة", multiple: "محاضرات متعددة",
};
export const actions = {
  summary: "لخص المحاضرة", simplify: "اشرحلي ببساطة", definitions: "استخرج أهم التعريفات",
  laws: "استخرج أهم القوانين", points: "استخرج أهم النقاط", compare: "اعمل جدول مقارنة",
  explain: "اشرحلي الجزء ده", example: "اديني مثال", practice: "اختبر فهمي", review: "جهزلي مراجعة سريعة",
  page: "اشرح الصفحة الحالية",
};

export function quickActions(context, previous) {
  if (context.page) return ["page", "simplify", "explain", "example", "practice"];
  const choices = context.mode === "general" ? ["simplify", "example", "practice", "review"]
    : ["definitions", "laws", "points", "simplify", "explain", "example", "practice", "review"];
  if (context.mode === "resource") choices.unshift("summary");
  if (["multiple", "subject"].includes(context.mode)) choices.unshift("compare");
  if (previous && context.mode === "general") choices.push("explain");
  return choices;
}

export function fahimLink(item, action, page) {
  const params = new URLSearchParams({ resource: item._id, v: item.fileVersion || 1 });
  if (page) params.set("returnPage", page);
  if (action) params.set("action", action);
  if (action === "page") params.set("page", page);
  return "/fahim?" + params;
}

export function initialContext(params) {
  const id = params.get("resource");
  const page = Number(params.get("page"));
  return id ? { mode: "resource", resourceIds: [id], ...(Number.isInteger(page) && page > 0 ? { page } : {}) }
    : { mode: "general", resourceIds: [] };
}

export function contextWarning(context, catalog) {
  if (context.mode === "general") return "";
  if (!catalog) return "جاري تحميل المصادر…";
  if (!catalog.resources.length) return "مفيش ملفات PDF متاحة لفرقتك وقسمك حاليًا.";
  if (context.mode === "subject") {
    if (!context.subjectId) return "اختار مادة من القائمة.";
    if (!catalog.resources.some((r) => r.ready && r.subject._id === context.subjectId)) return "المادة دي مفيهاش ملفات مفهرسة جاهزة.";
    return "";
  }
  for (const id of context.resourceIds) {
    const item = catalog.resources.find((r) => r._id === id);
    if (!item) return "الملف اتحذف أو مبقاش متاح لحسابك.";
    if (!item.ready) return indexState(item);
  }
  if (!catalog.resources.some((r) => r.ready)) return "مفيش ملفات جاهزة للبحث. راجع حالة الفهرسة في القائمة.";
  if (!context.resourceIds.length) return "اختار محاضرة علشان نبدأ.";
  if (context.mode === "multiple" && context.resourceIds.length < 2) return "اختار محاضرتين على الأقل.";
  return "";
}

export function indexState(item) {
  if (item.ready) return "";
  if (item.indexingStatus === "failed") return "فهرسة الملف فشلت";
  if (["processing", "pending"].includes(item.indexingStatus)) return "جاري فهرسة الملف";
  return "النسخة الحالية غير مفهرسة";
}

const cairo = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit" });
export function dateGroup(row, now = new Date()) {
  if (row.pinned) return "المثبتة";
  const days = Math.round((Date.parse(cairo.format(now)) - Date.parse(cairo.format(new Date(row.updatedAt)))) / 86400000);
  return days <= 0 ? "اليوم" : days === 1 ? "أمس" : days < 7 ? "آخر 7 أيام" : "الأقدم";
}

export async function readEvents(stream, signal, onEvent) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let doneEvent;
  const stop = () => reader.cancel().catch(() => {});
  signal.addEventListener("abort", stop);
  try {
    while (true) {
      signal.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line);
        if (event.type === "error") throw Object.assign(new Error(event.message), { status: event.status });
        if (event.type === "done") doneEvent = event.turn;
        else onEvent(event);
      }
    }
    signal.throwIfAborted();
    if (!doneEvent) throw new Error("الاتصال اتقطع قبل اكتمال الرد. جرّب تاني.");
    return doneEvent;
  } finally {
    signal.removeEventListener("abort", stop);
    reader.releaseLock();
  }
}
