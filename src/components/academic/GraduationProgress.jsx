const number = (value, digits = 1) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: digits }).format(value || 0);

function GraduationProgress({ overview }) {
  const percent = Math.min(100, overview?.graduationProgress || 0);
  return <section className="academic-card academic-graduation">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">تقدمك نحو متطلبات البرنامج</span><h2>التقدم نحو التخرج</h2></div><strong>{number(percent)}٪</strong></div>
    <div className="progress academic-progress" role="progressbar" aria-label="نسبة الساعات المكتسبة" aria-valuemin="0" aria-valuemax="100" aria-valuenow={percent}><div className="progress-bar" style={{ width: `${percent}%` }} /></div>
    <div className="academic-graduation-grid">
      <div><span>ساعات مكتسبة</span><strong>{number(overview?.earnedCreditHours, 2)} / {number(overview?.graduationCreditHours, 2)}</strong></div>
      <div><span>ساعات متبقية</span><strong>{number(overview?.remainingGraduationHours, 2)}</strong></div>
      <div><span>المعدل المطلوب</span><strong>{overview?.cumulativeGpa == null ? "—" : `${number(overview.cumulativeGpa, 2)} / ${number(overview.graduationCgpaRequirement, 2)}`}</strong></div>
      <div><span>متوسط الساعات المستقبلية المطلوب</span><strong>{overview?.requiredFutureGpa == null ? "—" : number(overview.requiredFutureGpa, 2)}</strong></div>
    </div>
    {overview?.requiredFutureGpaPossible === false && <p className="academic-inline-warning">تحقيق المعدل المطلوب غير ممكن حسابيًا بالساعات المتبقية وفق البيانات الحالية.</p>}
    <p className="academic-footnote">ده تقدير مبني على الساعات والمعدل المسجلين. قد توجد متطلبات جامعية أخرى للتخرج، والنتيجة مش إفادة أهلية رسمية.</p>
  </section>;
}

export default GraduationProgress;
