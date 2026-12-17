import { useEffect, useRef, useState } from "react";
import { usePomodoro } from "../../hooks/usePomodoro";

const phaseLabels = { focus: "وقت التركيز", shortBreak: "استراحة قصيرة", longBreak: "استراحة طويلة" };

function PomodoroTimer({ userId, subjects, onFocusSaved, startRequest = 0 }) {
  const pomodoro = usePomodoro(userId, onFocusSaved);
  const { timer, options, remainingSeconds } = pomodoro;
  const { startFocus } = pomodoro;
  const lastRequest = useRef(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const progress = timer.durationSeconds ? (timer.durationSeconds - remainingSeconds) / timer.durationSeconds * 100 : 0;
  const selectedSubject = subjects.find((subject) => subject._id === timer.subjectId);

  useEffect(() => {
    if (startRequest && lastRequest.current !== startRequest) {
      lastRequest.current = startRequest;
      startFocus();
    }
  }, [startRequest, startFocus]);

  const setDuration = (key, value) => {
    const number = Number(value);
    if (!Number.isInteger(number)) return;
    const bounds = { focusMinutes: [1, 180], shortBreakMinutes: [1, 60], longBreakMinutes: [1, 120] }[key];
    if (number < bounds[0] || number > bounds[1]) return;
    pomodoro.updateOptions({ [key]: number });
  };
  const requestNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const permission = await Notification.requestPermission();
    if (permission === "granted") pomodoro.updateSettings({ notificationEnabled: true });
  };

  return <section className="study-panel study-pomodoro" id="study-pomodoro">
    <div className="study-section-heading"><div><span className="study-eyebrow">ركّز خطوة بخطوة</span><h2>مؤقّت بومودورو</h2></div><button type="button" className="btn btn-sm btn-outline-secondary" aria-expanded={settingsOpen} onClick={() => setSettingsOpen((open) => !open)}><i aria-hidden="true" className="bi bi-sliders ms-1" />الإعدادات</button></div>
    {settingsOpen && <div className="study-timer-settings">
      <div className="row g-2">
        {[ ["focusMinutes", "التركيز (دقيقة)"], ["shortBreakMinutes", "الاستراحة القصيرة"], ["longBreakMinutes", "الاستراحة الطويلة"] ].map(([key, label]) => <div className="col-12 col-sm-4" key={key}><label className="form-label" htmlFor={`timer-${key}`}>{label}</label><input id={`timer-${key}`} type="number" className="form-control" min="1" max={key === "focusMinutes" ? 180 : key === "shortBreakMinutes" ? 60 : 120} value={options[key]} onChange={(e) => setDuration(key, e.target.value)} /></div>)}
      </div>
      <label className="study-toggle"><input type="checkbox" checked={timer.autoBreak} onChange={(e) => pomodoro.updateSettings({ autoBreak: e.target.checked })} /> ابدأ الاستراحة تلقائيًا بعد جلسة التركيز</label>
      <label className="study-toggle"><input type="checkbox" checked={timer.soundEnabled} onChange={(e) => pomodoro.updateSettings({ soundEnabled: e.target.checked })} /> تنبيه صوتي عند اكتمال التركيز</label>
      {typeof Notification !== "undefined" && (Notification.permission === "granted"
        ? <label className="study-toggle"><input type="checkbox" checked={!!timer.notificationEnabled} onChange={(e) => pomodoro.updateSettings({ notificationEnabled: e.target.checked })} /> تنبيه المتصفح عند اكتمال التركيز</label>
        : <button type="button" className="btn btn-sm btn-outline-info mt-2" disabled={Notification.permission === "denied"} onClick={requestNotifications}>
          {Notification.permission === "denied" ? "الإشعارات محظورة في المتصفح" : "تفعيل إشعار المتصفح"}</button>)}
    </div>}

    <div className="study-timer-content">
      <div className="study-timer-ring" style={{ "--study-timer-progress": `${progress}%` }} role="timer" aria-label={`${phaseLabels[timer.phase]}، الوقت المتبقي ${pomodoro.formattedTime}`}>
        <span className="study-timer-phase">{phaseLabels[timer.phase]}</span>
        <strong>{pomodoro.formattedTime}</strong>
        <span className="study-timer-count">{new Intl.NumberFormat("ar-EG").format(timer.completedFocuses)} جلسات تركيز مكتملة</span>
      </div>
      <div className="study-timer-controls">
        {timer.status === "running" ? <button type="button" className="btn study-primary-btn" onClick={pomodoro.pause}><i aria-hidden="true" className="bi bi-pause-fill ms-1" />إيقاف مؤقت</button> : <button type="button" className="btn study-primary-btn" onClick={pomodoro.start}><i aria-hidden="true" className="bi bi-play-fill ms-1" />{timer.status === "paused" ? "استكمال" : "ابدأ"}</button>}
        <button type="button" className="btn btn-outline-secondary" onClick={pomodoro.reset}><i aria-hidden="true" className="bi bi-arrow-counterclockwise ms-1" />إعادة</button>
        {timer.phase !== "focus" && <button type="button" className="btn btn-outline-secondary" onClick={pomodoro.skipBreak}>تخطي الاستراحة</button>}
      </div>
      <div className="row g-3 w-100 mt-2">
        <div className="col-12 col-md-7"><label className="form-label" htmlFor="timer-subject">المادة اللي هتذاكرها</label><select id="timer-subject" className="form-select" value={timer.subjectId} onChange={(e) => pomodoro.updateSettings({ subjectId: e.target.value, customTopic: "" })} disabled={timer.status !== "idle"}><option value="">موضوع مخصص أو مذاكرة عامة</option>{subjects.map((subject) => <option key={subject._id} value={subject._id}>{subject.name}</option>)}</select></div>
        {!timer.subjectId && <div className="col-12 col-md-5"><label className="form-label" htmlFor="timer-topic">موضوع المذاكرة (اختياري)</label><input id="timer-topic" className="form-control" maxLength="120" value={timer.customTopic} onChange={(e) => pomodoro.updateSettings({ customTopic: e.target.value })} disabled={timer.status !== "idle"} placeholder="مثال: حل مسائل" /></div>}
      </div>
      {pomodoro.saveError && <div className="alert alert-warning w-100 mt-3 mb-0" role="alert">{pomodoro.saveError}<button type="button" className="btn btn-sm btn-link" onClick={pomodoro.retrySave}>إعادة الحفظ</button></div>}
        <small className="text-muted d-block mt-2">التركيز بيتوقف مؤقتًا لما تسيب الصفحة أو تغيّر التبويب. بنسجّل الجلسة لما تكتمل.</small>
      {selectedSubject && <small className="text-muted mt-2">كل جلسة تركيز مكتملة بتتسجل للمادة: {selectedSubject.name}</small>}
    </div>
  </section>;
}

export default PomodoroTimer;
