import { useMemo, useState } from "react";
import { calculateFinalExamRequirement } from "../../utils/academicCalculations";

const targets = [{ label: "النجاح", percentage: 60 }, { label: "جيد", percentage: 70 }, { label: "جيد جدًا", percentage: 80 }, { label: "ممتاز", percentage: 93 }, { label: "A+", percentage: 97 }];
const number = (value) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value || 0);

function FinalExamCalculator() {
  const [courseMaximum, setCourseMaximum] = useState(100);
  const [obtainedMarks, setObtainedMarks] = useState(25);
  const [finalMaximum, setFinalMaximum] = useState(70);
  const [targetPercentage, setTargetPercentage] = useState(60);
  const [customTarget, setCustomTarget] = useState("");
  const result = useMemo(() => calculateFinalExamRequirement({ courseMaximum, obtainedMarks, finalMaximum, targetPercentage }), [courseMaximum, obtainedMarks, finalMaximum, targetPercentage]);
  const enteredValid = !result.error;
  const progress = enteredValid ? Math.min(100, Math.max(0, Number(obtainedMarks) / Number(courseMaximum) * 100)) : 0;

  return <section className="academic-card" id="final-exam-calculator">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">حاسبة مستقلة عن نتائجك المحفوظة</span><h2>محتاج أجيب كام في الفاينال؟</h2></div></div>
    <div className="academic-form-grid">
      <label>الدرجة العظمى للمقرر<input className="form-control" type="number" min="1" value={courseMaximum} onChange={(e) => setCourseMaximum(e.target.value)} /></label>
      <label>الدرجات اللي حصلت عليها<input className="form-control" type="number" min="0" value={obtainedMarks} onChange={(e) => setObtainedMarks(e.target.value)} /></label>
      <label>الدرجة العظمى للفاينال<input className="form-control" type="number" min="0" value={finalMaximum} onChange={(e) => setFinalMaximum(e.target.value)} /></label>
      <label>النسبة المستهدفة<input className="form-control" type="number" min="0" max="100" step="0.01" value={customTarget || targetPercentage} onChange={(e) => { setCustomTarget(e.target.value); setTargetPercentage(e.target.value); }} /></label>
    </div>
    <div className="academic-targets" role="group" aria-label="اختيار هدف سريع">{targets.map((target) => <button type="button" key={target.label} className={Number(targetPercentage) === target.percentage ? "active" : ""} onClick={() => { setCustomTarget(""); setTargetPercentage(target.percentage); }}>{target.label} · {target.percentage}٪</button>)}</div>
    {!enteredValid ? <div className="academic-inline-warning" role="alert">راجع الأرقام: الدرجة المحصلة والفاينال لازم يكونوا داخل الحدود المتاحة.</div> : <>
      <div className="academic-final-result" role="status">{result.possible ? <><span>الدرجة المطلوبة في الفاينال لتحقيق الهدف</span><strong>{number(result.requiredMarks)} / {number(finalMaximum)}</strong></> : <><span>الهدف ده غير ممكن حسابيًا</span><strong>أعلى نتيجة متاحة: {number(result.bestAchievablePercentage)}٪ · {result.bestAchievableGrade}</strong></>}</div>
      <div className="progress academic-progress" role="progressbar" aria-label="الدرجات المحصلة حتى الآن" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
      <p className="academic-footnote">الحساب يراعي الهدف الكلي وحد الفاينال الأدنى (٣٠٪ من عظمى الفاينال) من غير تقريب للدرجة المطلوبة.</p>
    </>}
  </section>;
}

export default FinalExamCalculator;
