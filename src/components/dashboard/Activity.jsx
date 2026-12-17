import { useState } from "react";
import { Link } from "react-router-dom";
import { timeLabel, dateLabel, duration, percent, shift, fromInput, localInput } from "../../utils/dashboard";
import { updateStudyGoals, createStudyFocusSession } from "../../services/studyService";
import { Dialog, Icon, Empty } from "./Shared";

export function Goals({ data, refresh }) {
  const [edit, setEdit] = useState(false);
  const { dailyTargetMinutes: target, dailyTaskTarget: count = 0, weeklyTargetHours } = data.goals;
  const done = data.activity.today;
  const tasks = data.tasks?.completed[data.today] ?? 0;
  const achieved = (target || count) && done >= target && (!count || (data.tasks && tasks >= count));
  return <>
    <div className="dh-line"><span className="dh-fill">{achieved ? "أحسنت، حققت هدفك النهارده!" : "خطوة صغيرة كل يوم"}</span>
      <button className="dh-link" onClick={() => setEdit(true)}><Icon name="pencil" /> {target || count ? "تعديل الهدف" : "حدد هدفك"}</button></div>
    {target || count ? <>
      {target > 0 && <div className="dh-goal"><div className="dh-ring" style={{ "--percent": percent(done, target) + "%" }}><strong>{percent(done, target)}%</strong></div>
        <div><strong>{duration(done)} من {duration(target)}</strong><small>{done >= target ? "وقت المذاكرة اكتمل" : "متبقي " + duration(target - done)}</small></div></div>}
      {count > 0 && (data.tasks ? <><div>أنجزت {tasks} من {count} مهام</div><progress aria-label="هدف المهام" value={tasks} max={count} /></> : <small>تعذّر حساب هدف المهام</small>)}
    </> : <Empty>ابدأ بـ 30 دقيقة أو اختار الوقت اللي يناسبك.</Empty>}
    {weeklyTargetHours > 0 && <>
      <div>الأسبوع الحالي · {duration(data.activity.week)} من {duration(Math.round(weeklyTargetHours * 60))}</div>
      <progress aria-label="هدف الأسبوع" value={data.activity.week} max={weeklyTargetHours * 60} />
    </>}
    {edit && <Dialog title="هدفك النهارده" close={() => setEdit(false)} submit="حفظ الهدف"
      save={async (values) => {
        await updateStudyGoals({ dailyTargetMinutes: +values.minutes, dailyTaskTarget: +values.tasks, weeklyTargetHours: +values.weekly });
        refresh();
      }}>
      <label>وقت المذاكرة بالدقائق<input required type="number" name="minutes" min="0" max="1440" defaultValue={target || count ? target : 30} /></label>
      <label>عدد المهام الاختياري<input type="number" name="tasks" min="0" max="100" defaultValue={count} /></label>
      <label>هدف الأسبوع بالساعات<input type="number" min="0" max="168" step="any" name="weekly" defaultValue={weeklyTargetHours} /></label>
      <small>اكتب صفر لإيقاف أي هدف.</small>
    </Dialog>}
  </>;
}

