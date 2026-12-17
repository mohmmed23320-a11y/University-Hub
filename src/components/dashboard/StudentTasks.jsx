import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useNotifications } from "../../context/useNotifications";
import * as tasks from "../../services/taskService";
import { getAllSubjects } from "../../services/subjectService";
import { categories, groups, priorities, fromInput, localInput, taskGroup, dateLabel, timeLabel, message } from "../../utils/dashboard";
import { Dialog, Icon, Reminder, Options, Empty, Retry } from "./Shared";
import "../../styles/StudentHome.css";

function Editor({ row, subjects, refresh, close, feedback }) {
  async function save(data) {
    const { lead, custom, ...values } = data;
    const body = { ...values, title: data.title.trim(), dueDate: fromInput(data.dueDate),
      reminderMinutes: lead === "" ? null : Number(lead === "custom" ? custom : lead) };
    if (row.subject && body.subject === row.subject) delete body.subject;
    if (!body.title) throw Error("اكتب اسم المهمة.");
    if (!body.dueDate && body.reminderMinutes > 0) throw Error("حدد موعد للمهمة عشان نقدر نفكّرك.");
    if (row._id) await tasks.updateTask(row._id, body);
    else await tasks.createTask(body);
    feedback(row._id ? "تم تعديل المهمة" : "تمت إضافة مهمة جديدة", body.title);
    refresh();
  }
  return <Dialog title={row._id ? "تعديل المهمة" : "أضف مهمة"} close={close} save={save} submit="حفظ المهمة">
    <label>اسم المهمة<input name="title" required maxLength={150} defaultValue={row.title} /></label>
    <div className="dh-fields">
      <label>المادة<select name="subject" defaultValue={row.subject || ""}><option value="">بدون مادة</option>
        {row.subject && !subjects.some((s) => s._id === row.subject) && <option value={row.subject}>المادة المسجلة</option>}
        {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></label>
      <label>نوع المهمة<select name="category" defaultValue={row.category || "study"}><Options values={categories} /></select></label>
      <label>الأولوية<select name="priority" defaultValue={row.priority || "Medium"}><Options values={priorities} /></select></label>
      <Reminder value={row.reminderMinutes ?? ""} />
    </div>
    <label>الموعد بتوقيت القاهرة<input type="datetime-local" name="dueDate" defaultValue={localInput(row.dueDate)} /></label>
    <label>وصف اختياري<textarea name="description" rows="2" maxLength="2000" defaultValue={row.description} /></label>
  </Dialog>;
}

export function TaskList({ rows, subjects = [], refresh, now, compact, initial }) {
  const { addNotification } = useNotifications();
  const feedback = (title, name) => addNotification({ title, message: name, type: "assignment", taskAction: true, link: "/tasks" });
  const [edit, setEdit] = useState(initial || null);
  const [remove, setRemove] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState("due");
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  async function change(row, status) {
    setBusy(row._id);
    setError("");
    try {
      await tasks.updateTask(row._id, { status });
      if (status === "Completed") feedback("تم إكمال المهمة", row.title);
      else if (row.status === "Completed") feedback("تمت إعادة فتح المهمة", row.title);
      await refresh();
    } catch (e) { setError(message(e)); }
    finally { setBusy(""); }
  }
  const types = (r) => r.type === "academic" ? "assignment" : r.category || "other";
  const selected = rows.filter((r) => (!priority || r.priority === priority) && (!kind || types(r) === kind) &&
    (r.title + " " + r.description).toLowerCase().includes(q.trim().toLowerCase()));
  selected.sort((a, b) => sort === "priority" ? Object.keys(priorities).indexOf(a.priority) - Object.keys(priorities).indexOf(b.priority) :
    sort === "new" ? Date.parse(b.createdAt) - Date.parse(a.createdAt) : (Date.parse(a.dueDate) || Infinity) - (Date.parse(b.dueDate) || Infinity));
  return <>
    <div className="dh-line dh-wrap dh-tools">
      <button className={compact ? "dh-link" : "dh-btn"} onClick={() => setEdit({})}><Icon name="plus-lg" /> أضف مهمة</button>
      {compact ? <Link className="dh-end" to="/tasks">كل المهام <Icon name="arrow-left" /></Link> : <>
        <input type="search" placeholder="ابحث عن مهمة" aria-label="بحث المهام" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="حالة المهمة" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">كل الحالات</option><Options values={groups} /></select>
        <select aria-label="فلتر النوع" value={kind} onChange={(e) => setKind(e.target.value)}><option value="">كل الأنواع</option><Options values={categories} /></select>
        <select aria-label="فلتر الأولوية" value={priority} onChange={(e) => setPriority(e.target.value)}><option value="">كل الأولويات</option><Options values={priorities} /></select>
        <select aria-label="ترتيب المهام" value={sort} onChange={(e) => setSort(e.target.value)}><option value="due">الأقرب موعدًا</option><option value="priority">الأعلى أولوية</option><option value="new">الأحدث</option></select>
      </>}
    </div>
    {error && <p className="dh-error" role="alert">{error}</p>}
    {Object.entries(groups).filter(([key]) => !filter || key === filter).map(([key, label]) => {
      const list = selected.filter((r) => taskGroup(r, now) === key);
      if (!list.length && !filter) return null;
      return <section key={key} className="dh-task-group">
        {!compact && <h3>{label} · {list.length}</h3>}
        {!list.length && <Empty>مفيش مهام هنا.</Empty>}
        {list.map((row) => {
          const done = row.status === "Completed";
          const subject = subjects.find((s) => s._id === row.subject);
          return <div className="dh-line dh-row" id={"task-" + row._id} key={row._id}>
            <input type="checkbox" aria-label={(done ? "إعادة فتح " : "إكمال ") + row.title} checked={done} disabled={!!busy}
              onChange={() => change(row, done ? "Pending" : "Completed")} />
            <div className="dh-fill"><strong className={done ? "dh-done" : ""}>{row.title}</strong>
              <small className={key === "overdue" ? "dh-error" : ""}>{key === "overdue" && "متأخرة · "}
                {row.dueDate ? dateLabel(row.dueDate) + "، " + timeLabel(row.dueDate) : "بدون موعد"}
                {" · "}{row.type === "academic" ? "تكليف من الإدارة" : categories[types(row)]}{subject && " · " + subject.name}
              </small>
              {!compact && row.description && <p>{row.description}</p>}
              {!compact && !done && <button className="dh-link" disabled={!!busy} onClick={() => change(row, row.status === "In Progress" ? "Pending" : "In Progress")}>
                {row.status === "In Progress" ? "قيد التنفيذ · إيقاف" : "ابدأ التنفيذ"}</button>}
            </div>
            <span className={"dh-tag dh-" + row.priority}>{priorities[row.priority]}</span>
            {!compact && row.type === "personal" && <div className="dh-line">
              <button aria-label={"تعديل " + row.title} className="dh-icon" onClick={() => setEdit(row)}><Icon name="pencil" /></button>
              <button aria-label={"حذف " + row.title} className="dh-icon" onClick={() => setRemove(row)}><Icon name="trash" /></button>
            </div>}
          </div>;
        })}
      </section>;
    })}
    {!selected.length && !filter && <Empty>مفيش مهام هنا. تقدر تضيف مهمة جديدة.</Empty>}
    {edit && <Editor feedback={feedback} row={edit} subjects={subjects} close={() => setEdit(null)} refresh={refresh} />}
    {remove && <Dialog title="حذف المهمة" danger submit="تأكيد الحذف" close={() => setRemove(null)}
      save={async () => { await tasks.deleteTask(remove._id); feedback("تم حذف المهمة", remove.title); refresh(); }}><p>تحب تحذف «{remove.title}»؟</p></Dialog>}
  </>;
}

export default function StudentTasks() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(Date.now);
  const [params] = useSearchParams();
  const refresh = useCallback(async () => {
    try {
      const [result, subjects] = await Promise.all([tasks.getMyTasks(), getAllSubjects().catch(() => null)]);
      setData({ rows: result.tasks, subjects: subjects?.subjects || subjects || [] });
      setError(subjects ? "" : "تعذّر تحميل المواد. تقدر تتابع مهامك وتعيد المحاولة.");
    } catch (e) { setError(message(e)); }
  }, []);
  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => { clearTimeout(timer); clearInterval(clock); };
  }, [refresh]);
  useEffect(() => {
    if (!data) return;
    if (params.get("task")) document.getElementById("task-" + params.get("task"))?.scrollIntoView({ block: "center" });
  }, [params, data]);
  return <div className="dh-root" dir="rtl"><section className="dh-card"><h1>مهامي وتكليفاتي</h1>
    {error && <Retry retry={refresh}>{error}</Retry>}
    {data ? <TaskList {...data} now={now} refresh={refresh} initial={params.has("new") ? {} : null} /> : !error && <div className="dh-skeleton" role="status">بنحمّل مهامك…</div>}
  </section></div>;
}
