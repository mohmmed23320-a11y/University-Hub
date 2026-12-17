import { useMemo, useState } from "react";

const number = (value) => value == null ? "—" : new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value);
const semesterName = { First: "الفصل الأول", Second: "الفصل الثاني", Summer: "الفصل الصيفي" };

function AcademicHistory({ history = [], onCreate, onEdit, onDelete, busyId = "" }) {
  const [yearFilter, setYearFilter] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("");
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState({});
  const years = [...new Set(history.map((item) => item.academicYear))].sort().reverse();
  const visible = useMemo(() => history.filter((period) => (!yearFilter || period.academicYear === yearFilter) && (!semesterFilter || period.semester === semesterFilter))
    .map((period) => ({ ...period, records: period.records.filter((record) => record.subjectName.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())) }))
    .filter((period) => period.records.length), [history, yearFilter, semesterFilter, search]);

  return <section className="academic-card" id="academic-history">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">سجل شخصي حسب الفصل</span><h2>السجل الأكاديمي</h2></div><button type="button" className="btn academic-primary-btn" onClick={onCreate}><i className="bi bi-plus-lg ms-1" />إضافة نتيجة</button></div>
    <div className="academic-history-filters"><label>السنة<select className="form-select" value={yearFilter} onChange={(e) => setYearFilter(e.target.value)}><option value="">كل السنوات</option>{years.map((year) => <option key={year}>{year}</option>)}</select></label><label>الفصل<select className="form-select" value={semesterFilter} onChange={(e) => setSemesterFilter(e.target.value)}><option value="">كل الفصول</option>{Object.entries(semesterName).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>بحث بالمادة<input className="form-control" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="اسم المادة" /></label></div>
    {!visible.length ? <div className="academic-empty"><i className="bi bi-journal-plus" /><p>{history.length ? "مفيش نتائج مطابقة للفلاتر دي." : "لسه مفيش نتائج مسجلة. ابدأ بإضافة درجاتك الشخصية."}</p><button type="button" className="btn btn-outline-info" onClick={onCreate}>إضافة أول نتيجة</button></div> : <div className="academic-period-list">{visible.map((period) => {
      const isOpen = expanded[period.key] ?? true;
      return <article className="academic-period" key={period.key}>
        <button type="button" className="academic-period-toggle" aria-expanded={isOpen} onClick={() => setExpanded((value) => ({ ...value, [period.key]: !isOpen }))}><span><strong>{period.academicYear}</strong><small>المستوى {number(period.academicLevel, 0)} · {semesterName[period.semester]}</small></span><span><b>معدل الفصل: {number(period.semesterGpa)}</b><b>التراكمي بعده: {number(period.cumulativeGpa)} {period.estimated && "· تقديري"}</b></span><i className={`bi bi-chevron-${isOpen ? "up" : "down"}`} /></button>
        {isOpen && <div className="table-responsive academic-table-wrap"><table className="table align-middle mb-0"><thead><tr><th>المادة</th><th>الدرجات</th><th>النسبة</th><th>التقدير</th><th>النقاط</th><th>الساعات</th><th>الحالة</th><th>إجراءات</th></tr></thead><tbody>{period.records.map((record) => <tr key={record._id}>
          <td><strong>{record.subjectName}</strong><small className="d-block text-muted">محاولة {number(record.attemptNumber, 0)}</small></td>
          <td>{number(record.calculated?.obtainedMarks)} / {number(record.calculated?.maximumMarks)}</td><td>{record.calculated?.percentage == null ? "—" : `${number(record.calculated.percentage)}٪`}</td>
          <td><span className={`academic-grade-badge ${record.calculated?.passed ? "is-pass" : record.calculated?.isComplete ? "is-fail" : ""}`}>{record.calculated?.grade || "غير مكتملة"}</span></td><td>{number(record.calculated?.gradePoints)}</td><td>{number(record.creditHours)}</td>
          <td>{record.status === "graded" ? (record.calculated?.passed ? "ناجح" : "غير مجتاز") : record.status === "in_progress" ? "قيد الدراسة" : record.status === "withdrawn" ? "انسحاب" : record.status === "incomplete" ? "غير مكتمل" : "محوّل"}{(record.gpaTreatment === "pending" || record.creditTreatment === "pending") && <small className="academic-pending-tag">· مراجعة مطلوبة</small>}</td>
          <td><div className="academic-row-actions"><button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onEdit(record)} aria-label={`تعديل ${record.subjectName}`}>تعديل</button><button type="button" className="btn btn-sm btn-outline-danger" disabled={busyId === record._id} onClick={() => { if (window.confirm(`متأكد إنك عايز تمسح نتيجة ${record.subjectName}؟`)) onDelete(record); }} aria-label={`حذف ${record.subjectName}`}>حذف</button></div></td>
        </tr>)}</tbody></table></div>}
      </article>;
    })}</div>}
  </section>;
}

export default AcademicHistory;
