import { useEffect, useMemo, useState } from "react";
import { GRADING_SCALE } from "../../config/gradingScale";
import { calculateGradeFromMarks, calculateWeightedGpa } from "../../utils/academicCalculations";
import { getAcademicSubjects } from "../../services/academicService";

const currentAcademicYear = () => {
  const year = new Date().getFullYear();
  return new Date().getMonth() >= 6 ? `${year}/${year + 1}` : `${year - 1}/${year}`;
};
const blankRow = () => ({ subjectId: "", subjectName: "", subjectKey: "", creditHours: 2, obtainedMarks: "", maximumMarks: 100, finalMarks: "", finalMaximum: 70, grade: "" });
const number = (value) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value || 0);

function GPACalculator({ overview }) {
  const [academicYear, setAcademicYear] = useState(currentAcademicYear);
  const [academicLevel, setAcademicLevel] = useState(3);
  const [semester, setSemester] = useState("First");
  const [subjects, setSubjects] = useState([]);
  const [subjectError, setSubjectError] = useState("");
  const [method, setMethod] = useState("marks");
  const [rows, setRows] = useState([blankRow()]);

  useEffect(() => {
    let active = true;
    getAcademicSubjects(academicLevel, semester).then((result) => { if (active) { setSubjects(result.subjects || []); setSubjectError(""); } })
      .catch(() => { if (active) { setSubjects([]); setSubjectError("تعذر تحميل المواد المناسبة للمستوى والفصل المحددين."); } });
    return () => { active = false; };
  }, [academicLevel, semester]);

  const calculatedRows = useMemo(() => rows.map((row) => {
    if (method === "letter") {
      const selected = GRADING_SCALE.find((item) => item.grade === row.grade);
      return { ...row, selectedGrade: selected, gradePoints: selected?.points ?? null, percentage: null, finalExamVerified: false, qualityPoints: selected && Number(row.creditHours) > 0 ? selected.points * Number(row.creditHours) : null };
    }
    const obtained = row.obtainedMarks === "" ? null : Number(row.obtainedMarks);
    if (obtained === null) return { ...row, selectedGrade: null, gradePoints: null, percentage: null, finalExamVerified: false, qualityPoints: null };
    const result = calculateGradeFromMarks(obtained, row.maximumMarks, row.finalMarks, row.finalMaximum);
    if (result.error) return { ...row, selectedGrade: null, gradePoints: null, percentage: null, finalExamVerified: false, qualityPoints: null };
    return { ...row, selectedGrade: result.grade, gradePoints: result.grade?.points ?? null, percentage: result.percentage, finalExamVerified: result.finalExamVerified, qualityPoints: result.grade && Number(row.creditHours) > 0 ? result.grade.points * Number(row.creditHours) : null };
  }), [rows, method]);
  const gpa = useMemo(() => calculateWeightedGpa(calculatedRows.map((row) => ({ grade: row.selectedGrade?.grade, creditHours: row.creditHours }))), [calculatedRows]);
  const appendRow = () => setRows((current) => [...current, blankRow()]);
  const updateRow = (index, patch) => setRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));

  return <section className="academic-card" id="academic-calculator">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">حساب تجريبي لا يحفظ درجات</span><h2>حاسبة المعدل</h2></div><strong className="academic-gpa-preview">{gpa.gpa == null ? "—" : number(gpa.gpa)}</strong></div>
    <div className="academic-form-grid academic-period-fields">
      <label>السنة الدراسية<input className="form-control" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="2026/2027" /></label>
      <label>المستوى<select className="form-select" value={academicLevel} onChange={(e) => setAcademicLevel(Number(e.target.value))}>{[1, 2, 3, 4].map((level) => <option value={level} key={level}>{`المستوى ${level}`}</option>)}</select></label>
      <label>الفصل<select className="form-select" value={semester} onChange={(e) => setSemester(e.target.value)}><option value="First">الأول</option><option value="Second">الثاني</option><option value="Summer">الصيفي</option></select></label>
    </div>
    <div className="academic-method-switch" role="group" aria-label="طريقة إدخال الدرجة"><button type="button" className={method === "marks" ? "active" : ""} onClick={() => setMethod("marks")}>درجات فعلية</button><button type="button" className={method === "letter" ? "active" : ""} onClick={() => setMethod("letter")}>تقدير حرفي</button></div>
    {subjectError && <div className="academic-inline-warning" role="status">{subjectError} تقدر تدخل اسم المادة يدويًا.</div>}
    <div className="academic-calculator-rows">{calculatedRows.map((row, index) => <article className="academic-calculator-row" key={index}>
      <div className="academic-form-grid">
        <label>المادة<select className="form-select" value={row.subjectId} onChange={(e) => { const subject = subjects.find((item) => item._id === e.target.value); updateRow(index, { subjectId: e.target.value, subjectName: subject?.name || "", subjectKey: subject ? `subject:${subject._id}` : "", creditHours: subject?.credits || row.creditHours }); }}><option value="">مادة تاريخية / اكتب الاسم</option>{subjects.map((subject) => <option value={subject._id} key={subject._id}>{subject.name}</option>)}</select>{!row.subjectId && <input className="form-control mt-2" aria-label="اسم المادة التاريخية" placeholder="اسم المادة" value={row.subjectName} onChange={(e) => updateRow(index, { subjectName: e.target.value })} />}</label>
        <label>الساعات المعتمدة<input className="form-control" type="number" min="0.25" max="30" step="0.25" value={row.creditHours} onChange={(e) => updateRow(index, { creditHours: e.target.value })} /></label>
        {method === "marks" ? <><label>الدرجة المحصلة<input className="form-control" type="number" min="0" value={row.obtainedMarks} onChange={(e) => updateRow(index, { obtainedMarks: e.target.value })} /></label><label>الدرجة العظمى<input className="form-control" type="number" min="1" value={row.maximumMarks} onChange={(e) => updateRow(index, { maximumMarks: e.target.value })} /></label><label>درجة الفاينال<input className="form-control" type="number" min="0" value={row.finalMarks} onChange={(e) => updateRow(index, { finalMarks: e.target.value })} /></label><label>عظمى الفاينال<input className="form-control" type="number" min="0" value={row.finalMaximum} onChange={(e) => updateRow(index, { finalMaximum: e.target.value })} /></label></> : <label>التقدير<select className="form-select" value={row.grade} onChange={(e) => updateRow(index, { grade: e.target.value })}><option value="">اختار التقدير</option>{GRADING_SCALE.map((grade) => <option value={grade.grade} key={grade.grade}>{grade.grade} · {grade.points.toFixed(1)}</option>)}</select></label>}
      </div>
      <div className="academic-row-result"><span>{row.percentage == null ? "النسبة —" : `النسبة ${number(row.percentage)}٪`}</span><span>التقدير: {row.selectedGrade?.grade || "—"}</span><span>النقاط: {row.gradePoints == null ? "—" : number(row.gradePoints)}</span><span>النقاط الموزونة: {row.qualityPoints == null ? "—" : number(row.qualityPoints)}</span><span>{method === "marks" ? (row.finalExamVerified ? "شرط الفاينال متحقق" : "شرط الفاينال غير متحقق بعد") : "طريقة التقدير الحرفي لا تتحقق من شرط الفاينال"}</span></div>
      <button type="button" className="btn btn-sm btn-outline-danger mt-2" onClick={() => setRows((current) => current.filter((_, rowIndex) => rowIndex !== index))} disabled={rows.length === 1}>إزالة المادة</button>
    </article>)}</div>
    <div className="academic-calculator-footer"><button type="button" className="btn academic-primary-btn" onClick={appendRow}>إضافة مادة للحساب</button><div><span>المعدل المتوقع</span><strong>{gpa.gpa == null ? "—" : number(gpa.gpa)}</strong><small>{gpa.creditHours ? `${number(gpa.creditHours)} ساعة داخلة في الحساب` : "أدخل درجات وساعات صالحة"}</small></div></div>
    {overview?.cumulativeGpa != null && <p className="academic-footnote">المعدل التراكمي المسجل حاليًا: {number(overview.cumulativeGpa)}. الحاسبة هنا مستقلة ولا تغيّر نتائجك المحفوظة.</p>}
  </section>;
}

export default GPACalculator;
