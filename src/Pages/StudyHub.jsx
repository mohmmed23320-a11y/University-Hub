import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getAllSubjects } from "../services/subjectService";
import { getStudyExams, getStudyOverview, getStudySessions, getStudyStatistics } from "../services/studyService";
import StudyOverview from "../components/study/StudyOverview";
import StudyPlanner from "../components/study/StudyPlanner";
import ExamCountdown from "../components/study/ExamCountdown";
import PomodoroTimer from "../components/study/PomodoroTimer";
import StudyStatistics from "../components/study/StudyStatistics";
import "../styles/StudyHub.css";

function StudyHub() {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [exams, setExams] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [goals, setGoals] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [params, setParams] = useSearchParams();
  const [timerAction, setTimerAction] = useState(0);
  useEffect(() => {
    if (loading || params.get("start") !== "focus") return;
    const timer = setTimeout(() => {
      document.getElementById("study-pomodoro")?.scrollIntoView({ block: "center" });
      setTimerAction((n) => n + 1);
      const clean = new URLSearchParams(params);
      clean.delete("start");
      setParams(clean, { replace: true });
    }, 0);
    return () => clearTimeout(timer);
  }, [params, setParams, loading]);
  const initialLoadRef = useRef(false);
  const plannerRef = useRef(null);
  const examRef = useRef(null);

  const refreshData = useCallback(async () => {
    const results = await Promise.allSettled([
      getStudyOverview(), getStudySessions(), getStudyExams(), getStudyStatistics(), getAllSubjects(),
    ]);
    const [overviewResult, sessionsResult, examsResult, statsResult, subjectsResult] = results;
    if (overviewResult.status === "fulfilled") {
      setOverview(overviewResult.value.overview);
      setGoals(overviewResult.value.overview?.goals || null);
    }
    if (sessionsResult.status === "fulfilled") setSessions(sessionsResult.value.sessions || []);
    if (examsResult.status === "fulfilled") setExams(examsResult.value.exams || []);
    if (statsResult.status === "fulfilled") setStatistics(statsResult.value.statistics);
    if (subjectsResult.status === "fulfilled") {
      const response = subjectsResult.value;
      setSubjects(Array.isArray(response) ? response : response?.subjects || []);
    }
    const failures = results.filter((result) => result.status === "rejected");
    setError(failures.length ? "تعذر تحديث بعض بيانات مساحة المذاكرة. حاول تحديث الصفحة." : "");
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialLoadRef.current) return;
    initialLoadRef.current = true;
    refreshData();
  }, [refreshData]);

  const handleQuickAction = (action) => {
    if (action === "session") plannerRef.current?.openCreate();
    if (action === "exam") examRef.current?.openCreate();
    if (action === "timer") setTimerAction((value) => value + 1);
    if (action === "goal") document.getElementById("study-statistics")?.scrollIntoView({ behavior: "smooth", block: "start" });
    const target = action === "session" ? "study-planner" : action === "exam" ? "study-exams" : action === "timer" ? "study-pomodoro" : "study-statistics";
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const refreshAfterFocus = useCallback(() => { refreshData(); }, [refreshData]);

  return <div className="study-hub" dir="rtl">
    <header className="study-page-heading"><div><span className="study-eyebrow">Fayoum University · Faculty of Education</span><h1>مساحة المذاكرة</h1><p>خطط لجلساتك، تابع أهدافك، وخلي وقتك الدراسي أوضح.</p></div><button type="button" className="btn btn-outline-secondary" onClick={refreshData} disabled={loading}><i className="bi bi-arrow-clockwise ms-1" />تحديث</button></header>
    {error && <div className="alert alert-warning" role="status">{error}</div>}
    {loading ? <div className="study-page-loading"><div className="study-panel study-loading" /><div className="study-panel study-loading" /><div className="study-panel study-loading" /></div> : <>
      <StudyOverview overview={overview} statistics={statistics} onQuickAction={handleQuickAction} />
      <div className="study-main-grid mt-3">
        <main className="study-main-column">
          <StudyPlanner ref={plannerRef} sessions={sessions} subjects={subjects} loading={loading} onChanged={refreshData} />
          <StudyStatistics key={`${goals?.dailyTargetMinutes ?? 0}-${goals?.weeklyTargetHours ?? 0}`} statistics={statistics} goals={goals} onChanged={refreshData} />
        </main>
        <aside className="study-side-column">
          <Link className="btn btn-outline-info" to="/fahim"><i className="bi bi-stars" aria-hidden="true" /> اسأل فهيم</Link>
          <PomodoroTimer key={user?._id || user?.id} userId={user?._id || user?.id || user?.email} subjects={subjects} startRequest={timerAction} onFocusSaved={refreshAfterFocus} />
          <ExamCountdown ref={examRef} exams={exams} subjects={subjects} onChanged={refreshData} />
        </aside>
      </div>
    </>}
  </div>;
}

export default StudyHub;
