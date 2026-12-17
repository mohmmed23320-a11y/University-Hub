import { useState } from "react";
import { Link } from "react-router-dom";
import { addLibraryFavorite, removeLibraryFavorite } from "../../services/libraryService";
import { resourceLink, formatOf } from "../../utils/librarySearch";
import { resume, semesters, dayKey, dateLabel, timeLabel, sessionState, duration, message } from "../../utils/dashboard";
import { Icon, Empty } from "./Shared";

const sessionLabels = { Lecture: "محاضرة", Section: "سكشن", Lab: "معمل" };
function FileIcon({ file }) {
  const format = formatOf(file);
  const icon = { pdf: "pdf", docx: "word", pptx: "slides", png: "image", jpg: "image", jpeg: "image" }[format] || "text";
  return <span className={"dh-file dh-" + icon}><Icon name={"file-earmark-" + icon} /></span>;
}
export function Continue({ rows }) {
  return <>
    {rows.map((row) => {
      const p = row.progress;
      return <div className="dh-line dh-row dh-reading" key={row._id}>
        <FileIcon file={row} />
        <div className="dh-fill"><strong>{row.title}</strong>
          <small>{row.subject.name} · {formatOf(row).toUpperCase()} · {dateLabel(p.lastOpenedAt)}</small>
          {p.totalPages > 0 ? <><div className="dh-line"><progress value={p.percentage} max="100" aria-label={"تقدم " + row.title} />
            <small>{p.percentage}%</small></div><small>آخر صفحة {p.currentPage} من {p.totalPages}{p.completed && " · مكتمل"}</small></> : p.completed && <small>مكتمل</small>}
        </div>
        <Link className="dh-secondary" to={resume(row)}>متابعة <Icon name="arrow-left-short" /></Link>
      </div>;
    })}
    {!rows.length && <Empty>افتح ملف من مكتبتك وهتلاقي آخر مكان وقفت عنده هنا.</Empty>}
    <Link to="/library">عرض كل الملفات <Icon name="arrow-left" /></Link>
  </>;
}
export function Files({ rows, refresh, now }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function toggle(row) {
    setBusy(true); setError("");
    try {
      await (row.isFavorite ? removeLibraryFavorite : addLibraryFavorite)(row._id);
      await refresh();
    } catch (e) { setError(message(e)); } finally { setBusy(false); }
  }
  return <>
    {error && <p className="dh-error" role="alert">{error}</p>}
    {rows.map((row) => <div className="dh-line dh-row" key={row._id}>
      <FileIcon file={row} />
      <div className="dh-fill"><Link to={resourceLink(row._id, null, row.fileVersion)}>{row.title}</Link>
        {now - Date.parse(row.createdAt) < 72 * 3600000 && <span className="dh-tag dh-new">جديد</span>}
        <small>{row.subject.name} · {formatOf(row).toUpperCase()} · {dateLabel(row.createdAt)} {row.uploadedBy?.name && " · " + row.uploadedBy.name}</small>
      </div>
      <button className="dh-icon" aria-pressed={row.isFavorite} disabled={busy} aria-label={"مفضلة " + row.title} onClick={() => toggle(row)}>
        <Icon name={row.isFavorite ? "star-fill" : "star"} /></button>
      <a className="dh-icon" aria-label={"تنزيل أو فتح " + row.title} href={row.fileUrl} target="_blank" rel="noopener noreferrer" download={row.fileName}><Icon name="download" /></a>
    </div>)}
    {!rows.length && <Empty>لسه مفيش ملفات متاحة لفرقتك.</Empty>}
    <Link to="/library">المكتبة الدراسية <Icon name="arrow-left" /></Link>
  </>;
}
export function Schedule({ rows, now }) {
  const next = rows.find((r) => Date.parse(r.endsAt) > now);
  return <>
    {rows.map((r) => {
      const state = sessionState(r, now);
      return <Link to="/schedule" key={r._id + r.startsAt} className={"dh-line dh-row dh-period" + (next === r ? " dh-active" : "")}>
        <div><strong>{timeLabel(r.startsAt)}</strong><small>{timeLabel(r.endsAt)}</small></div>
        <div className="dh-fill"><strong>{r.subject.name} · {sessionLabels[r.type]}</strong>
          {dayKey(r.startsAt) !== dayKey(now) && <small>{dateLabel(r.startsAt, { weekday: "long", day: "numeric", month: "short" })}</small>}
          <small>{[r.instructor, r.location].filter(Boolean).join(" · ")}</small>
          {r.conflict && <small className="dh-error">فيه تعارض مع موعد تاني</small>}
          {r === next && state === "القادمة" && <small>بعد {duration(Math.ceil((Date.parse(r.startsAt) - now) / 60000))}</small>}
        </div><span className="dh-tag">{state}</span>
      </Link>;
    })}
    {!rows.length && <Empty>مفيش محاضرات النهارده. تقدر تستغل الوقت في المراجعة.</Empty>}
    <Link to="/schedule">الجدول الأسبوعي <Icon name="arrow-left" /></Link>
  </>;
}
export function Academic({ info }) {
  return <>
    {info.currentPeriod && <small>آخر فصل مسجّل · {semesters[info.currentPeriod.semester]} · {info.currentPeriod.academicYear}</small>}
    {info.cumulativeGpa != null || info.currentPeriod ? <>
      <div className="dh-totals">{[["معدل الفصل", info.currentSemesterGpa], ["التراكمي", info.cumulativeGpa], ["ساعات مجتازة", info.earnedCreditHours]]
        .map(([label, value]) => <div key={label}><small>{label}</small><strong>{value == null ? "—" : +Number(value).toFixed(2)}</strong></div>)}</div>
      <small>عدد المواد المسجلة في الفصل {info.subjects}</small>
      {info.grades.map((r, i) => <div className="dh-line dh-row" key={i}>{r.subject}<strong className="dh-end">{r.grade}</strong></div>)}
    </> : <Empty>سجّل درجاتك عشان تشوف المعدل والساعات المجتازة هنا.</Empty>}
    <Link to="/academic">احسب معدلك <Icon name="arrow-left" /></Link>
  </>;
}
