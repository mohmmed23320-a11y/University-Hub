import { useMemo, useState } from "react";
import { GRADING_SCALE } from "../../config/gradingScale";
import { calculateEarnedCreditHours, calculateWeightedGpa, gradeForPercentage, simulateGpa } from "../../utils/academicCalculations";

const blankCourse = () => ({ name: "", creditHours: 2, grade: "", percentage: "" });
const number = (value) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value || 0);

function GradeSimulator({ overview }) {
  const [courses, setCourses] = useState([blankCourse()]);
  const [targetCgpa, setTargetCgpa] = useState(overview?.cumulativeGpa || 2);
  const [futureCreditHours, setFutureCreditHours] = useState(overview?.remainingGraduationHours || 0);
  const calculated = useMemo(() => courses.map((course) => {
    const grade = course.percentage !== "" ? gradeForPercentage(Number(course.percentage)) : GRADING_SCALE.find((item) => item.grade === course.grade) || null;
    return { ...course, gradeData: grade, passed: Boolean(grade && grade.grade !== "F"), subjectKey: course.name.trim().toLocaleLowerCase() };
  }), [courses]);
  const currentQualityPoints = overview?.qualityPoints || 0;
  const currentHours = overview?.gpaCreditHours || 0;
  const result = useMemo(() => simulateGpa({ currentQualityPoints, currentGpaHours: currentHours, futureCourses: calculated.filter((course) => course.gradeData).map((course) => ({ grade: course.gradeData.grade, creditHours: Number(course.creditHours) })), futureCreditHours: Number(futureCreditHours), targetCgpa }), [calculated, currentQualityPoints, currentHours, futureCreditHours, targetCgpa]);
  const futureSemester = useMemo(() => calculateWeightedGpa(calculated.filter((course) => course.gradeData).map((course) => ({ grade: course.gradeData.grade, creditHours: course.creditHours }))), [calculated]);
  const earnedPreview = calculateEarnedCreditHours(calculated.flatMap((course, index) => course.gradeData ? [{ subjectKey: course.subjectKey || `item-${index}`, creditHours: course.creditHours, status: "graded", passed: course.passed }] : []));
  const expectedPercentageRows = calculated.filter((course) => course.percentage !== "" && Number.isFinite(Number(course.percentage)));
  const expectedPercentageCredits = expectedPercentageRows.reduce((sum, course) => sum + Number(course.creditHours || 0), 0);
  const expectedPercentage = expectedPercentageCredits ? expectedPercentageRows.reduce((sum, course) => sum + Number(course.percentage) * Number(course.creditHours || 0), 0) / expectedPercentageCredits : null;
  const change = result.expectedGpa == null || overview?.cumulativeGpa == null ? null : result.expectedGpa - overview.cumulativeGpa;

  return <section className="academic-card" id="grade-simulator">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">محاكاة محلية لا تغيّر سجلك</span><h2>توقع نتيجتك</h2></div></div>
    <div className="academic-simulator-courses">{calculated.map((course, index) => <div className="academic-simulator-row" key={index}>
      <label>اسم المادة<input className="form-control" value={course.name} onChange={(e) => setCourses((current) => current.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} placeholder="اختياري" /></label>
      <label>ساعات<input className="form-control" type="number" min="0.25" step="0.25" value={course.creditHours} onChange={(e) => setCourses((current) => current.map((item, i) => i === index ? { ...item, creditHours: e.target.value } : item))} /></label>
      <label>التقدير المتوقع<select className="form-select" value={course.grade} onChange={(e) => setCourses((current) => current.map((item, i) => i === index ? { ...item, grade: e.target.value, percentage: "" } : item))}><option value="">اختياري</option>{GRADING_SCALE.map((item) => <option value={item.grade} key={item.grade}>{item.grade}</option>)}</select></label>
      <label>أو النسبة المتوقعة<input className="form-control" type="number" min="0" max="100" step="0.01" value={course.percentage} onChange={(e) => setCourses((current) => current.map((item, i) => i === index ? { ...item, percentage: e.target.value, grade: "" } : item))} /></label>
      <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => setCourses((current) => current.filter((_, i) => i !== index))} disabled={courses.length === 1}>إزالة</button>
      {course.gradeData && <small className="academic-course-preview">{course.gradeData.grade} · {course.gradeData.points.toFixed(1)} نقطة · {course.passed ? "اجتياز متوقع" : "عدم اجتياز متوقع"}</small>}
    </div>)}</div>
    <button type="button" className="btn btn-outline-info mt-2" onClick={() => setCourses((current) => [...current, blankCourse()])}>إضافة مقرر متوقع</button>
    <div className="academic-form-grid academic-target-settings"><label>المعدل التراكمي المستهدف<input className="form-control" type="number" min="0" max="4" step="0.01" value={targetCgpa} onChange={(e) => setTargetCgpa(e.target.value)} /></label><label>الساعات المستقبلية للحساب<input className="form-control" type="number" min="0" max="500" step="0.25" value={futureCreditHours} onChange={(e) => setFutureCreditHours(e.target.value)} /></label></div>
    <div className="academic-stat-grid academic-simulation-results">
      <div className="academic-card"><span>معدل المقررات المتوقعة</span><strong>{futureSemester.gpa == null ? "—" : number(futureSemester.gpa)}</strong></div>
      <div className="academic-card"><span>المعدل التراكمي المتوقع</span><strong>{result.expectedGpa == null ? "—" : number(result.expectedGpa)}</strong><small>{change == null ? "أدخل معدلًا حاليًا ودرجات متوقعة" : `التغيير ${change > 0 ? "+" : ""}${number(change)}`}</small></div>
      <div className="academic-card"><span>النسبة المتوقعة للدرجات المدخلة</span><strong>{expectedPercentage == null ? "—" : `${number(expectedPercentage)}٪`}</strong></div>
      <div className="academic-card"><span>ساعات اجتياز متوقعة</span><strong>{number(earnedPreview, 2)}</strong></div>
    </div>
    {result.requiredFutureGpa !== null && <p className={result.targetPossible ? "academic-footnote" : "academic-inline-warning"}>{result.targetPossible ? `متوسط النقاط المطلوب عبر ${number(result.targetHours)} ساعة: ${number(result.requiredFutureGpa)} من 4.` : `الهدف غير ممكن؛ هتحتاج متوسط ${number(result.requiredFutureGpa)} من 4 في الساعات المستقبلية المحددة.`}</p>}
    <p className="academic-footnote">المحاكاة مؤقتة على الصفحة فقط. الدرجات المتوقعة لا تُحفظ ولا تستبدل النتائج الفعلية.</p>
  </section>;
}

export default GradeSimulator;
