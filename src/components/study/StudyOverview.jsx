import { calculateProgress } from "../../utils/studyCalculations";
import { useStudyClock } from "../../hooks/useStudyClock";

const number = (value) => new Intl.NumberFormat("ar-EG").format(value || 0);
const duration = (minutes) => `${number(Math.floor((minutes || 0) / 60))} س ${number((minutes || 0) % 60)} د`;

function StudyOverview({ overview, statistics, onQuickAction }) {
  const now = new Date(useStudyClock(true, 60000));
  if (!overview) return <div className="study-panel study-loading" aria-label="جاري تحميل مساحة المذاكرة" />;
  const firstName = overview.studentName?.trim().split(/\s+/)[0] || "طالبنا";
  const dateLabel = new Intl.DateTimeFormat("ar-EG", {
    weekday: "long", year: "numeric", month: "long", day: "numeric", timeZone: "Africa/Cairo",
  }).format(now);
  const todayGoal = overview.goals?.dailyTargetMinutes || 0;
  const week = statistics?.week || {};
  const todayFocusMinutes = statistics?.today?.focusMinutes ?? overview.today?.focusMinutes;
  const focusStatsAvailable = Boolean(statistics?.today && statistics?.week);
  const weeklyPercent = calculateProgress(week.focusMinutes, week.goalMinutes);

  return (
    <section className="study-overview" aria-labelledby="study-greeting">
      <div className="study-welcome study-panel">
        <div>
          <span className="study-eyebrow">{dateLabel}</span>
          <h1 id="study-greeting">أهلًا يا {firstName}، جاهز تذاكر النهارده؟</h1>
          <p>رتّب وقتك، تابع تقدمك، وخلي كل جلسة تقرّبك من هدفك.</p>
        </div>
        <div className="study-quick-actions">
          <button type="button" className="btn btn-light" onClick={() => onQuickAction("session")}>
            <i className="bi bi-plus-lg ms-1" />إضافة جلسة مذاكرة
          </button>
          <button type="button" className="btn btn-outline-light" onClick={() => onQuickAction("exam")}>
            <i className="bi bi-calendar-plus ms-1" />إضافة امتحان
          </button>
          <button type="button" className="btn btn-outline-light" onClick={() => onQuickAction("timer")}>
            <i className="bi bi-stopwatch ms-1" />ابدأ جلسة تركيز
          </button>
          <button type="button" className="btn btn-outline-light" onClick={() => onQuickAction("goal")}>
            <i className="bi bi-bullseye ms-1" />تحديد هدف يومي
          </button>
        </div>
      </div>

      <div className="row g-3 mt-1">
        <div className="col-6 col-xl-3">
          <article className="study-stat-card study-panel h-100">
            <span>جلسات النهارده</span>
            <strong>{number(overview.today?.sessions?.length)}</strong>
            <small>{number(overview.today?.completedSessions)} مكتملة</small>
          </article>
        </div>
        <div className="col-6 col-xl-3">
          <article className="study-stat-card study-panel h-100">
            <span>تركيز النهارده</span>
            <strong>{duration(overview.today?.focusMinutes)}</strong>
            <small>{statistics?.today ? number(statistics.today.completedFocusSessions) : "—"} جلسات تركيز مكتملة</small>
          </article>
        </div>
        <div className="col-6 col-xl-3">
          <article className="study-stat-card study-panel h-100">
            <span>وقت التركيز الأسبوعي</span>
            <strong>{focusStatsAvailable ? duration(week.focusMinutes) : "—"}</strong>
            <small>{focusStatsAvailable ? `${number(week.completedFocusSessions)} جلسات تركيز` : "الإحصائيات غير متاحة مؤقتًا"}</small>
          </article>
        </div>
        <div className="col-6 col-xl-3">
          <article className="study-stat-card study-panel h-100">
            <div className="d-flex justify-content-between gap-2">
              <span>هدف النهارده</span>
              <button type="button" className="study-text-button" onClick={() => onQuickAction("goal")}>
                {todayGoal ? "تعديل" : "تحديد"}
              </button>
            </div>
            <strong>{todayGoal ? `${number(todayFocusMinutes)} / ${number(todayGoal)} د` : "لسه متحددش"}</strong>
            <div className="progress study-progress mt-2" role="progressbar" aria-label="تحقيق الهدف اليومي" aria-valuenow={calculateProgress(todayFocusMinutes, todayGoal)} aria-valuemin="0" aria-valuemax="100">
              <div className="progress-bar" style={{ width: `${calculateProgress(todayFocusMinutes, todayGoal)}%` }} />
            </div>
          </article>
        </div>
      </div>

      <div className="study-week-goal study-panel mt-3">
        <div className="d-flex justify-content-between flex-wrap gap-2 align-items-center">
          <div><strong>هدف الأسبوع</strong><div className="text-muted small">{week.goalMinutes ? `${duration(week.focusMinutes)} من ${duration(week.goalMinutes)}` : "حدد هدفًا أسبوعيًا لمتابعة تقدمك"}</div></div>
          <span className="study-percent">{!focusStatsAvailable || !week.goalMinutes ? "—" : `${number(weeklyPercent)}٪`}</span>
        </div>
        <div className="progress study-progress mt-3" role="progressbar" aria-label="تحقيق الهدف الأسبوعي" aria-valuenow={weeklyPercent} aria-valuemin="0" aria-valuemax="100">
          <div className="progress-bar" style={{ width: `${focusStatsAvailable ? weeklyPercent : 0}%` }} />
        </div>
      </div>

      <div className="study-panel mt-3">
        <div className="study-section-heading"><div><span className="study-eyebrow">خطة اليوم</span><h2>جلسات المذاكرة</h2></div><span className="study-count">{number(overview.today?.sessions?.length || 0)}</span></div>
        {overview.today?.sessions?.length ? (
          <div className="study-today-list">
            {overview.today.sessions.map((session) => (
              <div className="study-today-item" key={session._id}>
                <span className="study-session-time">{new Intl.DateTimeFormat("ar-EG", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Cairo" }).format(new Date(session.scheduledAt))}</span>
                <div className="flex-grow-1"><strong>{session.title}</strong><small>{session.subject?.name || session.customTopic} · {number(session.durationMinutes)} دقيقة</small></div>
                <span className={`study-status study-status-${session.status.toLowerCase().replace(" ", "-")}`}>{session.status === "Completed" ? "مكتملة" : session.status === "In Progress" ? "قيد التنفيذ" : "لم تبدأ"}</span>
              </div>
            ))}
          </div>
        ) : <div className="study-empty py-3"><i className="bi bi-calendar2-check" /><p>مفيش جلسات مذاكرة النهارده. أضف جلسة تناسب وقتك.</p></div>}
      </div>
      <div className="study-panel mt-3">
        <div className="study-section-heading"><div><span className="study-eyebrow">المواعيد اللي جاية</span><h2>امتحانات قريبة</h2></div><button type="button" className="study-text-button" onClick={() => onQuickAction("exam")}>إضافة امتحان</button></div>
        {overview.upcomingExams?.length ? <div className="study-today-list">{overview.upcomingExams.slice(0, 3).map((exam) => <div className="study-today-item" key={exam._id}><span className="study-session-time">{new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "short", timeZone: "Africa/Cairo" }).format(new Date(exam.examAt))}</span><div className="flex-grow-1"><strong>{exam.title}</strong><small>{exam.subject?.name || exam.customTopic}</small></div></div>)}</div> : <div className="study-empty py-3"><i className="bi bi-calendar2-heart" /><p>مفيش امتحانات جاية مسجلة.</p></div>}
      </div>
    </section>
  );
}

export default StudyOverview;
