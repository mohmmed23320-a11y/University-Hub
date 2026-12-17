import { useEffect, useMemo, useState } from "react";
import { getAcademicSubjects } from "../../services/academicService";
import { ACADEMIC_RULES } from "../../config/gradingScale";

const currentAcademicYear = () => {
  const year = new Date().getFullYear();
  return new Date().getMonth() >= 6 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
};
const componentDefaults = (creditHours) => {
  const maximum = Number(creditHours || 2) * ACADEMIC_RULES.marksPerCreditHour;
  return [
    { key: "coursework", label: "أعمال الفصل", maximumMarks: maximum * 0.3, obtainedMarks: "" },
    { key: "practical", label: "عملي", maximumMarks: 0, obtainedMarks: "" },
    { key: "oral", label: "شفوي", maximumMarks: 0, obtainedMarks: "" },
    { key: "midterm", label: "ميدترم", maximumMarks: 0, obtainedMarks: "" },
    { key: "final", label: "الامتحان التحريري النهائي", maximumMarks: maximum * 0.7, obtainedMarks: "" },
  ];
};
const initialForm = () => ({ academicYear: currentAcademicYear(), academicLevel: 3, semester: "First", subjectId: "", subjectName: "", attemptNumber: 1, creditHours: 2, assessmentComponents: componentDefaults(2), status: "graded", gpaTreatment: "include", creditTreatment: "pending", notes: "" });
const formForRecord = (record) => record ? ({
  academicYear: record.academicYear, academicLevel: record.academicLevel, semester: record.semester,
  subjectId: record.subject?._id || record.subject || "", subjectName: record.subjectName || record.subject?.name || "",
  attemptNumber: record.attemptNumber || 1, creditHours: record.creditHours,
  assessmentComponents: (record.assessmentComponents || []).map((item) => ({ ...item, obtainedMarks: item.obtainedMarks ?? "" })),
  status: record.status, gpaTreatment: record.gpaTreatment || "pending", creditTreatment: record.creditTreatment || "pending", notes: record.notes || "",
}) : initialForm();

