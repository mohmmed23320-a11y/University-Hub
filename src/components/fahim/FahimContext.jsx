import { useState } from "react";
import { indexState, modes } from "../../utils/fahim";
import FahimDialog from "./FahimDialog";

const settings = [
  ["language", "لغة الرد", { egyptian: "العربية المصرية", arabic: "العربية الفصحى", english: "English" }],
  ["style", "طريقة الشرح", { simple: "شرح مبسط", detailed: "شرح تفصيلي", academic: "شرح أكاديمي", egyptian: "شرح بالمصري", steps: "شرح خطوة بخطوة" }],
  ["length", "طول الإجابة", { short: "مختصر", medium: "متوسط", long: "تفصيلي" }],
];

export function Preferences({ chat, close }) {
  const [prefs, setPrefs] = useState(chat.preferences);
  return (
    <FahimDialog title="تفضيلات فهيم" close={close}>
      <form onSubmit={async (event) => { event.preventDefault(); await chat.updatePreferences(prefs); close(); }}>
        {settings.map(([key, label, options]) => <label key={key}>{label}
          <select className="form-select" value={prefs[key]} onChange={(e) => setPrefs({ ...prefs, [key]: e.target.value })}>
            {Object.entries(options).map(([value, text]) => <option value={value} key={value}>{text}</option>)}
          </select>
        </label>)}
        {chat.usage && <small>متبقي {chat.usage.remaining} من {chat.usage.daily} طلب اليوم. بيتجدد الحد منتصف الليل بتوقيت القاهرة.</small>}
        <button className="fh-btn fh-primary">حفظ التفضيلات</button>
      </form>
    </FahimDialog>
  );
}

export default function FahimContext({ chat }) {
  const { context, catalog, start, busy, warning, active, changed } = chat;
  const { mode, resourceIds, subjectId, page } = context;
  const resources = catalog?.resources || [];
  const [picker, setPicker] = useState(false);
  const single = resources.find((r) => r._id === resourceIds[0]);
  function choose(next) {
    start(next, chat.draft);
  }

  return (
    <section className="fh-context" aria-label="مصدر الإجابة">
      <div className="fh-line">
        <i className="bi bi-layers" aria-hidden="true" />
        <select className="form-select" aria-label="نوع السؤال" disabled={busy} value={mode}
          onChange={(e) => choose({ mode: e.target.value, resourceIds: [] })}>
          {Object.entries(modes).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
        </select>
        {mode === "general" && <small>معرفة عامة من فهيم</small>}
        {mode === "subject" && <select aria-label="اختيار المادة" className="form-select fh-grow" disabled={busy}
          value={subjectId || ""} onChange={(e) => choose({ mode, resourceIds: [], subjectId: e.target.value })}>
          <option value="">اختار المادة</option>
          {catalog?.subjects.map((s) => <option key={s._id} value={s._id}>{s.name} · {s.code}</option>)}
        </select>}
        {mode === "resource" && <select aria-label="اختيار المحاضرة" className="form-select fh-grow" disabled={busy}
          value={single?._id || ""} onChange={(e) => choose({ mode, resourceIds: e.target.value ? [e.target.value] : [] })}>
          <option value="">اختار المحاضرة</option>
          {resources.map((item) => <option value={item._id} disabled={!item.ready} key={item._id}>
            {item.title} · {item.subject.name} {indexState(item)}
          </option>)}
        </select>}
        {mode === "multiple" && <button className="fh-btn fh-grow" disabled={busy} onClick={() => setPicker(true)}>
          {resourceIds.length ? resources.filter((r) => resourceIds.includes(r._id)).map((r) => r.title).join("، ") || "ملفات غير متاحة" : "اختار المحاضرات"}
        </button>}
        {page && <button className="fh-btn" disabled={busy} title="الرجوع للمحاضرة كاملة" onClick={() => choose({ mode, resourceIds })}>
          صفحة {page}<i className="bi bi-x" />
        </button>}
        {mode !== "general" && <button className="fh-btn" aria-label="تحديث المصادر" disabled={busy} onClick={chat.reload}><i className="bi bi-arrow-clockwise" /></button>}
      </div>
      {warning && <div className="fh-note" role="status">
        {warning}
        {(active?.warning || changed) && <button className="fh-btn" onClick={() => {
          chat.reload();
          const last = chat.turns.at(-1);
          start({ ...context, page: undefined }, last?.question || chat.draft, last?.action || "");
        }}>جهّز سؤال جديد</button>}
      </div>}
      {picker && <FahimDialog title="اختار من محاضرتين لـ 5" close={() => setPicker(false)}>
        <div className="fh-picker">
          {resources.map((r) => <label key={r._id}>
            <input type="checkbox" checked={resourceIds.includes(r._id)} disabled={!r.ready || (!resourceIds.includes(r._id) && resourceIds.length >= 5)}
              onChange={(e) => choose({ mode, resourceIds: e.target.checked ? [...resourceIds, r._id] : resourceIds.filter((id) => id !== r._id) })} />
            <span>{r.title}<small>{r.subject.name} {indexState(r)}</small></span>
          </label>)}
        </div>
        <button className="fh-btn fh-primary" onClick={() => setPicker(false)}>تم الاختيار ({resourceIds.length})</button>
      </FahimDialog>}
    </section>
  );
}
