import { useEffect } from "react";

const number = (value) => value == null ? "—" : new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value);

function AcademicReport({ user, overview, records = [] }) {
  useEffect(() => {
    const before = () => document.body.classList.add("academic-print-mode");
    const after = () => document.body.classList.remove("academic-print-mode");
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => { window.removeEventListener("beforeprint", before); window.removeEventListener("afterprint", after); after(); };
  }, []);
  const generated = new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Cairo" }).format(new Date());
  const ordered = [...records].sort((a, b) => String(a.academicYear).localeCompare(String(b.academicYear)) || a.academicLevel - b.academicLevel || String(a.semester).localeCompare(String(b.semester)) || a.subjectName.localeCompare(b.subjectName));
  return <>
    <section className="academic-card academic-report-action"><div><span className="academic-eyebrow">نسخة شخصية قابلة للطباعة</span><h2>تقرير أكاديمي PDF</h2><p>استخدم طباعة المتصفح ثم اختار «حفظ كـ PDF».</p></div><button type="button" className="btn academic-primary-btn" onClick={() => window.print()} disabled={!records.length}><i className="bi bi-printer ms-1" />طباعة / حفظ PDF</button></section>
    <article className="academic-print-area" dir="rtl">
      <header className="academic-print-header"><div className="academic-print-brand">University Hub</div><div><h1>تقرير أكاديمي شخصي</h1><p>جامعة الفيوم · كلية التربية</p></div></header>
      <div className="academic-print-identity"><div><span>الطالب</span><strong>{user?.name || "—"}</strong></div><div><span>القسم / التخصص</span><strong>{user?.department || "—"}</strong></div><div><span>الفصل الأحدث</span><strong>{overview?.currentPeriod ? `${overview.currentPeriod.academicYear} · ${overview.currentPeriod.semester}` : "—"}</strong></div><div><span>تاريخ الإنشاء</span><strong>{generated}</strong></div></div>
      <div className="academic-print-summary"><span>المعدل الفصلي: {number(overview?.currentSemesterGpa)}</span><span>المعدل التراكمي: {number(overview?.cumulativeGpa)}</span><span>نسبة الدرجات المسجلة: {overview?.totalPercentage == null ? "—" : `${number(overview.totalPercentage)}٪`}</span><span>الساعات المكتسبة: {number(overview?.earnedCreditHours)}</span></div>
      <table><thead><tr><th>السنة / المستوى / الفصل</th><th>المادة</th><th>الدرجات</th><th>التقدير</th><th>النقاط</th><th>الساعات</th></tr></thead><tbody>{ordered.map((record) => <tr key={record._id}><td>{record.academicYear} · {record.academicLevel} · {record.semester}</td><td>{record.subjectName}</td><td>{number(record.calculated?.obtainedMarks)} / {number(record.calculated?.maximumMarks)}</td><td>{record.calculated?.grade || "غير مكتملة"}</td><td>{number(record.calculated?.gradePoints)}</td><td>{number(record.creditHours)}</td></tr>)}</tbody></table>
      <p className="academic-print-disclaimer">هذا تقرير شخصي مبني على بيانات أدخلها المستخدم. لا يمثل بيان درجات رسميًا من جامعة الفيوم ولا شهادة أو إفادة جامعية.</p>
    </article>
  </>;
}

export default AcademicReport;
