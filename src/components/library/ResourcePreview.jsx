import { lazy, Suspense, useEffect, useState } from "react";
import { getLibraryResource, saveReadingProgress } from "../../services/libraryService";
import { formatOf } from "../../utils/librarySearch";
import { downloadBlob } from "../../utils/libraryReader";
import LibraryDialog from "./LibraryDialog";

const PDFViewer = lazy(() => import("./PDFViewer"));

function FilePreview({ item, refresh, onError }) {
  const [preview, setPreview] = useState(null);
  const [failed, setFailed] = useState(false);
  const format = formatOf(item);
  const image = ["jpg", "jpeg", "png"].includes(format);
  const office = ["docx", "pptx"].includes(format);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      if (office) {
        try {
          const { readOfficeText } = await import("../../utils/libraryOffice");
          const response = await fetch(item.fileUrl, { signal });
          if (!response.ok) throw new Error();
          const blob = await response.blob();
          const text = readOfficeText(new Uint8Array(await blob.arrayBuffer()));
          if (!signal.aborted) setPreview({ blob, text });
        } catch {
          if (!signal.aborted) setFailed(true);
        }
      }
    }
    load();
    const timer = setTimeout(() => {
      saveReadingProgress(item._id, { fileVersion: item.fileVersion, opened: true })
        .then(refresh).catch(() => onError("تعذر تسجيل آخر مشاهدة"));
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [item, office, onError, refresh]);

  return <div className="lib-other">
    <strong dir="auto">{item.fileName}</strong>
    {item.description && <p>{item.description}</p>}
    {image && !failed && <img alt={item.title} src={item.fileUrl} onError={() => setFailed(true)} />}
    {office && !preview && !failed && <p role="status">جاري تحميل المعاينة النصية…</p>}
    {preview && <>
      <button className="lib-btn" onClick={() => downloadBlob(preview.blob, item.fileName)}>تنزيل الملف</button>
      <h3>معاينة نصية</h3><div className="lib-office" dir="auto">{preview.text}</div>
    </>}
    {(failed || (!image && !office)) && <p>معاينة المحتوى غير متاحة لهذا الملف. افتح الملف الأصلي لعرضه أو تنزيله.</p>}
  </div>;
}

export default function ResourcePreview({ id, requested, version, close, refresh, onError }) {
  const [item, setItem] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    getLibraryResource(encodeURIComponent(id), controller.signal).then(({ resource }) => {
      if (!controller.signal.aborted) setItem(resource);
    }).catch((err) => {
      if (!controller.signal.aborted) setError(err.response?.data?.message || "تعذر فتح الملف. اتأكد إنه متاح لحسابك.");
    });
    return () => controller.abort();
  }, [id]);
  const changed = item && version && Number(version) !== item.fileVersion;
  return (
    <LibraryDialog wide title={item?.title || "معاينة الملف"} onClose={close}>
      {error && <div className="lib-warning" role="alert">{error}</div>}
      {!error && !item && <p role="status">جاري فتح الملف…</p>}
      {item && <>
        <div className="lib-between lib-preview-info">
          <small>{item.subject.name} · <bdi>{item.subject.code}</bdi></small>
          <a className="lib-btn" href={item.fileUrl} target="_blank" rel="noopener noreferrer">فتح الأصل أو تنزيله <i aria-hidden="true" className="bi bi-box-arrow-up-left" /></a>
        </div>
        {changed && <div role="status" className="lib-warning">تم تحديث الملف بعد البحث. بنعرض النسخة الحالية.</div>}
        {formatOf(item) === "pdf"
          ? <Suspense fallback={<p role="status">جاري تجهيز القارئ…</p>}>
            <PDFViewer item={item} requested={changed ? null : requested} refresh={refresh} onError={onError} />
          </Suspense>
          : <FilePreview {...{ item, refresh, onError }} />}
      </>}
    </LibraryDialog>
  );
}
