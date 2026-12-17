import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import * as api from "../services/fahimService";
import { actions, contextWarning, initialContext } from "../utils/fahim";
import { resourceLink } from "../utils/librarySearch";

const message = (err) => err.response?.data?.message || (err.status && err.message) || "حصلت مشكلة في الاتصال. حاول تاني.";
const newId = () => crypto.randomUUID();
const general = { mode: "general", resourceIds: [] };

export function useFahim() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [context, setContext] = useState(() => initialContext(params));
  const [active, setActive] = useState(null);
  const [turns, setTurns] = useState([]);
  const [more, setMore] = useState(false);
  const [pending, setPending] = useState(null);
  const [loading, setLoading] = useState(Boolean(params.get("c")));
  const [error, setError] = useState("");
  const [catalog, setCatalog] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [usage, setUsage] = useState(null);
  const [revision, setRevision] = useState(0);
  const fromViewer = params.has("resource") && ["summary", "page"].includes(params.get("action")) ? params.get("action") : "";
  const [draft, setDraft] = useState(() => actions[fromViewer] || "");
  const [action, setAction] = useState(fromViewer);
  const opening = useRef(null);
  const sending = useRef(null);
  const createId = useRef(null);
  const startup = useRef(params.get("c"));

  const reload = useCallback(() => {
    api.getCatalog().then(setCatalog).catch((e) => setError(message(e)));
    api.getPreferences().then((r) => setPreferences(r.preferences)).catch((e) => setError(message(e)));
    api.getUsage().then((r) => setUsage(r.usage)).catch((e) => setError(message(e)));
  }, []);

  const open = useCallback(async (id, before) => {
    opening.current?.abort();
    const request = new AbortController();
    opening.current = request;
    setLoading(true);
    setError("");
    try {
      const data = await api.getMessages(id, before, request.signal);
      if (request.signal.aborted) return;
      setActive(data.conversation);
      setContext(data.conversation.context);
      setMore(data.hasMore);
      setTurns((old) => before ? [...data.turns, ...old] : data.turns);
      if (!before) {
        setDraft("");
        setAction("");
        setParams((old) => old.get("c") === id ? old : { c: id }, { replace: true });
      }
    } catch (err) {
      if (!request.signal.aborted) setError(message(err));
    } finally {
      if (!request.signal.aborted) setLoading(false);
    }
  }, [setParams]);

  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => {
      if (!live) return;
      reload();
      if (startup.current) {
        const id = startup.current;
        startup.current = null;
        if (/^[a-f\d]{24}$/i.test(id)) open(id);
        else setLoading(false);
      }
    });
    return () => { live = false; };
  }, [reload, open]);

  useEffect(() => () => {
    sending.current?.abort();
    opening.current?.abort();
  }, []);

  const interrupted = turns.at(-1)?.status === "pending";
  useEffect(() => {
    if (!active || !interrupted || pending) return;
    const timer = setTimeout(() => open(active._id), 2500);
    return () => clearTimeout(timer);
  }, [active, interrupted, pending, open]);

  function start(next = general, text = "", quick = "") {
    opening.current?.abort();
    createId.current = null;
    if (params.size) setParams({}, { replace: true });
    setActive(null);
    setLoading(false);
    setTurns([]);
    setMore(false);
    setError("");
    setContext(next);
    setDraft(text);
    setAction(quick);
  }

  const selected = catalog?.resources.find((r) => r._id === context.resourceIds?.[0]);
  const changed = params.get("v") && selected && Number(params.get("v")) !== selected.fileVersion;
  const warning = active?.warning || (changed ? "نسخة المحاضرة اتغيّرت. ابدأ بالنسخة الحالية." : contextWarning(context, catalog));
  const busy = Boolean(pending || loading || interrupted);
  const canSend = !busy && !warning && Boolean(preferences);
  const back = context.mode === "resource" && selected ?
    resourceLink(selected._id, context.page || params.get("returnPage"), selected.fileVersion) : null;

  async function submit(text = draft, kind = action, retry) {
    const question = text.trim();
    if (!question || !canSend || sending.current || question.length > 4000) return;
    const controller = new AbortController();
    sending.current = controller;
    const regenerate = retry?._id && retry.answer;
    const clientId = regenerate ? newId() : retry?.clientId || newId();
    const entry = { clientId, question, action: kind, answer: "", status: "pending", _id: retry?._id };
    let turnId = entry._id;
    let chat = active;
    const replace = (turn) => setTurns((old) => retry ?
      old.map((row) => row === retry ? turn : row) : [...old, turn]);
    setPending(entry);
    setDraft("");
    setAction("");
    setError("");
    try {
      if (!chat) {
        createId.current ||= newId();
        chat = await api.createChat({ clientId: createId.current, context }, controller.signal);
        setActive(chat);
        const next = { c: chat._id };
        if (params.get("returnPage")) next.returnPage = params.get("returnPage");
        setParams(next, { replace: true });
      }
      const data = regenerate ? { turnId: retry._id, clientId } : { question, action: kind, clientId };
      const turn = await api.generate(chat._id, data, controller.signal, (event) => {
        if (event.type === "start") {
          turnId = event.id;
          setActive((old) => ({ ...old, title: event.title }));
        }
        if (event.type === "delta") setPending((old) => ({ ...old, answer: old.answer + event.text }));
        if (event.type === "stage") setPending((old) => ({ ...old, stage: event.text }));
      });
      replace(turn);
    } catch (err) {
      const cancelled = controller.signal.aborted;
      if (err.status === 409 || err.response?.status === 409) {
        reload();
        if (chat) {
          await open(chat._id);
          setError(message(err));
          return;
        }
      }
      replace({
        ...(retry || entry), _id: turnId, status: cancelled ? "cancelled" : "failed",
        error: cancelled ? "تم إيقاف الرد." : message(err),
      });
    } finally {
      sending.current = null;
      setPending(null);
      setRevision((n) => n + 1);
      api.getUsage().then((r) => setUsage(r.usage)).catch(() => {});
    }
  }

  async function edit(row, patch) {
    try {
      if (patch) {
        const updated = await api.changeChat(row._id, patch);
        if (active?._id === row._id) setActive((old) => ({ ...old, ...updated }));
      } else {
        await api.deleteChat(row._id);
        if (row._id === active?._id) start();
      }
      setRevision((value) => value + 1);
    } catch (err) { setError(message(err)); }
  }

  async function source(hit) {
    try {
      const fresh = await api.getSource(active._id, hit.chunkId);
      navigate(resourceLink(fresh.resourceId, fresh.pageNumber, fresh.fileVersion));
    } catch (err) {
      if (err.response?.status === 409) {
        await open(active._id);
        setActive((old) => old?._id === active._id ? { ...old, warning: message(err) } : old);
        reload();
      } else setError(message(err));
    }
  }

  async function updatePreferences(next) {
    try { setPreferences((await api.savePreferences(next)).preferences); }
    catch (err) { setError(message(err)); }
  }

  return {
    context, active, turns, more, pending, loading, error, setError, catalog, preferences, usage,
    revision, draft, setDraft, action, setAction, warning, changed, busy, canSend, back,
    reload, open, start, submit, stop: () => sending.current?.abort(), edit, source, updatePreferences,
  };
}
