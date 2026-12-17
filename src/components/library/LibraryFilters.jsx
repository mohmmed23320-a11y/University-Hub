const tabs = [
  ["all", "collection", "جميع الملفات"], ["Lecture", "journal-text", "المحاضرات"],
  ["Summary", "file-earmark-text", "الملخصات"], ["Book", "book", "الكتب والمراجع"],
  ["Exam", "clipboard-check", "الامتحانات السابقة"], ["favorites", "star", "المفضلة"],
  ["recent", "clock-history", "آخر المشاهدات"], ["folders", "folder2", "مجلداتي"],
];

export default function LibraryFilters({ library, view, setView, children }) {
  const { section, select, filters, hasType, change, input, setInput, summary, clear, folder } = library;
  const { content } = filters;
  const choose = (name, label, options) => (
    <select aria-label={label} className="form-select" value={filters[name]}
      onChange={(event) => change({ [name]: event.target.value })}>
      {name !== "sort" && <option value="">{label}</option>}
      {options.map(([key, title]) => <option key={key} value={key}>{title}</option>)}
    </select>
  );
  return (
    <section className="lib-panel lib-controls" aria-label="تصفح المكتبة">
      <nav className="lib-tabs" aria-label="أقسام المكتبة">
        {tabs.map(([id, icon, title]) => (
          <button key={id} className="lib-btn" aria-pressed={section === id} onClick={() => select(id)}>
            <i className={"bi bi-" + icon} aria-hidden="true" />{title}
          </button>
        ))}
      </nav>
      {children}
      {(section !== "folders" || folder) && <>
        <div className="lib-line lib-search">
          <label className="lib-field">
            <i className="bi bi-search" aria-hidden="true" />
            <input className="form-control" type="search" maxLength={80} value={input}
              aria-label={folder ? "بحث داخل المجلد" : "بحث في المكتبة"}
              placeholder={content ? "ابحث في محتوى ملفات PDF المفهرسة" : "العنوان، اسم الملف، المادة أو كودها"}
              onChange={(event) => setInput(event.target.value)} />
          </label>
          <button className="lib-btn" aria-pressed={content}
            onClick={() => change({ content: !content, format: "" })}>
            <i aria-hidden="true" className="bi bi-file-earmark-pdf" />بحث داخل PDF
          </button>
        </div>
        <div className="lib-line lib-filters">
          {!hasType && choose("type", "كل الأنواع", [...tabs.slice(1, 5).map(([id, , label]) => [id, label]), ["Other", "أخرى"]])}
          {!content && choose("format", "كل الصيغ", (summary?.overview.formats || []).map((ext) => [ext, ext.toUpperCase()]))}
          {section !== "favorites" && choose("favorites", "حالة المفضلة", [["true", "المفضلة فقط"], ["false", "غير المفضلة"]])}
          {choose("completed", "حالة الإنجاز", [["true", "مكتمل"], ["false", "غير مكتمل"]])}
          {!content && choose("sort", "ترتيب الملفات", [
            ["newest", "الأحدث رفعًا"], ["oldest", "الأقدم رفعًا"], ["alphabetical", "أبجديًا"], ["recent", "آخر مشاهدة"],
          ])}
          <button className="lib-btn" onClick={() => clear()}><i aria-hidden="true" className="bi bi-x-circle" />مسح الفلاتر</button>
          {!content && <div className="lib-line lib-switch">
            <button className="lib-btn" aria-label="عرض شبكي" aria-pressed={view === "grid"} onClick={() => setView("grid")}><i aria-hidden="true" className="bi bi-grid" /></button>
            <button className="lib-btn" aria-label="عرض قائمة" aria-pressed={view === "list"} onClick={() => setView("list")}><i aria-hidden="true" className="bi bi-list-ul" /></button>
          </div>}
        </div>
      </>}
    </section>
  );
}
