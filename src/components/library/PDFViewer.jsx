import { useEffect, useMemo, useRef, useState } from "react";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Link } from "react-router-dom";
import { fahimLink } from "../../utils/fahim";
import { saveReadingProgress } from "../../services/libraryService";
import { createPageSaver, downloadBlob } from "../../utils/libraryReader";
import { initialPage, normalizeLibraryText, validPage } from "../../utils/librarySearch";

const assets = import.meta.env.DEV ? "/node_modules/pdfjs-dist/" : "/pdfjs/";

function PDFSearch({ pdf, go }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState([]);
  const [status, setStatus] = useState("");
  const [index, setIndex] = useState(0);
  const needle = normalizeLibraryText(query);

  useEffect(() => {
    if (!needle) return;
    let active = true;
    const timer = setTimeout(async () => {
      const matches = [];
      try {
        // Only extract text, one page at a time. Never render the entire document.
        for (let number = 1; number <= pdf.numPages && active; number++) {
          const page = await pdf.getPage(number);
          if (!active) return;
          const content = await page.getTextContent();
          page.cleanup();
          if (!active) return;
          const text = normalizeLibraryText(content.items.map((item) => item.str).join(" "));
          if (text.includes(needle)) {
            matches.push(number);
            if (matches.length === 1) go(number);
          }
        }
        if (active) {
          setFound(matches);
          setStatus(matches.length ? "" : "لا توجد صفحات مطابقة");
        }
      } catch {
        if (active) setStatus("تعذر البحث داخل الملف");
      }
    }, 400);
    return () => { active = false; clearTimeout(timer); };
  }, [pdf, needle, go]);

  function jump(delta) {
    const next = (index + delta + found.length) % found.length;
    setIndex(next);
    go(found[next]);
  }

  return (
    <div className="lib-line lib-pdf-search">
      <input className="form-control" type="search" aria-label="بحث داخل المستند" placeholder="بحث داخل المستند"
        value={query} maxLength={80} onChange={(event) => {
          const next = event.target.value;
          if (normalizeLibraryText(next) !== needle) {
            setIndex(0);
            setFound([]);
            setStatus(normalizeLibraryText(next) ? "جاري البحث…" : "");
          }
          setQuery(next);
        }} />
      <small role="status">{status}</small>
      {found.length > 0 && <>
        <button className="lib-btn" aria-label="النتيجة السابقة" onClick={() => jump(-1)}><i aria-hidden="true" className="bi bi-chevron-up" /></button>
        <small>{index + 1} من {found.length}</small>
        <button className="lib-btn" aria-label="النتيجة التالية" onClick={() => jump(1)}><i aria-hidden="true" className="bi bi-chevron-down" /></button>
      </>}
    </div>
  );
}

