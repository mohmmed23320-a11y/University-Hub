import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from "react";
import { createStudyExam, deleteStudyExam, updateStudyExam } from "../../services/studyService";
import { cairoDateKey, cairoDateTimeInput, cairoInputToIso, getCountdown } from "../../utils/studyCalculations";
import { useStudyClock } from "../../hooks/useStudyClock";

const examTypeLabels = { Quiz: "اختبار قصير", Midterm: "منتصف الفصل", Final: "نهائي", Practical: "عملي", Oral: "شفوي", Other: "أخرى" };
const newExam = () => ({ title: "", subjectId: "", customTopic: "", examAt: cairoDateTimeInput(new Date()), examType: "Other", location: "", notes: "" });

const ExamCountdown = forwardRef(function ExamCountdown({ exams, subjects, onChanged }, ref) {
  const [form, setForm] = useState(newExam);
  const [editingId, setEditingId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const submitLock = useRef(false);
  const [error, setError] = useState("");
  const now = useStudyClock(true, 60000);

  const openNew = useCallback(() => { setEditingId(""); setForm(newExam()); setError(""); setShowForm(true); }, []);
  useImperativeHandle(ref, () => ({ openCreate: openNew }), [openNew]);
  const openEdit = (exam) => {
    setEditingId(exam._id);
    setForm({ title: exam.title, subjectId: exam.subject?._id || "", customTopic: exam.customTopic || "", examAt: cairoDateTimeInput(exam.examAt), examType: exam.examType, location: exam.location || "", notes: exam.notes || "" });
    setError(""); setShowForm(true);
  };
  const submit = async (event) => {
    event.preventDefault();
    if (submitLock.current) return;
    if (!form.subjectId && !form.customTopic.trim()) { setError("اختار مادة أو اكتب موضوع الامتحان."); return; }
    const examAt = cairoInputToIso(form.examAt);
    if (!examAt) { setError("اختار تاريخ ووقت صحيحين بتوقيت القاهرة."); return; }
    const payload = { ...form, subjectId: form.subjectId || "", customTopic: form.subjectId ? "" : form.customTopic.trim(), examAt };
    submitLock.current = true;
    try {
      setSaving(true); setError("");
      if (editingId) await updateStudyExam(editingId, payload);
      else await createStudyExam(payload);
      setShowForm(false); setEditingId(""); setForm(newExam()); onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "تعذر حفظ الامتحان. بياناتك لسه موجودة في النموذج.");
    } finally { submitLock.current = false; setSaving(false); }
  };
  const remove = async (exam) => {
    if (!window.confirm(`متأكد إنك عايز تمسح امتحان «${exam.title}»؟`)) return;
    try { await deleteStudyExam(exam._id); onChanged?.(); }
    catch (requestError) { setError(requestError.response?.data?.message || "تعذر حذف الامتحان."); }
  };

  const sortedExams = [...exams].sort((a, b) => new Date(a.examAt) - new Date(b.examAt));
  const upcoming = sortedExams.filter((exam) => new Date(exam.examAt).getTime() > now);
  const past = sortedExams.filter((exam) => new Date(exam.examAt).getTime() <= now);

  return <section className="study-panel" id="study-exams">
    <div className="study-section-heading"><div><span className="study-eyebrow">استعد بدري</span><h2>امتحاناتي</h2></div><button type="button" className="btn study-primary-btn" onClick={openNew}><i className="bi bi-plus-lg ms-1" />إضافة امتحان</button></div>
    {error && <div className="alert alert-danger py-2" role="alert">{error}</div>}
    {showForm && <form className="study-form mb-4" onSubmit={submit}>
      <div className="study-form-heading"><h3>{editingId ? "تعديل الامتحان" : "امتحان جديد"}</h3><button type="button" className="btn-close" aria-label="إغلاق" onClick={() => setShowForm(false)} /></div>
      <div className="row g-3">
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-exam-title">اسم الامتحان</label><input id="study-exam-title" className="form-control" maxLength="140" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-exam-subject">المادة</label><select id="study-exam-subject" className="form-select" value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value, customTopic: "" })}><option value="">موضوع مخصص</option>{subjects.map((subject) => <option value={subject._id} key={subject._id}>{subject.name}</option>)}</select></div>
        {!form.subjectId && <div className="col-12"><label className="form-label" htmlFor="study-exam-topic">موضوع الامتحان</label><input id="study-exam-topic" className="form-control" maxLength="120" required value={form.customTopic} onChange={(e) => setForm({ ...form, customTopic: e.target.value })} /></div>}
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-exam-date">الموعد (القاهرة)</label><input id="study-exam-date" className="form-control" type="datetime-local" required value={form.examAt} onChange={(e) => setForm({ ...form, examAt: e.target.value })} /></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-exam-type">نوع الامتحان</label><select id="study-exam-type" className="form-select" value={form.examType} onChange={(e) => setForm({ ...form, examType: e.target.value })}>{Object.entries(examTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div className="col-12 col-md-6"><label className="form-label" htmlFor="study-exam-location">المكان (اختياري)</label><input id="study-exam-location" className="form-control" maxLength="160" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
        <div className="col-12"><label className="form-label" htmlFor="study-exam-notes">ملاحظات (اختياري)</label><textarea id="study-exam-notes" className="form-control" rows="2" maxLength="1000" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
      </div>
      <div className="d-flex gap-2 mt-3"><button className="btn study-primary-btn" disabled={saving}>{saving ? "جاري الحفظ…" : "حفظ الامتحان"}</button><button type="button" className="btn btn-outline-secondary" onClick={() => setShowForm(false)}>إلغاء</button></div>
    </form>}
    {upcoming.length ? <div className="study-exam-grid">{upcoming.map((exam) => <ExamCard key={exam._id} exam={exam} now={now} onEdit={openEdit} onRemove={remove} />)}</div> : <div className="study-empty"><i className="bi bi-calendar2-heart" /><p>مفيش امتحانات جاية مضافة. سجّل مواعيدك عشان تتابع العد التنازلي.</p></div>}
    {past.length > 0 && <details className="study-past-exams mt-3"><summary>امتحانات سابقة ({new Intl.NumberFormat("ar-EG").format(past.length)})</summary><div className="study-exam-grid mt-3">{past.map((exam) => <ExamCard key={exam._id} exam={exam} now={now} onEdit={openEdit} onRemove={remove} past />)}</div></details>}
  </section>;
});

