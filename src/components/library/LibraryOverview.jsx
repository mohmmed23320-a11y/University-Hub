export default function LibraryOverview({ data, open, select }) {
  if (!data) return null;
  const { overview, continuing } = data;
  return (
    <>
      <div className="lib-stats">
        {[
          ["all", "files", "ملفات متاحة", overview.total],
          ["favorites", "star", "المفضلة", overview.favorites],
          ["recent", "clock-history", "ملفات فتحتها", overview.recentlyOpened],
          ["Lecture", "check2-circle", "محاضرات مكتملة", overview.completedLectures + " / " + overview.lectures],
        ].map(([id, icon, label, value]) => (
          <button key={id} className="lib-panel lib-stat" onClick={() => select(id)}>
            <i className={"bi bi-" + icon} aria-hidden="true" />
            <span>{label}</span><strong dir="ltr">{value}</strong>
          </button>
        ))}
      </div>
      {overview.bySubject.length > 0 && (
        <details className="lib-panel lib-subjects">
          <summary>إنجاز المحاضرات حسب المادة</summary>
          <div className="lib-grid">
            {overview.bySubject.map(({ _id, name, total, completed }) => (
              <div key={_id}>
                <div className="lib-between"><strong>{name}</strong><span>{completed} من {total}</span></div>
                <progress aria-label={name} max={total} value={completed} />
              </div>
            ))}
          </div>
        </details>
      )}
      {continuing.length > 0 && (
        <section className="lib-resume">
          <div className="lib-between">
            <h2>تابع القراءة</h2>
            <button className="lib-btn" onClick={() => select("recent")}>آخر المشاهدات <i aria-hidden="true" className="bi bi-arrow-left" /></button>
          </div>
          <div className="lib-grid">
            {continuing.map((item) => (
              <button className="lib-panel" key={item._id} onClick={() => open(item._id)}>
                <small>{item.subject.name}</small>
                <strong>{item.title}</strong>
                <progress max="100" value={item.progress.percentage} />
                <span>صفحة {item.progress.currentPage} من {item.progress.totalPages} <i aria-hidden="true" className="bi bi-arrow-left-circle" /></span>
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
