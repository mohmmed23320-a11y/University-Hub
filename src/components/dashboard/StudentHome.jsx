import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { loadHome } from "../../services/dashboardService";
import { affiliation, resume, dayKey, dateLabel, localTime, timeLabel, duration, widgets, message } from "../../utils/dashboard";
import { Icon, Retry } from "./Shared";
import { Continue, Files, Schedule, Academic } from "./StudyPanels";
import { TaskList } from "./StudentTasks";
import Activity, { Goals } from "./Activity";
import Customize from "./Customize";
import "../../styles/StudentHome.css";

const Calendar = lazy(() => import("./Calendar"));
const keys = Object.keys(widgets);
const fallback = { order: keys, hidden: [] };
const actions = [
  ["stopwatch", "ابدأ جلسة مذاكرة", "/study?start=focus"], ["stars", "اسأل فهيم", "/fahim"],
  ["bookshelf", "مكتبتي", "/library"], ["calculator", "احسب معدلك", "/academic"],
  ["plus-circle", "أضف مهمة", "/tasks?new=1"], ["calendar-week", "جدولي الدراسي", "/schedule"],
  ["calendar3", "التقويم", "#calendar"], ["star", "المفضلة", "/library?section=favorites"],
];
const dependencies = { continue: ["library"], schedule: ["schedule"], tasks: ["tasks"], goals: ["activity", "goals"],
  activity: ["activity"], resources: ["library"], academic: ["academic"] };

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    return this.state.failed ? <Retry retry={() => { this.setState({ failed: false }); this.props.retry(); }} /> : this.props.children;
  }
}
function Stats({ data }) {
  const values = [
    ["clock", "وقت المذاكرة اليوم", data.activity && duration(data.activity.today), "#activity"],
    ["journal-check", "المحاضرات المكتملة", data.library?.completed, "/library?section=completed"],
    ["check2-square", "المهام المتبقية", data.tasks?.pending, "/tasks"],
    ["fire", "أيام المذاكرة المتتالية", data.activity?.streak.current, "#activity"],
  ];
  return <div className="dh-stats">{values.map(([icon, label, value, to]) => <Link to={to} className="dh-line" key={label}>
    <span className="dh-symbol"><Icon name={icon} /></span>
    <div><small>{label}</small><strong>{value ?? "—"}</strong></div>
  </Link>)}</div>;
}
function Panel({ id, data, refresh, now, revision }) {
  const location = useLocation();
  switch (id) {
    case "continue": return <Continue rows={data.library.recent} />;
    case "resources": return <Files rows={data.library.latest} refresh={refresh} now={now} />;
    case "schedule": return <Schedule rows={data.schedule} now={now} />;
    case "tasks": return <TaskList compact rows={data.tasks.items} subjects={data.subjects} refresh={refresh} now={now} />;
    case "activity": return <Activity data={data} refresh={refresh} />;
    case "goals": return <Goals data={data} refresh={refresh} />;
    case "academic": return <Academic info={data.academic} />;
    case "calendar": return <Calendar key={data.today + location.search} today={data.today} revision={revision} />;
    case "quick": return <div className="dh-actions">{actions.map(([icon, label, url]) =>
      <Link key={url} to={url}><Icon name={icon} />{label}</Link>)}</div>;
  }
}

