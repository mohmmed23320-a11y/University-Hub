import { useCallback, useEffect, useState } from "react";
import * as api from "../services/libraryService";
import { normalizeLibraryText } from "../utils/librarySearch";

const defaults = { q: "", sort: "newest", type: "", format: "", favorites: "", completed: "", content: false, page: 1 };

export function useLibrary(initial) {
  const [section, setSection] = useState(initial === "favorites" ? "favorites" : initial === "completed" ? "Lecture" : "all");
  const [folderId, setFolderId] = useState("");
  const [filters, setFilters] = useState(() => initial === "completed" ? { ...defaults, completed: "true" } : defaults);
  const [input, setInput] = useState("");
  const [revision, setRevision] = useState(0);
  const [folderRevision, setFolderRevision] = useState(0);
  const [summary, setSummary] = useState(null);
  const [folders, setFolders] = useState([]);
  const [result, setResult] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const refresh = useCallback(() => setRevision((n) => n + 1), []);
  const refreshFolders = useCallback(() => setFolderRevision((n) => n + 1), []);
  const change = (patch) => setFilters((old) => ({ ...old, page: 1, ...patch }));
  const clear = (tab = section) => {
    setInput("");
    setFilters({ ...defaults, sort: tab === "recent" ? "recent" : "newest" });
  };
  const select = (tab, id = "") => {
    setSection(tab);
    setFolderId(id);
    clear(tab);
  };

  useEffect(() => {
    if (input === filters.q) return;
    const timer = setTimeout(() => setFilters((prev) => ({ ...prev, q: input, page: 1 })), 350);
    return () => clearTimeout(timer);
  }, [input, filters.q]);

  useEffect(() => {
    let active = true;
    api.getLibraryOverview().then((data) => {
      if (active) setSummary(data);
    }).catch(() => { if (active) setError("تعذر تحميل إحصائيات المكتبة"); });
    return () => { active = false; };
  }, [revision]);

  useEffect(() => {
    let active = true;
    api.getLibraryFolders().then((data) => {
      if (active) setFolders(data.folders);
    }).catch(() => { if (active) setError("تعذر تحميل المجلدات"); });
    return () => { active = false; };
  }, [folderRevision]);

  const folder = folders.find((item) => item._id === folderId);
  const hasType = ["Lecture", "Book", "Summary", "Exam"].includes(section);
  const { content, ...params } = filters;
  if (hasType) params.type = section;
  if (section === "favorites") params.favorites = "true";
  if (section === "recent") params.recent = "true";
  if (folderId) params.folder = folderId;
  const needsQuery = content && normalizeLibraryText(params.q).length < 2;
  const skip = needsQuery || (section === "folders" && !folder);
  const key = JSON.stringify({ content, params });
  const folderVersion = folderId ? folderRevision : 0;

  useEffect(() => {
    if (skip) return;
    const controller = new AbortController();
    const { content, params } = JSON.parse(key);
    const request = content ? api.getLibrarySearch : api.getLibraryResources;
    request(params, controller.signal).then((data) => {
      if (controller.signal.aborted) return;
      if (params.page > Math.max(1, data.pages)) {
        setFilters((old) => ({ ...old, page: Math.max(1, data.pages) }));
      } else {
        setResult({ ...data, key });
      }
    }).catch((err) => {
      if (!controller.signal.aborted) setResult({ key, error: err.response?.data?.message || "تعذر تحميل النتائج" });
    });
    return () => controller.abort();
  }, [key, skip, revision, folderVersion]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  async function mutate(action, message, personalFolder = false) {
    setBusy(true);
    setError("");
    try {
      const value = await action();
      if (personalFolder) refreshFolders();
      else refresh();
      setNotice(message);
      return value;
    } catch (err) {
      setError(err.response?.data?.message || "تعذر حفظ التغيير. حاول مرة أخرى.");
      return null;
    } finally {
      setBusy(false);
    }
  }

  return {
    section, select, folder, folders, filters, input, setInput, change, clear, hasType,
    summary, result: result.key === key && !skip ? result : null, needsQuery, skip,
    busy, mutate, notice, setNotice, error, setError, refresh,
    retry: () => { setError(""); refresh(); refreshFolders(); },
  };
}
