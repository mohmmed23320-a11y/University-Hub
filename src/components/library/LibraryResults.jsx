import * as api from "../../services/libraryService";
import { Link } from "react-router-dom";
import { fahimLink } from "../../utils/fahim";
import { formatOf, highlightMatch, resourceLink } from "../../utils/librarySearch";

const types = { Lecture: "محاضرة", Summary: "ملخص", Exam: "امتحان سابق", Book: "كتاب أو مرجع", Other: "أخرى" };

function ResourceCard({ item, library, open, organize }) {
  const { busy, mutate, folder, setNotice, setError, section } = library;
  const { _id, isFavorite, progress, fileVersion } = item;
  const completed = Boolean(progress?.completed);
  const favorite = isFavorite ? api.removeLibraryFavorite : api.addLibraryFavorite;
  const format = formatOf(item);
  const icon = format === "pdf" ? "pdf" : format.startsWith("ppt") ? "ppt" : format.startsWith("doc") ? "word" : "image";

  async function copy() {
    const link = new URL(resourceLink(_id), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(link);
      setNotice("تم نسخ الرابط الداخلي");
    } catch {
      setError("انسخ الرابط يدويًا " + link);
    }
  }

  return (
    <article className="lib-panel lib-resource">
      <div className="lib-line lib-meta">
        <i className={"lib-file bi bi-file-earmark-" + icon} aria-hidden="true" />
        <div><strong>{types[item.type]}</strong><small dir="ltr">{format.toUpperCase()}</small></div>
        <button className="lib-btn lib-star" aria-pressed={isFavorite} disabled={busy}
          aria-label={isFavorite ? "إزالة من المفضلة" : "إضافة للمفضلة"}
          onClick={() => mutate(() => favorite(_id), isFavorite ? "تمت الإزالة من المفضلة" : "تمت الإضافة للمفضلة")}>
          <i aria-hidden="true" className={"bi bi-star" + (isFavorite ? "-fill" : "")} />
        </button>
      </div>
      <div className="lib-info">
        <small>{item.subject.name} · <bdi>{item.subject.code}</bdi></small>
        <h3><button onClick={() => open(_id)}>{item.title}</button></h3>
        <small dir="auto">{item.fileName}</small>
        {item.type === "Exam" && (item.examYear || item.examType) &&
          <small>{[item.examYear, item.examType].filter(Boolean).join(" · ")}</small>}
        {section === "recent" && progress?.lastOpenedAt &&
          <small>آخر فتح {new Date(progress.lastOpenedAt).toLocaleString("ar-EG", { timeZone: "Africa/Cairo", dateStyle: "medium", timeStyle: "short" })}</small>}
        {progress?.versionChanged && <small>نسخة جديدة · ابدأ من الصفحة الأولى</small>}
        {progress?.totalPages > 0 && <div className="lib-progress">
          <progress aria-label="أبعد صفحة وصلتها" max="100" value={progress.percentage} />
          <small>صفحة {progress.currentPage} من {progress.totalPages} · وصلت إلى {progress.percentage}٪</small>
        </div>}
      </div>
      <div className="lib-actions">
        <div className="lib-line">
          <button className="lib-btn lib-primary" onClick={() => open(_id)}>
            <i aria-hidden="true" className="bi bi-eye" />{progress?.totalPages && !completed ? "تابع القراءة" : "معاينة"}
          </button>
          <a className="lib-btn" href={item.fileUrl} target="_blank" rel="noopener noreferrer" aria-label="فتح الملف الأصلي"
            title="فتح الملف الأصلي" onClick={() => mutate(() => api.saveReadingProgress(_id, { fileVersion, opened: true }), "")}>
            <i aria-hidden="true" className="bi bi-box-arrow-up-left" />
          </a>
          <button className="lib-btn" title="حفظ في مجلد" aria-label="حفظ في مجلد" onClick={() => organize(item)}><i aria-hidden="true" className="bi bi-folder-plus" /></button>
          <button className="lib-btn" title="نسخ رابط المشاركة" aria-label="نسخ رابط المشاركة" onClick={copy}><i aria-hidden="true" className="bi bi-link-45deg" /></button>
        </div>
        <div className="lib-line">
          {format === "pdf" && <Link className="lib-btn" to={fahimLink(item)}>
            <i className="bi bi-stars" aria-hidden="true" />اسأل فهيم
          </Link>}
          <button className="lib-btn lib-done" disabled={busy} aria-pressed={completed}
            onClick={() => mutate(() => api.saveReadingProgress(_id, { fileVersion, completed: !completed }),
              completed ? "تم إلغاء علامة الإكمال" : "تم تحديد الملف كمكتمل")}>
            <i aria-hidden="true" className={"bi bi-" + (completed ? "check-circle-fill" : "circle")} />{completed ? "مكتمل · إلغاء" : "تحديد كمكتمل"}
          </button>
          {folder && <button className="lib-btn lib-danger" disabled={busy} aria-label="إزالة من المجلد" title="إزالة من المجلد"
            onClick={() => mutate(() => api.removeResourceFromFolder(folder._id, _id), "تمت الإزالة من المجلد", true)}>
            <i aria-hidden="true" className="bi bi-folder-minus" />
          </button>}
        </div>
      </div>
    </article>
  );
}

