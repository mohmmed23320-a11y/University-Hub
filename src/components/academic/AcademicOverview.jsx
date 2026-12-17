import GraduationProgress from "./GraduationProgress";

const number = (value, digits = 2) => value == null ? "—" : new Intl.NumberFormat("ar-EG", { maximumFractionDigits: digits }).format(value);

function AcademicOverview({ user, overview }) {
  const gpa = overview?.cumulativeGpa;
  const progress = Math.max(0, Math.min(100, (gpa || 0) / 4 * 100));
  return <section className="academic-overview" aria-label="نظرة عامة أكاديمية">
    <header className="academic-hero academic-card"><div><span className="academic-eyebrow">متابعة شخصية لنتائجك</span><h1>أهلاً يا {user?.name?.trim().split(/\s+/)[0] || "طالبنا"}</h1><p>سجّل درجاتك، افهم حساباتك، وخطط للنتيجة اللي تستهدفها.</p></div>
      <div className="academic-gpa-ring" style={{ "--academic-gpa-progress": `${progress}%` }} aria-label={`المعدل التراكمي ${number(gpa)} من 4`}><span>المعدل التراكمي</span><strong>{number(gpa)}</strong><small>من 4.00</small></div>
    </header>
    {overview?.estimated && <div className="academic-alert" role="status">الحساب تقديري حاليًا. راجع الحالات غير المكتملة أو المكررة واختر طريقة التعامل المناسبة.</div>}
    <div className="academic-stat-grid">
      <article className="academic-card"><span>معدل أحدث فصل مسجل</span><strong>{number(overview?.currentSemesterGpa)}</strong><small>{overview?.currentPeriod ? `${overview.currentPeriod.academicYear} · ${overview.currentPeriod.semester}` : "أضف نتيجة لعرض المعدل"}</small></article>
      <article className="academic-card"><span>النسبة من الدرجات المدخلة</span><strong>{overview?.totalPercentage == null ? "—" : `${number(overview.totalPercentage, 2)}٪`}</strong><small>محسوبة من الدرجات الفعلية، مش من المعدل × 25</small></article>
      <article className="academic-card"><span>ساعات المحاولات</span><strong>{number(overview?.attemptedCreditHours)}</strong><small>تشمل محاولات المواد المسجلة</small></article>
      <article className="academic-card"><span>ساعات المعدل / المكتسبة</span><strong>{number(overview?.gpaCreditHours)} / {number(overview?.earnedCreditHours)}</strong><small>{number(overview?.passedSubjects, 0)} ناجحة · {number(overview?.failedSubjects, 0)} غير مجتازة</small></article>
    </div>
    <div className="academic-stat-grid academic-stat-grid--secondary">
      <article className="academic-card"><span>أفضل أداء مسجل</span><strong>{overview?.bestSubject || "—"}</strong></article>
      <article className="academic-card"><span>مادة تحتاج مراجعة</span><strong>{overview?.improvementSubject || "—"}</strong></article>
    </div>
    <GraduationProgress overview={overview} />
    <p className="academic-disclaimer">النتائج المدخلة شخصية وتقديرية ولا تعتبر بيان درجات رسميًا من الجامعة.</p>
  </section>;
}

export default AcademicOverview;
