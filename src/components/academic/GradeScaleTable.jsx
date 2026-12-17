import { GRADING_SCALE } from "../../config/gradingScale";

function GradeScaleTable() {
  return <section className="academic-card">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">إعدادات الحساب</span><h2>سلم التقديرات المعتمد للحاسبة</h2></div></div>
    <div className="table-responsive academic-table-wrap"><table className="table align-middle mb-0"><thead><tr><th>من النسبة</th><th>التقدير</th><th>النقاط</th><th>التقدير بالعربي</th></tr></thead>
      <tbody>{GRADING_SCALE.map((item, index) => <tr key={item.grade}><td>{item.minimumPercentage}٪{index === 0 ? " فأعلى" : ""}</td><td><span className="academic-grade-badge">{item.grade}</span></td><td>{item.points.toFixed(1)}</td><td>{item.arabic}</td></tr>)}</tbody>
    </table></div>
  </section>;
}

export default GradeScaleTable;
