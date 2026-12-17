import { useLayoutEffect, useState } from "react";
import { actions, quickActions } from "../../utils/fahim";

export default function FahimComposer({ chat, editor, suggest }) {
  const [menu, setMenu] = useState(false);
  const { draft, context, pending, busy, turns, usage } = chat;
  useLayoutEffect(() => {
    const input = editor.current;
    input.style.setProperty("height", "auto");
    input.style.setProperty("height", Math.min(input.scrollHeight, 145) + "px");
  }, [editor, draft]);

  return (
    <div className="fh-compose">
      {menu && <div className="fh-actions">
        {quickActions(context, turns.length).map((key) => <button className="fh-btn" key={key} disabled={busy}
          onClick={() => {
            setMenu(false);
            const prefix = ["simplify", "explain", "example"].includes(key) || (context.mode === "general" && !turns.length);
            suggest(key, actions[key] + (prefix ? " " + draft : ""));
          }}>{actions[key]}</button>)}
      </div>}
      <form className="fh-input" onSubmit={(e) => { e.preventDefault(); setMenu(false); chat.submit(); }}>
        <button className="fh-btn" type="button" disabled={busy} aria-label="أدوات المذاكرة" title="أدوات المذاكرة"
          aria-expanded={menu} onClick={() => setMenu(!menu)}><i className="bi bi-stars" /></button>
        <textarea dir={draft ? "auto" : "rtl"} rows={1} ref={editor} value={draft} disabled={busy} maxLength={4000}
          aria-label="اكتب سؤالك" placeholder={pending ? "فهيم بيكتب…" : "اكتب سؤالك هنا…"}
          onChange={(e) => {
            chat.setDraft(e.target.value);
            if (!e.target.value.startsWith(actions[chat.action])) chat.setAction("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              e.currentTarget.form.requestSubmit();
            }
          }} />
        {pending ? <button type="button" className="fh-btn fh-stop" aria-label="إيقاف الرد" title="إيقاف الرد" onClick={chat.stop}>
          <i className="bi bi-stop-fill" /></button> :
          <button type="submit" className="fh-btn fh-primary" aria-label="إرسال السؤال" title="إرسال السؤال" disabled={!draft.trim() || !chat.canSend}>
            <i className="bi bi-arrow-up" />
          </button>}
      </form>
      <div className="fh-line fh-disclaimer">
        <small>راجع المعلومات المهمة مع مراجعك.</small>
        <small className="fh-end">{draft.length > 3500 ? draft.length + " / 4000" : usage && "متبقي " + usage.remaining + " طلب اليوم"}</small>
      </div>
    </div>
  );
}
