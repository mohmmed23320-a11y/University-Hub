import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { calendarRange, dayKey, dateLabel, fromInput, localInput, shift, timeLabel, message } from "../../utils/dashboard";
import { readEvents, writeEvent, removeEvent } from "../../services/dashboardService";
import { Dialog, Empty, Icon, Reminder, Retry } from "./Shared";

const kinds = { lecture: "محاضرة", task: "مهمة", assignment: "تكليف", exam: "امتحان", session: "مذاكرة", event: "موعد شخصي" };
const link = (row) => row.kind === "lecture" ? "/schedule" : ["exam", "session"].includes(row.kind) ? "/study" : "/tasks?task=" + row._id;
const digits = ["س", "ح", "ن", "ث", "ر", "خ", "ج"];

export default function Calendar({ today, revision }) {
  const { search } = useLocation();
  const startDate = new URLSearchParams(search).get("date");
  const [date, setDate] = useState(() => /^20\d\d-\d\d-\d\d$/.test(startDate) && Number.isFinite(Date.parse(startDate)) && shift(startDate, 0) === startDate ? startDate : today);
  const [weekly, setWeekly] = useState(false);
  const [change, setChange] = useState(0);
  const [edit, setEdit] = useState(null);
  const [remove, setRemove] = useState(null);
  const [data, setData] = useState(null);
  const days = calendarRange(date, weekly);
  const first = days[0];
  const length = days.length;
  const version = [first, length, change, revision].join("/");
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      readEvents(first, length, controller.signal).then((response) => setData({ ...response, version }))
        .catch((e) => { if (!controller.signal.aborted) setData({ error: message(e), version }); });
    }, 40);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [first, length, version]);
  const loading = data?.version !== version;
  const map = new Map();
  if (!loading) for (const row of data?.events || []) {
    const key = dayKey(row.startsAt);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(row);
  }
  const selected = map.get(date) || [];
  function move(n) {
    if (weekly) setDate(shift(date, n * 7));
    else setDate(new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1 + n, 1)).toISOString().slice(0, 10));
  }
  const refresh = () => setChange((n) => n + 1);
  return <>
    <div className="dh-line dh-wrap dh-cal-nav">
      <button className="dh-icon" aria-label="الفترة السابقة" onClick={() => move(-1)}><Icon name="chevron-right" /></button>
      <strong>{dateLabel(date, { month: "long", year: "numeric" })}</strong>
      <button className="dh-icon" aria-label="الفترة التالية" onClick={() => move(1)}><Icon name="chevron-left" /></button>
      <button className="dh-link dh-end" onClick={() => setDate(today)}>اليوم</button>
      <button className="dh-link" onClick={() => setWeekly(!weekly)}>{weekly ? "عرض الشهر" : "عرض الأسبوع"}</button>
    </div>
    <div className="dh-dates">
      {digits.map((label) => <small key={label}>{label}</small>)}
      {days.map((day) => {
        const events = map.get(day) || [];
        return <button key={day} aria-pressed={day === date} aria-label={day + " · " + events.length + " مواعيد"}
          className={day === today ? "dh-today" : day.slice(5, 7) !== date.slice(5, 7) ? "dh-faint" : ""}
          onClick={() => setDate(day)}>{+day.slice(-2)}<span>
            {[...new Set(events.map((r) => r.kind))].map((kind) => <i key={kind} className={"dh-dot dh-" + kind} />)}
          </span></button>;
      })}
    </div>
    <div className="dh-line dh-wrap dh-day"><strong>{dateLabel(date, { weekday: "long", day: "numeric", month: "long" })}</strong>
      <button className="dh-link dh-end" onClick={() => setEdit({})}><Icon name="plus" /> أضف موعد</button></div>
    <div className="dh-event-list" aria-live="polite">
      {loading ? <small role="status">بنحمّل المواعيد…</small> : data?.error ? <Retry retry={refresh}>{data.error}</Retry> :
        !selected.length ? <Empty>يومك فاضي من المواعيد.</Empty> : selected.map((row) => <div className="dh-line dh-row" key={row.kind + row._id}>
          <i className={"dh-dot dh-" + row.kind} />
          <div className="dh-fill">
            {row.kind === "event" ? <strong>{row.title}</strong> : <Link to={link(row)}>{row.title}</Link>}
            <small>{kinds[row.kind]} · {timeLabel(row.startsAt)} {row.location} {row.status === "Completed" && " · مكتمل"}{row.conflict && " · تعارض في الموعد"}</small>
          </div>
          {row.kind === "event" && <>
            <button className="dh-icon" aria-label={"تعديل " + row.title} onClick={() => setEdit(row)}><Icon name="pencil" /></button>
            <button className="dh-icon" aria-label={"حذف " + row.title} onClick={() => setRemove(row)}><Icon name="trash" /></button>
          </>}
        </div>)}
    </div>
    {edit && <Dialog title={edit._id ? "تعديل الموعد" : "موعد شخصي"} close={() => setEdit(null)} submit="حفظ الموعد"
      save={async ({ title, startsAt, location, lead, custom }) => {
        await writeEvent(edit._id, { title, startsAt: fromInput(startsAt), location, reminderMinutes: Number(lead === "custom" ? custom : lead) });
        setDate(startsAt.slice(0, 10)); refresh();
      }}>
      <label>اسم الموعد<input required name="title" maxLength="140" defaultValue={edit.title} /></label>
      <label>الموعد بتوقيت القاهرة<input required type="datetime-local" name="startsAt" defaultValue={localInput(edit.startsAt) || date + "T12:00"} /></label>
      <label>المكان<input name="location" maxLength="140" defaultValue={edit.location} /></label>
      <Reminder personal value={edit.reminderMinutes ?? -1} />
    </Dialog>}
    {remove && <Dialog title="حذف الموعد" danger close={() => setRemove(null)} submit="تأكيد الحذف"
      save={async () => { await removeEvent(remove._id); refresh(); }}><p>تحب تحذف «{remove.title}»؟</p></Dialog>}
  </>;
}
