import { useRef, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { updateStudyGoals } from "../../services/studyService";
import { calculateProgress } from "../../utils/studyCalculations";

const number = (value) => new Intl.NumberFormat("ar-EG").format(value || 0);
const dayLabel = (key) => new Intl.DateTimeFormat("ar-EG", { weekday: "short", timeZone: "UTC" }).format(new Date(`${key}T12:00:00Z`));

function StudyStatistics({ statistics, goals, onChanged }) {
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState(goals?.dailyTargetMinutes || 0);
  const [weeklyTargetHours, setWeeklyTargetHours] = useState(goals?.weeklyTargetHours || 0);
  const [saving, setSaving] = useState(false);
  const submitLock = useRef(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const saveGoals = async (event) => {
    event.preventDefault();
    if (submitLock.current) return;
    submitLock.current = true;
    try {
      setSaving(true); setError(""); setMessage("");
      await updateStudyGoals({ dailyTargetMinutes: Number(dailyTargetMinutes), weeklyTargetHours: Number(weeklyTargetHours) });
      setMessage("اتحفظت أهدافك."); onChanged?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "تعذر حفظ الأهداف. راجع القيم وحاول تاني.");
    } finally { submitLock.current = false; setSaving(false); }
  };

  if (!statistics) return <div className="study-panel study-loading" aria-label="جاري تحميل الإحصائيات" />;
  const todayPercent = calculateProgress(statistics.today?.focusMinutes, dailyTargetMinutes);
  const weeklyTargetMinutes = Number(weeklyTargetHours) * 60;
  const weekPercent = calculateProgress(statistics.week?.focusMinutes, weeklyTargetMinutes);
  const activity = (statistics.lastSevenDays || []).map((day) => ({ ...day, label: dayLabel(day.date) }));
  const subjectRows = statistics.subjects || [];

  return <section className="study-statistics" id="study-statistics">
    <div className="study-panel">
      <div className="study-section-heading"><div><span className="study-eyebrow">تقدم مبني على جلساتك المسجلة</span><h2>أهداف وإحصائيات</h2></div><span className="study-streak"><i className="bi bi-fire" /> {number(statistics.consecutiveDays)} يوم متواصل</span></div>
      {(error || message) && <div className={`alert py-2 ${error ? "alert-danger" : "alert-success"}`} role="status">{error || message}</div>}
      <form className="study-goals-form" onSubmit={saveGoals}>
        <div><label className="form-label" htmlFor="daily-study-goal">هدفي اليومي (دقيقة)</label><input id="daily-study-goal" className="form-control" type="number" min="0" max="1440" step="1" value={dailyTargetMinutes} onChange={(e) => setDailyTargetMinutes(e.target.value)} /></div>
        <div><label className="form-label" htmlFor="weekly-study-goal">هدفي الأسبوعي (ساعة)</label><input id="weekly-study-goal" className="form-control" type="number" min="0" max="168" step="any" value={weeklyTargetHours} onChange={(e) => setWeeklyTargetHours(e.target.value)} /></div>
        <button type="submit" className="btn study-primary-btn" disabled={saving}>{saving ? "جاري الحفظ…" : "حفظ الأهداف"}</button>
      </form>

      <div className="row g-3 mt-2">
        <div className="col-12 col-md-6"><div className="study-goal-card"><div className="d-flex justify-content-between"><strong>إنجاز هدف اليوم</strong><span>{dailyTargetMinutes ? `${number(todayPercent)}٪` : "بدون هدف"}</span></div><p>{number(statistics.today?.focusMinutes)} من {number(dailyTargetMinutes)} دقيقة</p><div className="progress study-progress" role="progressbar" aria-label="إنجاز هدف اليوم" aria-valuenow={todayPercent} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${todayPercent}%` }} /></div></div></div>
        <div className="col-12 col-md-6"><div className="study-goal-card"><div className="d-flex justify-content-between"><strong>إنجاز هدف الأسبوع</strong><span>{weeklyTargetMinutes ? `${number(weekPercent)}٪` : "بدون هدف"}</span></div><p>{number(statistics.week?.focusMinutes)} من {number(weeklyTargetMinutes)} دقيقة</p><div className="progress study-progress" role="progressbar" aria-label="إنجاز هدف الأسبوع" aria-valuenow={weekPercent} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${weekPercent}%` }} /></div></div></div>
      </div>

      <div className="study-stat-highlight mt-3">
        <div><span>جلسات تركيز مكتملة اليوم</span><strong>{number(statistics.today?.completedFocusSessions)}</strong></div>
        <div><span>وقت تركيز الأسبوع</span><strong>{number(Math.floor((statistics.week?.focusMinutes || 0) / 60))} س {number((statistics.week?.focusMinutes || 0) % 60)} د</strong></div>
        <div><span>أكثر مادة ذاكرتها</span><strong>{statistics.mostStudiedSubject?.name || "لسه مفيش جلسات مسجلة"}</strong></div>
      </div>
    </div>

    <div className="row g-3 mt-1">
      <div className="col-12 col-xl-6"><div className="study-panel h-100"><div className="study-section-heading"><div><span className="study-eyebrow">آخر سبعة أيام</span><h2>وقت التركيز اليومي</h2></div></div>
        {activity.some((item) => item.minutes > 0) ? <div className="study-chart" role="img" aria-label="رسم بياني لوقت التركيز خلال آخر سبعة أيام"><ResponsiveContainer width="100%" height="100%"><BarChart data={activity} margin={{ top: 12, right: 8, left: -12, bottom: 4 }}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip formatter={(value) => [`${number(value)} دقيقة`, "وقت التركيز"]} /><Bar dataKey="minutes" name="دقائق" fill="#08b9f5" radius={[7, 7, 0, 0]} /></BarChart></ResponsiveContainer></div> : <div className="study-empty"><i className="bi bi-bar-chart" /><p>سجّل جلسة تركيز عشان يظهر نشاطك هنا.</p></div>}
      </div></div>
      <div className="col-12 col-xl-6"><div className="study-panel h-100"><div className="study-section-heading"><div><span className="study-eyebrow">الجلسات المخططة والمنجزة</span><h2>تقدم المواد</h2></div></div>
        {subjectRows.length ? <div className="study-subject-progress">{subjectRows.map((subject) => <article className="study-subject-progress-item" key={subject.key}><div className="d-flex justify-content-between gap-2"><strong>{subject.name || "موضوع مخصص"}</strong><small>{number(subject.completedSessions)} من {number(subject.plannedSessions)} جلسات · {number(subject.focusMinutes)} دقيقة تركيز</small></div><div className="progress study-progress" role="progressbar" aria-label={`تقدم الجلسات: ${subject.name}`} aria-valuenow={subject.progressPercent} aria-valuemin="0" aria-valuemax="100"><div className="progress-bar" style={{ width: `${subject.progressPercent}%` }} /></div><small className="text-muted">ده تقدم إكمال جلساتك المخططة، مش نسبة إنجاز المنهج.</small></article>)}</div> : <div className="study-empty"><i className="bi bi-journal-check" /><p>أضف جلسات لموادك عشان تتابع تقدمها هنا.</p></div>}
      </div></div>
    </div>
  </section>;
}

export default StudyStatistics;
