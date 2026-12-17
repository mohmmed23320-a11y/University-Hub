import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const number = (value) => new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 }).format(value || 0);
const periodLabel = (item) => `${item.academicYear} · ${item.semester === "First" ? "أول" : item.semester === "Second" ? "تاني" : "صيفي"}`;
const EMPTY_HISTORY = Object.freeze([]);

function AcademicAnalytics({ statistics }) {
  const timeline = statistics?.history || EMPTY_HISTORY;
  const distribution = statistics?.gradeDistribution || [];
  const passedData = [{ name: "ناجح", value: statistics?.passedSubjects || 0 }, { name: "غير مجتاز", value: statistics?.failedSubjects || 0 }];
  const colors = ["#08b9f5", "#e5757d"];
  const insights = useMemo(() => {
    const items = [];
    const complete = timeline.filter((item) => item.semesterGpa !== null);
    if (complete.length >= 2) {
      const change = complete.at(-1).semesterGpa - complete.at(-2).semesterGpa;
      items.push(change >= 0 ? `معدل آخر فصل أعلى من الفصل السابق بمقدار ${number(change)} نقطة.` : `معدل آخر فصل أقل من الفصل السابق بمقدار ${number(Math.abs(change))} نقطة.`);
    }
    if (statistics?.failedSubjects) items.push(`عندك ${number(statistics.failedSubjects)} نتيجة غير مجتازة ضمن السجلات المختارة؛ راجعها قبل اعتماد الحساب.`);
    if (statistics?.earnedCreditHours) items.push(`اكتسبت ${number(statistics.earnedCreditHours)} ساعة من المواد المجتازة، بعد منع تكرار احتساب المادة.`);
    if (!items.length) items.push("أضف نتائج مكتملة عشان تظهر الاتجاهات والتحليلات الفعلية.");
    return items;
  }, [timeline, statistics]);

  return <section className="academic-card" id="academic-analytics">
    <div className="academic-section-heading"><div><span className="academic-eyebrow">قراءة وصفية من سجلاتك</span><h2>الإحصائيات والتحليلات</h2></div></div>
    {statistics?.estimated && <p className="academic-inline-warning">بعض السجلات غير مكتملة أو محتاجة اختيار معاملة؛ الرسوم المعروضة تخص البيانات اللي أمكن حسابها.</p>}
    {timeline.length ? <div className="academic-chart-grid">
      <article className="academic-chart-card"><h3>تطور المعدل الفصلي والتراكمي</h3><div className="academic-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={timeline.map((item) => ({ ...item, label: periodLabel(item) }))}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis domain={[0, 4]} /><Tooltip formatter={(value) => [number(value), "المعدل"]} /><Line type="monotone" dataKey="semesterGpa" name="الفصلي" stroke="#08b9f5" connectNulls /><Line type="monotone" dataKey="cumulativeGpa" name="التراكمي" stroke="#8258d4" connectNulls /></LineChart></ResponsiveContainer></div></article>
      <article className="academic-chart-card"><h3>الساعات المكتسبة عبر الفصول</h3><div className="academic-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={timeline.map((item) => ({ ...item, label: periodLabel(item) }))}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis /><Tooltip formatter={(value) => [number(value), "ساعة"]} /><Bar dataKey="earnedCreditHours" name="الساعات المكتسبة" fill="#08b9f5" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
      <article className="academic-chart-card"><h3>توزيع التقديرات</h3>{distribution.length ? <div className="academic-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={distribution}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="grade" /><YAxis allowDecimals={false} /><Tooltip formatter={(value) => [number(value), "عدد النتائج"]} /><Bar dataKey="count" name="عدد النتائج" fill="#08b9f5" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="academic-empty">لا يوجد توزيع درجات مكتمل بعد.</p>}</article>
      <article className="academic-chart-card"><h3>ناجح مقابل غير مجتاز</h3><div className="academic-chart academic-chart--pie"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={passedData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>{passedData.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}</Pie><Tooltip formatter={(value) => [number(value), "نتيجة"]} /></PieChart></ResponsiveContainer></div><div className="academic-chart-legend"><span>ناجح: {number(statistics?.passedSubjects, 0)}</span><span>غير مجتاز: {number(statistics?.failedSubjects, 0)}</span></div></article>
      <article className="academic-chart-card academic-chart-card--wide"><h3>الأداء حسب المادة</h3><div className="academic-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={statistics?.subjectPerformance || []} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" /><XAxis type="number" domain={[0, 100]} /><YAxis type="category" dataKey="subject" width={130} tick={{ fontSize: 11 }} /><Tooltip formatter={(value) => [`${number(value)}٪`, "النسبة"]} /><Bar dataKey="percentage" name="النسبة" fill="#08b9f5" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div></article>
      <article className="academic-chart-card"><h3>ملاحظات على الأداء</h3><ul className="academic-insights">{insights.map((item) => <li key={item}>{item}</li>)}</ul></article>
    </div> : <div className="academic-empty"><i className="bi bi-bar-chart-line" /><p>الإحصائيات هتظهر بعد تسجيل نتائج مكتملة.</p></div>}
  </section>;
}

export default AcademicAnalytics;