function StudyLog({ subjects, close, refresh }) {
  const [id] = useState(() => crypto.randomUUID?.() || Date.now() + "-" + Math.random());
  return <Dialog title="تسجيل جلسة خلصتها" submit="تسجيل الجلسة" close={close} save={async (values) => {
    const endedAt = fromInput(values.end);
    const startedAt = new Date(Date.parse(endedAt) - values.minutes * 60000);
    if (Date.parse(endedAt) > Date.now() || Date.now() - startedAt > 86400000) throw Error("سجّل جلسة خلصتها خلال آخر 24 ساعة.");
    await createStudyFocusSession({ clientSessionId: id, startedAt, endedAt, durationMinutes: +values.minutes, subjectId: values.subject });
    refresh();
  }}>
    <label>المادة<select name="subject"><option value="">مذاكرة عامة</option>{subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></label>
    <label>وقت الانتهاء بتوقيت القاهرة<input type="datetime-local" required name="end" defaultValue={localInput(new Date())} /></label>
    <label>دقائق المذاكرة الفعلية<input type="number" required min="1" max="180" name="minutes" /></label>
    <small>سجّل الوقت الفعلي فقط، من غير فترات الراحة أو جلسة المؤقّت المسجّلة بالفعل.</small>
  </Dialog>;
}
export default function Activity({ data, refresh }) {
  const [month, setMonth] = useState(false);
  const [log, setLog] = useState(false);
  const [picked, setPicked] = useState("");
  const { activity: a, today } = data;
  const days = Array.from({ length: month ? 30 : 7 }, (_, i) => shift(today, i - (month ? 29 : 6)));
  const high = Math.max(1, ...days.map((date) => a.daily[date] || 0));
  const label = (day) => dateLabel(day) + " · " + duration(a.daily[day] || 0)
    + (data.tasks ? " · مهام مكتملة " + (data.tasks.completed[day] || 0) : "")
    + (data.library ? " · محاضرات مكتملة " + (data.library.byDate[day] || 0) : "");
  return <>
    <div className="dh-line dh-wrap"><button className="dh-link" onClick={() => setLog(true)}>سجّل جلسة خلصتها</button>
      <button className="dh-link dh-end" onClick={() => { setMonth(!month); setPicked(""); }}>{month ? "عرض آخر 7 أيام" : "عرض آخر 30 يوم"}</button></div>
    <div className="dh-totals">{[["الأسبوع الحالي", a.week], ["الأسبوع السابق", a.previous], ["متوسط آخر 7 أيام", a.average]].map(([title, value]) =>
      <div key={title}><small>{title}</small><strong>{duration(value)}</strong></div>)}</div>
    <div className="dh-chart" role="group" aria-label="دقائق المذاكرة اليومية">
      {days.map((date, i) => <button key={date} className={date === today ? "is-today" : ""} onFocus={() => setPicked(date)}
        onMouseEnter={() => setPicked(date)} onClick={() => setPicked(date)} aria-label={label(date)} aria-pressed={(picked || today) === date}>
        <i style={{ height: (a.daily[date] || 0) * 100 / high + "%" }} />
        <small>{!month ? dateLabel(date, { weekday: "short" }) : i % 5 === 0 ? +date.slice(-2) : ""}</small>
      </button>)}
    </div>
    <small aria-live="polite">{label(picked || today)}</small>
    {!days.some((date) => a.daily[date]) && <small>لسه مفيش وقت مذاكرة مسجّل في الفترة دي.</small>}
    <div className="dh-streak"><Icon name="fire" /> أطول سلسلة {a.streak.longest} يوم · {a.streak.qualified ? "النهارده اتحسب" : "متبقي " + duration(a.streak.minimum - a.today) + " عشان اليوم يتحسب"}</div>
    {a.recent?.length > 0 && <details><summary>آخر جلسات التركيز</summary>
      {a.recent.map((item) => <div key={item.id} className="dh-line dh-row">
        <div className="dh-fill">{item.subject}<small>{dateLabel(item.endedAt)} · {timeLabel(item.endedAt)}</small></div>
        <strong>{item.minutes ? duration(item.minutes) : "أقل من دقيقة"}</strong>
      </div>)}
    </details>}
    <details><summary>الوقت حسب المادة وطريقة الحساب</summary>
      <p>آخر 30 يوم بتوقيت القاهرة. بنحسب جلسات التركيز المكتملة والوقت اللي سجلته يدويًا، وبنحسب الوقت المتداخل مرة واحدة. فتح ملف أو تخطيط جلسة مش بيزود الوقت.</p>
      <p>اليوم بيتحسب بعد {a.streak.minimum} دقيقة. سلسلة امبارح بتفضل معاك لآخر النهارده. الأسبوع بيبدأ السبت.</p>
      {a.subjects.map((s) => <div className="dh-line dh-row" key={s.name}>{s.name}<strong className="dh-end">{duration(s.minutes)}</strong></div>)}
    </details>
    <Link to="/study">مساحة المذاكرة <Icon name="arrow-left" /></Link>
    {log && <StudyLog subjects={data.subjects || []} close={() => setLog(false)} refresh={refresh} />}
  </>;
}