export default function StudentHome() {
  const location = useLocation();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [customize, setCustomize] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [revision, setRevision] = useState(0);
  const control = useRef(null);
  const serverOffset = useRef(0);
  const refresh = useCallback(async () => {
    control.current?.abort();
    const request = new AbortController();
    control.current = request;
    try {
      const result = await loadHome(request.signal);
      if (!request.signal.aborted) {
        serverOffset.current = Date.parse(result.now) - Date.now();
        setData(result); setError(""); setNow(Date.parse(result.now)); setRevision((n) => n + 1);
      }
    } catch (e) { if (!request.signal.aborted) setError(message(e)); }
  }, []);
  useEffect(() => {
    const timer = setTimeout(refresh, 0);
    const update = () => { if (!document.hidden) refresh(); };
    const clock = setInterval(() => { if (!document.hidden) setNow(Date.now() + serverOffset.current); }, 30000);
    // Refresh on foreground, reconnect, local edits and Cairo day changes.
    document.addEventListener("visibilitychange", update);
    window.addEventListener("online", update);
    return () => {
      control.current?.abort(); clearTimeout(timer); clearInterval(clock);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("online", update);
    };
  }, [refresh]);
  useEffect(() => {
    if (data && dayKey(now) !== data.today) {
      const timer = setTimeout(refresh, 100);
      return () => clearTimeout(timer);
    }
  }, [now, data, refresh]);
  const loaded = !!data;
  useEffect(() => {
    if (loaded && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [location, loaded]);
  if (!data) return <div className="dh-root">{error ? <Retry retry={refresh}>{error}</Retry> :
    <div className="dh-skeleton" role="status">بنجهز يومك الدراسي…</div>}</div>;
  const layout = data.layout || fallback;
  const current = location.hash.slice(1);
  const visible = layout.order.filter((id) => !layout.hidden.includes(id) || id === current);
  const defaultLayout = layout.order.join() === keys.join();
  const first = data.library?.recent.find((r) => !r.progress.completed) || data.library?.recent[0];
  const count = data.schedule?.filter((r) => dayKey(r.startsAt) === data.today).length;
  const summary = [count === 0 ? "مفيش محاضرات النهارده" : count === 1 ? "عندك محاضرة النهارده" :
    count === 2 ? "عندك محاضرتين النهارده" : count && "محاضرات النهارده " + count,
    data.tasks && (data.tasks.pending ? "مهام متبقية " + data.tasks.pending : "خلّصت كل مهامك")].filter(Boolean).join("، ");
  return <div className="dh-root" dir="rtl">
    <div className="dh-line dh-top dh-wrap">
      <span><Icon name="calendar3" /> {dateLabel(now, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span>
      <button className="dh-link dh-end" disabled={!data.layout} onClick={() => setCustomize(true)}><Icon name="sliders" /> تخصيص اللوحة</button>
      <button className="dh-icon" aria-label="تحديث اللوحة" onClick={refresh}><Icon name="arrow-clockwise" /></button>
    </div>
    {error && <Retry retry={refresh}>{error}</Retry>}
    {data.errors.some((k) => ["layout", "sessions", "subjects"].includes(k)) && <Retry retry={refresh}>بعض بيانات اليوم مش متاحة حاليًا.</Retry>}
    <header className="dh-hero">
      <div><h1>{localTime(now) < "12:00" ? "صباح الخير" : "مساء الخير"} يا {(data.student.name || "طالب").trim().split(/\s+/)[0]} 👋</h1>
        <small>{affiliation(data.student)}</small>
        <p>{summary}</p>
        {data.sessions?.length > 0 && <Link to="/study"><Icon name="clock" /> {data.sessions[0].title} · {timeLabel(data.sessions[0].scheduledAt)}</Link>}
      </div>
      <div className="dh-cta"><Link className="dh-btn" to={resume(first)}><Icon name="play-fill" /> كمل مذاكرتك</Link>
        <Link to="/study?start=focus"><Icon name="stopwatch" /> ابدأ جلسة تركيز</Link></div>
    </header>
    <Stats data={data} />
    <div className={"dh-grid" + (defaultLayout ? " dh-default" : "")}>
      {visible.map((id) => <section className="dh-card" key={id} id={id}>
        <h2><Icon name={widgets[id][1]} />{widgets[id][0]}</h2>
        <Boundary retry={refresh}>
          {dependencies[id]?.some((name) => !data[name]) ? <Retry retry={refresh} /> :
            <Suspense fallback={<small>جاري التحميل…</small>}><Panel id={id} data={data} refresh={refresh} now={now} revision={revision} /></Suspense>}
        </Boundary>
      </section>)}
    </div>
    {customize && <Customize layout={layout} refresh={refresh} close={() => setCustomize(false)} />}
  </div>;
}
