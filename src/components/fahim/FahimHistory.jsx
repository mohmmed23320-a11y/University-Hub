import { useEffect, useState } from "react";
import { dateGroup } from "../../utils/fahim";
import { listChats } from "../../services/fahimService";
import FahimDialog from "./FahimDialog";

function ManageChat({ row, close, edit }) {
  const [name, setName] = useState(row.title);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  async function save(change) {
    setSaving(true);
    await edit(row, change);
    close();
  }
  return (
    <FahimDialog title={confirm ? "حذف المحادثة" : "إدارة المحادثة"} close={close}>
      {confirm ? <>
        <p>متأكد إنك عايز تحذف «{row.title}» وكل رسائلها؟</p>
        <div className="fh-line">
          <button className="fh-btn fh-danger" disabled={saving} onClick={() => save(null)}>تأكيد الحذف</button>
          <button className="fh-btn" onClick={close}>إلغاء</button>
        </div>
      </> : <form onSubmit={(event) => { event.preventDefault(); save({ title: name.trim() }); }}>
        <label>عنوان المحادثة<input className="form-control" value={name} maxLength={100} required onChange={(e) => setName(e.target.value)} /></label>
        <div className="fh-line">
          <button className="fh-btn fh-primary" disabled={saving || !name.trim()}>حفظ الاسم</button>
          <button className="fh-btn" type="button" disabled={saving} onClick={() => save({ pinned: !row.pinned })}>
            {row.pinned ? "إلغاء التثبيت" : "تثبيت"}
          </button>
          <button className="fh-btn fh-danger" type="button" onClick={() => setConfirm(true)}>حذف</button>
        </div>
      </form>}
    </FahimDialog>
  );
}

export default function FahimHistory({ chat, close }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]);
  const [more, setMore] = useState(false);
  const [manage, setManage] = useState(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loading, setLoading] = useState(true);
  const { revision, active, busy, edit } = chat;

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await listChats(query, page, controller.signal);
        if (!controller.signal.aborted) {
          setRows((old) => page === 1 ? data.conversations : [...old, ...data.conversations]);
          setMore(data.hasMore);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 300 : 0);
    return () => { controller.abort(); clearTimeout(timer); };
  }, [query, page, revision, retry]);

  const groups = new Map();
  for (const row of rows) {
    const group = dateGroup(row);
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(row);
  }
  return (
    <aside aria-label="محادثاتي" className="fh-history">
      <button disabled={busy} className="fh-btn fh-primary" onClick={() => { chat.start(); close?.(); }}>
        <i className="bi bi-plus-lg" aria-hidden="true" />محادثة جديدة
      </button>
      <input className="form-control" aria-label="بحث في المحادثات" placeholder="بحث في المحادثات" type="search" maxLength={80}
        value={query} onChange={(e) => { setPage(1); setQuery(e.target.value); }} />
      <div className="fh-history-list">
        {error && <button className="fh-btn" onClick={() => setRetry(retry + 1)}>إعادة تحميل السجل</button>}
        {!error && !loading && !rows.length && <p>{query ? "مفيش محادثات مطابقة" : "محادثاتك هتظهر هنا"}</p>}
        {[...groups].map(([label, list]) => <section key={label}>
          <h3>{label}</h3>
          {list.map((row) => <div key={row._id} className={"fh-line fh-record" + (row._id === active?._id ? " fh-current" : "")}>
            <button title={row.title} disabled={busy} onClick={() => { chat.open(row._id); close?.(); }}>
              <i className={row.pinned ? "bi bi-pin-angle-fill" : "bi bi-chat-left"} aria-hidden="true" />
              <span>{row.title}</span>
            </button>
            <button disabled={busy} className="fh-btn" aria-label={"إدارة " + row.title} onClick={() => setManage(row)}>
              <i className="bi bi-three-dots" />
            </button>
          </div>)}
        </section>)}
        {loading && <small role="status">جاري التحميل…</small>}
        {more && !loading && <button className="fh-btn" onClick={() => setPage(page + 1)}>عرض المزيد</button>}
      </div>
      {manage && <ManageChat row={manage} close={() => setManage(null)} edit={async (...args) => { await edit(...args); setPage(1); }} />}
    </aside>
  );
}