function ChunkResult({ hit, query, open }) {
  const { snippet } = hit;
  return (
    <article className="lib-panel lib-hit">
      <small>{hit.subject} · <bdi>{hit.subjectCode}</bdi></small>
      <h3>{hit.title}</h3>
      <p dir="auto">{snippet.prefix && "…"}
        {highlightMatch(snippet.text, query).map(({ match, text }, i) => match ? <mark key={i}>{text}</mark> : text)}
        {snippet.suffix && "…"}
      </p>
      <button className="lib-btn lib-primary" onClick={() => open(hit.resourceId, hit.pageNumber, hit.fileVersion)}>
        فتح صفحة {hit.pageNumber}<i aria-hidden="true" className="bi bi-arrow-left" />
      </button>
    </article>
  );
}

export default function LibraryResults({ library, view, open, organize }) {
  const { result, needsQuery, skip, folders, filters, change, retry, clear } = library;
  if (skip) return <div className="lib-panel lib-empty">{needsQuery ? "اكتب حرفين على الأقل للبحث داخل الملفات المفهرسة." :
    folders.length ? "اختر مجلدًا لعرض ملفاته والبحث فيها." : "أنشئ مجلدًا ورتّب فيه ملفاتك الدراسية."}</div>;
  if (!result) return <div className="lib-grid" role="status" aria-label="جاري تحميل الملفات">
    {[1, 2, 3].map((n) => <div key={n} className="lib-panel lib-skeleton" />)}
  </div>;
  if (result.error) return <div role="alert" className="lib-panel lib-empty">
    {result.error}<button className="lib-btn" onClick={retry}>حاول مرة أخرى</button>
  </div>;
  const { total, page, pages, resources, results } = result;
  if (!total) return <div className="lib-panel lib-empty" role="status">
    <i aria-hidden="true" className="bi bi-journal-x" />
    {filters.content ? "مفيش نتائج في النصوص المفهرسة المتاحة حاليًا." : "مفيش ملفات مطابقة هنا."}
    <button className="lib-btn" onClick={() => clear()}>مسح الفلاتر</button>
  </div>;
  return (
    <section aria-label="نتائج المكتبة">
      <div className="lib-between">
        <h2 aria-live="polite">{filters.content ? "نتائج البحث داخل الملفات" : "الملفات"} ({total})</h2>
        {pages > 1 && <small>صفحة {page} من {pages}</small>}
      </div>
      <div className={filters.content || view === "list" ? "lib-list" : "lib-grid"}>
        {filters.content
          ? results.map((hit) => <ChunkResult key={hit._id} hit={hit} query={filters.q} open={open} />)
          : resources.map((item) => <ResourceCard key={item._id} {...{ item, library, open, organize }} />)}
      </div>
      {pages > 1 && <nav className="lib-line lib-pages" aria-label="صفحات النتائج">
        <button className="lib-btn" disabled={page <= 1} onClick={() => change({ page: page - 1 })}>السابق</button>
        <span>{page} من {pages}</span>
        <button className="lib-btn" disabled={page >= pages} onClick={() => change({ page: page + 1 })}>التالي</button>
      </nav>}
    </section>
  );
}