function Reader({ pdf, blob, item, requested, refresh, onError }) {
  const reader = useRef(null);
  const host = useRef(null);
  const canvas = useRef(null);
  const lastPage = useRef(null);
  const [number, go] = useState(() => initialPage(requested, item.progress, pdf.numPages));
  const [width, setWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [rendered, setRendered] = useState(null);
  const [warning, setWarning] = useState("");
  const paint = useMemo(() => ({ number, width, zoom }), [number, width, zoom]);
  const saver = useMemo(() => createPageSaver(async (pages) => {
    try {
      await saveReadingProgress(item._id, { ...pages, fileVersion: item.fileVersion });
      setWarning("");
    } catch (err) {
      const message = err.response?.data?.message || "تعذر حفظ موضع القراءة";
      setWarning(message);
      onError(message);
    }
  }), [item, onError]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(host.current);
    function fullscreenChanged() { setExpanded(Boolean(document.fullscreenElement)); }
    function flush() { if (document.hidden) saver.flush(); }
    document.addEventListener("fullscreenchange", fullscreenChanged);
    document.addEventListener("visibilitychange", flush);
    return () => {
      observer.disconnect();
      document.removeEventListener("fullscreenchange", fullscreenChanged);
      document.removeEventListener("visibilitychange", flush);
      if (lastPage.current) saver.flush().then(refresh);
    };
  }, [saver, refresh]);

  useEffect(() => {
    if (!paint.width) return;
    let cancelled = false;
    let task;
    let page;
    const target = canvas.current;
    async function draw() {
      page = await pdf.getPage(paint.number);
      if (cancelled) return;
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: paint.width * paint.zoom / base.width });
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(12000000 / (viewport.width * viewport.height)));
      target.width = Math.floor(viewport.width * ratio);
      target.height = Math.floor(viewport.height * ratio);
      target.style.width = viewport.width + "px";
      target.style.height = viewport.height + "px";
      task = page.render({ canvas: target, viewport, transform: [ratio, 0, 0, ratio, 0, 0] });
      await task.promise;
      if (!cancelled) {
        host.current.scrollTo(0, 0);
        setRendered({ paint });
        if (lastPage.current !== paint.number) {
          lastPage.current = paint.number;
          saver.visit(paint.number, pdf.numPages);
        }
      }
    }
    draw().catch(() => { if (!cancelled) setRendered({ paint, error: true }); });
    return () => { cancelled = true; task?.cancel(); page?.cleanup(); };
  }, [paint, pdf, saver]);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (reader.current.requestFullscreen) await reader.current.requestFullscreen();
      else setExpanded((value) => !value);
    } catch {
      setExpanded((value) => !value);
    }
  }

  const busy = rendered?.paint !== paint;
  return (
    <div ref={reader} className={"lib-reader" + (expanded ? " lib-expanded" : "")}>
      <div className="lib-line lib-tools">
        <div className="lib-line">
          <button className="lib-btn" aria-label="الصفحة السابقة" disabled={number <= 1} onClick={() => go(number - 1)}><i aria-hidden="true" className="bi bi-chevron-right" /></button>
          <input key={number} className="form-control" aria-label="رقم الصفحة" inputMode="numeric"
            defaultValue={number} onBlur={(event) => {
              const next = validPage(event.target.value, pdf.numPages, number);
              event.target.value = next;
              go(next);
            }} onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }} />
          <span>من {pdf.numPages}</span>
          <button className="lib-btn" aria-label="الصفحة التالية" disabled={number >= pdf.numPages} onClick={() => go(number + 1)}><i aria-hidden="true" className="bi bi-chevron-left" /></button>
        </div>
        <div className="lib-line">
          <button className="lib-btn" aria-label="تصغير" disabled={zoom <= 0.5} onClick={() => setZoom(zoom - 0.25)}><i aria-hidden="true" className="bi bi-dash-lg" /></button>
          <span dir="ltr">{Math.round(zoom * 100)}%</span>
          <button className="lib-btn" aria-label="تكبير" disabled={zoom >= 4} onClick={() => setZoom(zoom + 0.25)}><i aria-hidden="true" className="bi bi-plus-lg" /></button>
          <button className="lib-btn" title="ملاءمة العرض" aria-label="ملاءمة العرض" onClick={() => setZoom(1)}><i aria-hidden="true" className="bi bi-arrows-expand-vertical" /></button>
        </div>
        <div className="lib-line">
          <button className="lib-btn" aria-label={expanded ? "الخروج من ملء الشاشة" : "ملء الشاشة"} onClick={toggleFullscreen}>
            <i aria-hidden="true" className={"bi bi-fullscreen" + (expanded ? "-exit" : "")} />
          </button>
          <button className="lib-btn" onClick={() => downloadBlob(blob, item.fileName)}><i aria-hidden="true" className="bi bi-download" />تنزيل</button>
        </div>
        <PDFSearch pdf={pdf} go={go} />
        <details className="lib-fahim">
          <summary className="lib-btn"><i className="bi bi-stars" aria-hidden="true" />فهيم</summary>
          <div className="lib-panel">
            <Link to={fahimLink(item, "", number)}>اسأل فهيم عن المحاضرة</Link>
            <Link to={fahimLink(item, "summary", number)}>لخص المحاضرة</Link>
            <Link to={fahimLink(item, "page", number)}>اشرح الصفحة الحالية</Link>
          </div>
        </details>
      </div>
      {warning && <div role="alert" className="lib-warning">{warning}</div>}
      <div className="lib-canvas" ref={host} dir="ltr">
        {busy && <div role="status">جاري عرض الصفحة…</div>}
        {!busy && rendered.error && <p role="alert" dir="rtl">تعذر عرض الصفحة. نزّل الملف أو افتح الأصل.</p>}
        <canvas ref={canvas} aria-label={"صفحة " + number} hidden={busy || rendered?.error} />
      </div>
    </div>
  );
}

export default function PDFViewer({ item, ...props }) {
  const [loaded, setLoaded] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let task;
    const timer = setTimeout(() => { controller.abort(); setFailed(true); }, 60000);
    async function load() {
      const [{ getDocument, GlobalWorkerOptions }, response] = await Promise.all([
        import("pdfjs-dist"), fetch(item.fileUrl, { signal }),
      ]);
      if (!response.ok) throw new Error("PDF delivery failed");
      const blob = await response.blob();
      const data = await blob.arrayBuffer();
      if (signal.aborted) return;
      GlobalWorkerOptions.workerSrc = workerUrl;
      task = getDocument({
        data, cMapUrl: assets + "cmaps/", standardFontDataUrl: assets + "standard_fonts/",
        wasmUrl: assets + "wasm/", iccUrl: assets + "iccs/",
      });
      const pdf = await task.promise;
      if (!signal.aborted) setLoaded({ pdf, blob });
    }
    load().catch(() => { if (!signal.aborted) setFailed(true); }).finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); controller.abort(); task?.destroy().catch(() => {}); };
  }, [item]);

  if (failed) return <div role="alert" className="lib-warning">
    تعذر عرض ملف PDF هنا. قد يكون الملف محميًا أو المعاينة محظورة من خدمة التخزين. استخدم «فتح الأصل أو تنزيله».
  </div>;
  if (!loaded) return <div className="lib-empty" role="status"><span className="spinner-border" />جاري تحميل المستند…</div>;
  return <Reader {...loaded} {...props} item={item} />;
}
