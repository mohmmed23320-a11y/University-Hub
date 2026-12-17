import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from "react";
import { createStudySession, deleteStudySession, updateStudySession, updateStudySessionStatus } from "../../services/studyService";
import { cairoDateStart, cairoDateTimeInput, cairoInputToIso, getSaturdayWeek } from "../../utils/studyCalculations";
import { useStudyClock } from "../../hooks/useStudyClock";

const blankForm = () => ({ title: "", description: "", subjectId: "", customTopic: "", scheduledAt: cairoDateTimeInput(new Date()), durationMinutes: 50, priority: "Medium" });
const statuses = { Planned: "لم تبدأ", "In Progress": "قيد التنفيذ", Completed: "مكتملة" };
const priorities = { High: "عالية", Medium: "متوسطة", Low: "منخفضة" };
const dayNames = ["السبت", "الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

const StudyPlanner = forwardRef(function StudyPlanner({ sessions, subjects, loading, onChanged }, ref) {
  const [form, setForm] = useState(blankForm);
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const submitLock = useRef(false);
  const [error, setError] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [view, setView] = useState("week");
  const [weekOffset, setWeekOffset] = useState(0);
  const now = useStudyClock(true, 60000);

  const week = useMemo(() => getSaturdayWeek(new Date(now + weekOffset * 7 * 86400000)), [now, weekOffset]);
  const todayStartTimestamp = cairoDateStart(new Date(now)).getTime();
  const tomorrowStartTimestamp = cairoDateStart(new Date(todayStartTimestamp + 36 * 60 * 60 * 1000)).getTime();
  const dateFormatter = useMemo(() => new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short", timeZone: "Africa/Cairo" }), []);
  const filtered = useMemo(() => sessions.filter((session) => {
    const time = new Date(session.scheduledAt).getTime();
    if (filterSubject && session.subject?._id !== filterSubject) return false;
    if (filterStatus && session.status !== filterStatus) return false;
    if (filterDate && cairoDateTimeInput(session.scheduledAt).slice(0, 10) !== filterDate) return false;
    if (view === "today") return time >= todayStartTimestamp && time < tomorrowStartTimestamp;
    if (view === "upcoming") return time > now && session.status !== "Completed";
    if (view === "overdue") return time < now && session.status !== "Completed";
    return time >= week.start && time < week.end;
  }), [sessions, filterSubject, filterStatus, filterDate, view, week, now, todayStartTimestamp, tomorrowStartTimestamp]);

  const beginCreate = useCallback(() => {
    setEditingId(""); setForm(blankForm()); setError(""); setShowForm(true);
  }, []);
  const beginEdit = (session) => {
    setEditingId(session._id);
    setForm({
      title: session.title, description: session.description || "",
      subjectId: session.subject?._id || "", customTopic: session.customTopic || "",
      scheduledAt: cairoDateTimeInput(session.scheduledAt), durationMinutes: session.durationMinutes,
      priority: session.priority,
    });
    setError(""); setShowForm(true);
  };
  useImperativeHandle(ref, () => ({ openCreate: beginCreate }), [beginCreate]);
  const save = async (event) => {
    event.preventDefault();
    if (submitLock.current) return;
    setError("");
    if (!form.subjectId && !form.customTopic.trim()) {
      setError("اختار مادة أو اكتب موضوع المذاكرة."); return;
    }
    const scheduledAt = cairoInputToIso(form.scheduledAt);
    if (!scheduledAt) { setError("اختار تاريخ ووقت صحيحين بتوقيت القاهرة."); return; }
    const payload = { ...form, subjectId: form.subjectId || "", customTopic: form.subjectId ? "" : form.customTopic.trim(), scheduledAt, durationMinutes: Number(form.durationMinutes) };
    submitLock.current = true;
    try {
      setSaving(true);
      if (editingId) await updateStudySession(editingId, payload);
      else await createStudySession(payload);
      setShowForm(false); setEditingId(""); setForm(blankForm()); onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "تعذر حفظ جلسة المذاكرة. راجع اتصالك وحاول تاني.");
    } finally { submitLock.current = false; setSaving(false); }
  };
  const changeStatus = async (session, status) => {
    try { await updateStudySessionStatus(session._id, status); onChanged?.(); }
    catch (requestError) { setError(requestError.response?.data?.message || "تعذر تحديث حالة الجلسة."); }
  };
  const remove = async (session) => {
    if (!window.confirm(`متأكد إنك عايز تمسح جلسة «${session.title}»؟`)) return;
    try { await deleteStudySession(session._id); onChanged?.(); }
    catch (requestError) { setError(requestError.response?.data?.message || "تعذر حذف الجلسة."); }
  };

  const sessionsForDay = (date, index) => {
    const end = index === 6 ? week.end : week.days[index + 1];
    return filtered.filter((item) => new Date(item.scheduledAt) >= date && new Date(item.scheduledAt) < end).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));
  };
  const list = view === "week" ? null : [...filtered].sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  return (
    <section className="study-panel" id="study-planner">
      <div className="study-section-heading">
        <div><span className="study-eyebrow">خطتك الشخصية</span><h2>مخطط المذاكرة</h2></div>
        <button type="button" className="btn study-primary-btn" onClick={beginCreate}><i className="bi bi-plus-lg ms-1" />جلسة جديدة</button>
      </div>

      {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
      {showForm && (
        <form className="study-form mb-4" onSubmit={save}>
          <div className="study-form-heading"><h3>{editingId ? "تعديل الجلسة" : "جلسة مذاكرة جديدة"}</h3><button type="button" className="btn-close" aria-label="إغلاق" onClick={() => setShowForm(false)} /></div>
          <div className="row g-3">
            <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-session-title">عنوان الجلسة</label><input id="study-session-title" className="form-control" maxLength="140" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-session-subject">المادة</label><select id="study-session-subject" className="form-select" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, customTopic: "" })}><option value="">موضوع مخصص</option>{subjects.map((subject) => <option key={subject._id} value={subject._id}>{subject.name}{subject.code ? ` · ${subject.code}` : ""}</option>)}</select></div>
            {!form.subjectId && <div className="col-12"><label className="form-label" htmlFor="study-custom-topic">موضوع المذاكرة</label><input id="study-custom-topic" className="form-control" maxLength="120" required value={form.customTopic} onChange={(e) => setForm({ ...form, customTopic: e.target.value })} placeholder="مثال: مراجعة الاتزان الكيميائي" /></div>}
            <div className="col-12"><label className="form-label" htmlFor="study-session-description">وصف اختياري</label><textarea id="study-session-description" className="form-control" rows="2" maxLength="1000" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="col-12 col-md-4"><label className="form-label" htmlFor="study-session-date">التاريخ والوقت (القاهرة)</label><input id="study-session-date" className="form-control" type="datetime-local" required value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} /></div>
            <div className="col-6 col-md-4"><label className="form-label" htmlFor="study-session-duration">المدة بالدقائق</label><input id="study-session-duration" className="form-control" type="number" min="5" max="600" step="5" required value={form.durationMinutes} onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })} /></div>
            <div className="col-6 col-md-4"><label className="form-label" htmlFor="study-session-priority">الأولوية</label><select id="study-session-priority" className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option value="High">عالية</option><option value="Medium">متوسطة</option><option value="Low">منخفضة</option></select></div>
          </div>
          <div className="d-flex gap-2 mt-3"><button className="btn study-primary-btn" disabled={saving}>{saving ? "جاري الحفظ…" : "حفظ الجلسة"}</button><button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>إلغاء</button></div>
        </form>
      )}

      <div className="study-filters">
        <label><span className="visually-hidden">فلترة حسب المادة</span><select className="form-select" value={filterSubject} onChange={(e) => setFilterSubject(e.target.value)}><option value="">كل المواد</option>{subjects.map((subject) => <option key={subject._id} value={subject._id}>{subject.name}</option>)}</select></label>
        <label><span className="visually-hidden">فلترة حسب الحالة</span><select className="form-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}><option value="">كل الحالات</option>{Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label><span className="visually-hidden">فلترة حسب التاريخ</span><input className="form-control" type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} /></label>
      </div>

      <div className="study-planner-toolbar">
        <div className="study-view-tabs" role="group" aria-label="طريقة عرض الجلسات">
          {[ ["week", "الأسبوع"], ["today", "النهارده"], ["upcoming", "القادمة"], ["overdue", "المتأخرة"] ].map(([value, label]) => <button type="button" key={value} className={view === value ? "active" : ""} onClick={() => setView(value)}>{label}</button>)}
        </div>
        {view === "week" && <div className="study-week-nav"><button type="button" className="btn btn-sm btn-outline-secondary" aria-label="الأسبوع السابق" onClick={() => setWeekOffset((offset) => offset - 1)}><i className="bi bi-chevron-right" /></button><strong>{dateFormatter.format(week.start)} — {dateFormatter.format(new Date(week.end.getTime() - 1))}</strong><button type="button" className="btn btn-sm btn-outline-secondary" aria-label="الأسبوع التالي" onClick={() => setWeekOffset((offset) => offset + 1)}><i className="bi bi-chevron-left" /></button></div>}
      </div>

      {loading ? <div className="study-empty"><span className="spinner-border spinner-border-sm text-info" /> جاري تحميل الجلسات…</div> : view === "week" ? (
        <div className="study-week-grid">
          {week.days.map((date, index) => {
            const daySessions = sessionsForDay(date, index);
            return <article className="study-day-column" key={date.toISOString()}><h3>{dayNames[index]} <small>{dateFormatter.format(date)}</small></h3>{daySessions.length ? daySessions.map((session) => <SessionCard key={session._id} session={session} onEdit={beginEdit} onRemove={remove} onStatus={changeStatus} />) : <p className="study-day-empty">لا توجد جلسات</p>}</article>;
          })}
        </div>
      ) : list.length ? <div className="study-session-list">{list.map((session) => <SessionCard key={session._id} session={session} onEdit={beginEdit} onRemove={remove} onStatus={changeStatus} />)}</div> : <div className="study-empty"><i className="bi bi-calendar2-week" /><p>مفيش جلسات في العرض ده. تقدر تضيف خطة جديدة في أي وقت.</p></div>}
    </section>
  );
});

