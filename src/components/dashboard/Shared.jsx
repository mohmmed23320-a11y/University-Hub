import { useEffect, useRef, useState } from "react";
import { message } from "../../utils/dashboard";

export function Icon({ name }) {
  return <i className={"bi bi-" + name} aria-hidden="true" />;
}
export function Empty({ children }) {
  return <div className="dh-empty">{children}</div>;
}
export function Retry({ retry, children }) {
  return <div role="alert" className="dh-empty">{children || "تعذّر تحميل القسم ده."}
    <button className="dh-link" onClick={retry}>إعادة المحاولة</button></div>;
}
export function Options({ values }) {
  return Object.entries(values).map(([value, label]) => <option key={value} value={value}>{label}</option>);
}
export function Reminder({ value, personal = false }) {
  const [lead, setLead] = useState(value);
  return <><label>التذكير
    <select value={lead} name="lead" onChange={(e) => setLead(e.target.value)}>
      {!personal && <option value="">حسب إعدادات الإشعارات</option>}
      <option value="-1">بدون تذكير</option>
      <option value="10">قبلها بـ 10 دقائق</option><option value="30">قبلها بنصف ساعة</option>
      <option value="60">قبلها بساعة</option><option value="1440">قبلها بيوم</option>
      <option value="custom">وقت مخصص</option>
      {value > 0 && ![10, 30, 60, 1440].includes(value) && <option value={value}>{value} دقيقة</option>}
    </select></label>
    {lead === "custom" && <label>عدد الدقائق قبل الموعد<input type="number" min="1" max="10080" name="custom" required /></label>}</>;
}
export function Dialog({ title, close, save, submit = "حفظ", danger, children }) {
  const dialog = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  async function onSubmit(event) {
    event.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await save(data);
      close();
    } catch (e) { setError(message(e)); setBusy(false); }
  }
  return <dialog className="dh-dialog" ref={dialog} aria-label={title} onCancel={(e) => { e.preventDefault(); if (!busy) close(); }}>
    <div className="dh-line"><h2>{title}</h2><button className="dh-icon dh-end" aria-label="إغلاق" disabled={busy} onClick={close}><Icon name="x-lg" /></button></div>
    <form onSubmit={onSubmit}>
      {children}
      {error && <p role="alert" className="dh-error">{error}</p>}
      <div className="dh-line"><button className={danger ? "dh-btn dh-danger" : "dh-btn"} disabled={busy}>{busy ? "جاري الحفظ…" : submit}</button>
        <button type="button" className="dh-link" disabled={busy} onClick={close}>إلغاء</button></div>
    </form>
  </dialog>;
}