function ExamCard({ exam, now, onEdit, onRemove, past = false }) {
  const countdown = getCountdown(exam.examAt, now);
  const isToday = !past && cairoDateKey(new Date(exam.examAt)) === cairoDateKey(new Date(now));
  const time = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" }).format(new Date(exam.examAt));
  return <article className={`study-exam-card ${countdown.within72Hours && !past ? "is-soon" : ""}`}>
    <div className="study-exam-card-top"><span className="study-exam-type">{examTypeLabels[exam.examType] || examTypeLabels.Other}</span>{countdown.within72Hours && !past && <span className="study-urgent-badge">قريب</span>}</div>
    <h3>{exam.title}</h3><p>{exam.subject?.name || exam.customTopic}</p>
    <small><i className="bi bi-calendar3 ms-1" />{time}{exam.location ? ` · ${exam.location}` : ""}</small>
    {past ? <div className="study-countdown-past">انتهى موعد الامتحان</div> : <div className={`study-countdown ${isToday ? "is-today" : ""}`} aria-label="الوقت المتبقي للامتحان">
      {isToday && <strong className="study-today-exam-label">امتحان النهارده</strong>}
      <div><strong>{countdown.days}</strong><span>يوم</span></div><div><strong>{countdown.hours}</strong><span>ساعة</span></div><div><strong>{countdown.minutes}</strong><span>دقيقة</span></div>
    </div>}
    {exam.notes && <p className="study-exam-notes">{exam.notes}</p>}
    <div className="study-session-actions"><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onEdit(exam)}>تعديل</button><button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onRemove(exam)}>حذف</button></div>
  </article>;
}

export default ExamCountdown;