function GradeEditor({ open, record, onClose, onSaved }) {
  const [form, setForm] = useState(() => formForRecord(record));
  const [subjects, setSubjects] = useState([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const totalMaximum = useMemo(() => form.assessmentComponents.reduce((sum, item) => sum + Number(item.maximumMarks || 0), 0), [form.assessmentComponents]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    Promise.resolve().then(() => { if (active) setLoadingSubjects(true); return getAcademicSubjects(Number(form.academicLevel), form.semester); })
      .then((response) => { if (active) setSubjects(response.subjects || []); })
      .catch(() => { if (active) setSubjects([]); })
      .finally(() => { if (active) setLoadingSubjects(false); });
    return () => { active = false; };
  }, [open, form.academicLevel, form.semester]);

  if (!open) return null;

  const updateComponent = (key, property, value) => setForm((current) => ({ ...current, assessmentComponents: current.assessmentComponents.map((item) => item.key === key ? { ...item, [property]: value } : item) }));
  const changeCredits = (value) => {
    const credits = Number(value);
    setForm((current) => ({ ...current, creditHours: value, assessmentComponents: record ? current.assessmentComponents : componentDefaults(credits) }));
  };
  const save = async (event) => {
    event.preventDefault(); setError(""); setSaving(true);
    const payload = {
      ...form, academicLevel: Number(form.academicLevel), attemptNumber: Number(form.attemptNumber), creditHours: Number(form.creditHours),
      subjectId: form.subjectId || "", subjectName: form.subjectId ? (subjects.find((item) => item._id === form.subjectId)?.name || form.subjectName) : form.subjectName.trim(),
      assessmentComponents: form.assessmentComponents.map((item) => ({ ...item, maximumMarks: Number(item.maximumMarks), obtainedMarks: item.obtainedMarks === "" ? null : Number(item.obtainedMarks) })),
    };
    try { await onSaved(payload); onClose(); }
    catch (requestError) { setError(requestError.response?.data?.message || requestError.message || "تعذر حفظ النتيجة. البيانات فضلت موجودة؛ راجعها وحاول تاني."); }
    finally { setSaving(false); }
  };

  return <div className="academic-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) onClose(); }}>
    <section className="academic-modal" role="dialog" aria-modal="true" aria-labelledby="academic-grade-editor-title" dir="rtl">
      <div className="academic-section-heading"><div><span className="academic-eyebrow">سجل شخصي مستقل</span><h2 id="academic-grade-editor-title">{record ? "تعديل نتيجة" : "إضافة نتيجة"}</h2></div><button type="button" className="btn-close" aria-label="إغلاق" onClick={onClose} disabled={saving} /></div>
      <p className="academic-disclaimer">النتائج المدخلة شخصية وتقديرية ولا تعتبر بيان درجات رسميًا من الجامعة.</p>
      {error && <div className="academic-inline-warning" role="alert">{error}</div>}
      <form onSubmit={save}>
        <div className="academic-form-grid">
          <label>السنة الدراسية<input className="form-control" required maxLength="30" value={form.academicYear} onChange={(e) => setForm({ ...form, academicYear: e.target.value })} placeholder="2025/2026" /></label>
          <label>المستوى<select className="form-select" value={form.academicLevel} onChange={(e) => setForm({ ...form, academicLevel: Number(e.target.value) })}>{[1, 2, 3, 4].map((level) => <option key={level} value={level}>المستوى {level}</option>)}</select></label>
          <label>الفصل<select className="form-select" value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}><option value="First">الأول</option><option value="Second">الثاني</option><option value="Summer">الصيفي</option></select></label>
          <label>المادة<select className="form-select" value={form.subjectId} onChange={(e) => { const subject = subjects.find((item) => item._id === e.target.value); setForm({ ...form, subjectId: e.target.value, subjectName: subject?.name || "", creditHours: subject?.credits || form.creditHours, assessmentComponents: record ? form.assessmentComponents : componentDefaults(subject?.credits || form.creditHours) }); }}><option value="">مادة تاريخية مخصصة</option>{form.subjectId && !subjects.some((item) => item._id === form.subjectId) && <option value={form.subjectId}>{form.subjectName || record?.subject?.name || "المادة الحالية"}</option>}{subjects.map((subject) => <option key={subject._id} value={subject._id}>{subject.name} ({subject.code})</option>)}</select>{loadingSubjects && <small>جاري تحميل المواد...</small>}</label>
          {!form.subjectId && <label>اسم المادة التاريخية<input className="form-control" required maxLength="140" value={form.subjectName} onChange={(e) => setForm({ ...form, subjectName: e.target.value })} /></label>}
          <label>الساعات المعتمدة<input className="form-control" type="number" min="0.25" max="30" step="0.25" required value={form.creditHours} onChange={(e) => changeCredits(e.target.value)} /></label>
          <label>رقم المحاولة<input className="form-control" type="number" min="1" max="20" step="1" value={form.attemptNumber} onChange={(e) => setForm({ ...form, attemptNumber: e.target.value })} /></label>
          <label>حالة النتيجة<select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value, gpaTreatment: e.target.value === "graded" ? "include" : "pending", creditTreatment: "pending" })}><option value="graded">مكتملة</option><option value="in_progress">قيد الدراسة</option><option value="withdrawn">انسحاب</option><option value="incomplete">غير مكتملة</option><option value="transferred">محوّلة</option></select></label>
          {["withdrawn", "incomplete", "transferred"].includes(form.status) && <>
            <label>تأثير الحالة على المعدل (اختيارك)<select className="form-select" required value={form.gpaTreatment} onChange={(e) => setForm({ ...form, gpaTreatment: e.target.value })}><option value="pending">اختار المعاملة</option><option value="include">تدخل بدرجات مكتملة</option><option value="exclude">تُستبعد</option></select></label>
            <label>هل الساعات مكتسبة للتخرج؟ (اختيارك)<select className="form-select" required value={form.creditTreatment} onChange={(e) => setForm({ ...form, creditTreatment: e.target.value })}><option value="pending">اختار المعاملة</option><option value="earned">تُحسب مكتسبة</option><option value="unearned">لا تُحسب مكتسبة</option></select></label>
          </>}
        </div>
        <div className="academic-component-heading"><h3>مكونات التقييم</h3><span>المجموع {new Intl.NumberFormat("ar-EG").format(totalMaximum)} من {new Intl.NumberFormat("ar-EG").format(Number(form.creditHours) * ACADEMIC_RULES.marksPerCreditHour)} درجة (٥٠ درجة لكل ساعة)</span></div>
        <div className="academic-component-list">{form.assessmentComponents.map((item) => <div className="academic-component-row" key={item.key}>
          <strong>{item.label}</strong><label>الدرجة العظمى<input className="form-control" type="number" min="0" step="0.5" value={item.maximumMarks} onChange={(e) => updateComponent(item.key, "maximumMarks", e.target.value)} /></label><label>الدرجة المحصلة<input className="form-control" type="number" min="0" step="0.5" max={item.maximumMarks} value={item.obtainedMarks} onChange={(e) => updateComponent(item.key, "obtainedMarks", e.target.value)} /></label>
        </div>)}</div>
        <label className="academic-note-field">ملاحظات<textarea className="form-control" rows="2" maxLength="1500" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
        <div className="academic-modal-actions"><button className="btn academic-primary-btn" disabled={saving}>{saving ? "جاري الحفظ…" : "حفظ النتيجة"}</button><button type="button" className="btn btn-outline-secondary" onClick={onClose} disabled={saving}>إلغاء</button></div>
      </form>
    </section>
  </div>;
}

export default GradeEditor;
