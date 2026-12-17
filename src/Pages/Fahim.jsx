import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useFahim } from "../hooks/useFahim";
import FahimAvatar from "../components/fahim/FahimAvatar";
import FahimHistory from "../components/fahim/FahimHistory";
import FahimContext, { Preferences } from "../components/fahim/FahimContext";
import FahimMessages from "../components/fahim/FahimMessages";
import FahimComposer from "../components/fahim/FahimComposer";
import FahimDialog from "../components/fahim/FahimDialog";
import "../styles/Fahim.css";

export default function Fahim() {
  const chat = useFahim();
  const editor = useRef(null);
  const panel = useRef(null);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const resize = () => {
      const keyboard = viewport.scale === 1 && window.innerHeight - viewport.height > 100;
      panel.current?.style.setProperty("--fh-height", keyboard ? viewport.height + "px" : "100dvh");
    };
    resize();
    viewport.addEventListener("resize", resize);
    return () => viewport.removeEventListener("resize", resize);
  }, []);
  const [collapsed, setCollapsed] = useState(false);
  const [modal, setModal] = useState("");
  const close = () => setModal("");
  function suggest(kind, text) {
    chat.setAction(kind);
    chat.setDraft(text);
    editor.current.focus();
  }
  return (
    <div ref={panel} className={"fh-app" + (collapsed ? " fh-collapsed" : "")} dir="rtl">
      {!collapsed && <div className="fh-desktop"><FahimHistory key={chat.revision} chat={chat} /></div>}
      <section className="fh-main" aria-label="فهيم">
        <header className="fh-line fh-header">
          <button className="fh-btn" aria-label="سجل المحادثات" title="سجل المحادثات" onClick={() => {
            if (window.matchMedia("(max-width: 900px)").matches) setModal("history");
            else setCollapsed(!collapsed);
          }}><i className="bi bi-layout-sidebar-reverse" /></button>
          <FahimAvatar />
          <div className="fh-heading">
            <h1>فهيم</h1>
            <small>{chat.active?.title || "مساعدك الدراسي"}</small>
          </div>
          <button className="fh-btn fh-end" disabled={chat.busy} aria-label="بدء محادثة جديدة" title="محادثة جديدة" onClick={() => chat.start()}><i className="bi bi-plus-lg" /></button>
          <button className="fh-btn" disabled={!chat.preferences || chat.busy} aria-label="تفضيلات فهيم" title="تفضيلات فهيم" onClick={() => setModal("preferences")}><i className="bi bi-sliders" /></button>
        </header>
        <FahimContext chat={chat} />
        {chat.back && <Link className="fh-return" to={chat.back}>الرجوع للمحاضرة <i className="bi bi-arrow-left" /></Link>}
        {chat.error && <div className="fh-line fh-note" role="alert">
          {chat.error}
          <button className="fh-btn" onClick={() => { chat.setError(""); chat.reload(); }}>تحديث</button>
        </div>}
        <FahimMessages chat={chat} suggest={suggest} />
        <FahimComposer chat={chat} editor={editor} suggest={suggest} />
      </section>
      {modal === "history" && <FahimDialog title="محادثاتي" drawer close={close}><FahimHistory chat={chat} close={close} /></FahimDialog>}
      {modal === "preferences" && <Preferences chat={chat} close={close} />}
    </div>
  );
}