function SessionCard({ session, onEdit, onRemove, onStatus }) {
  const isCompleted = session.status === "Completed";
  return <article className={`study-session-card ${isCompleted ? "is-completed" : ""}`}>
    <div className="study-session-card-top"><span className={`study-priority study-priority-${session.priority.toLowerCase()}`}>{priorities[session.priority]}</span><span className={`study-status study-status-${session.status.toLowerCase().replace(" ", "-")}`}>{statuses[session.status]}</span></div>
    <h4>{session.title}</h4><p>{session.subject?.name || session.customTopic} · {new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }).format(new Date(session.scheduledAt))}</p>
    <small>{new Intl.NumberFormat("ar-EG").format(session.durationMinutes)} دقيقة</small>
    <div className="study-session-actions">
      <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onStatus(session, isCompleted ? "Planned" : session.status === "Planned" ? "In Progress" : "Completed")}>{isCompleted ? "إعادة فتح" : session.status === "Planned" ? "ابدأ" : "تمت"}</button>
      <button type="button" className="btn btn-sm btn-outline-secondary" aria-label="تعديل الجلسة" onClick={() => onEdit(session)}><i className="bi bi-pencil" /></button>
      <button type="button" className="btn btn-sm btn-outline-danger" aria-label="حذف الجلسة" onClick={() => onRemove(session)}><i className="bi bi-trash" /></button>
    </div>
  </article>;
}

export default StudyPlanner;
