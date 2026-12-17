import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLibrary } from "../hooks/useLibrary";
import LibraryOverview from "../components/library/LibraryOverview";
import LibraryFilters from "../components/library/LibraryFilters";
import LibraryResults from "../components/library/LibraryResults";
import { FolderDialog, PersonalFolders } from "../components/library/PersonalFolders";
import ResourcePreview from "../components/library/ResourcePreview";
import "../styles/Library.css";

const semesters = { First: "الفصل الأول", Second: "الفصل الثاني", Summer: "الفصل الصيفي" };

export default function Library() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState("grid");
  const [dialog, setDialog] = useState(null);
  const library = useLibrary(params.get("section"));
  const { error, notice, setError, retry, refresh, section } = library;
  const id = params.get("resource");

  function open(resource, page, version) {
    setParams(page ? { resource, page, v: version } : { resource }, { preventScrollReset: true });
  }

  function show(value) {
    setError("");
    setDialog(value);
  }

  return (
    <div className="lib-hub" dir="rtl" data-theme={theme}>
      <header className="lib-between lib-header">
        <div>
          <span>Fayoum University · Faculty of Education</span>
          <h1>المكتبة الدراسية</h1>
          <p>{[user.department, user.academicYear, semesters[user.semester] || user.semester].filter(Boolean).join(" · ")}</p>
        </div>
        <button className="lib-btn" onClick={retry}><i aria-hidden="true" className="bi bi-arrow-clockwise" />تحديث</button>
      </header>
      {error && !dialog && <div className="lib-warning lib-between" role="alert">
        {error}<button className="lib-btn" onClick={retry}>إعادة المحاولة</button>
      </div>}
      {notice && !dialog && <div className="lib-toast" role="status">{notice}</div>}
      <LibraryOverview data={library.summary} open={open} select={library.select} />
      <LibraryFilters {...{ library, view, setView }}>
        {section === "folders" && <PersonalFolders library={library} show={show} />}
      </LibraryFilters>
      <LibraryResults {...{ library, view, open }} organize={(item) => show({ mode: "save", item })} />
      {dialog && <FolderDialog library={library} dialog={dialog} close={() => show(null)} />}
      {id && <ResourcePreview key={params.toString()} id={id} requested={params.get("page")} version={params.get("v")}
        close={() => setParams({}, { replace: true, preventScrollReset: true })} refresh={refresh} onError={setError} />}
    </div>
  );
}
