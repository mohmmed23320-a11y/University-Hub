import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import FahimAvatar from "./FahimAvatar";
import { actions } from "../../utils/fahim";

const markdown = {
  a: ({ children }) => <span>{children}</span>,
  img: () => null,
  table: ({ children }) => <div className="fh-table"><table>{children}</table></div>,
};
const math = [[rehypeKatex, { trust: false, throwOnError: false, maxExpand: 500, maxSize: 12 }]];

function Response({ turn, chat }) {
  const [copied, setCopied] = useState(false);
  const stopped = ["failed", "cancelled"].includes(turn.status);
  async function copy() {
    try {
      await navigator.clipboard.writeText(turn.answer);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch { chat.setError("النسخ التلقائي مش متاح. حدّد النص وانسخه يدويًا."); }
  }
  return (
    <article className="fh-turn">
      <div className="fh-question" dir="auto">{turn.question}</div>
      <div className="fh-reply">
        <FahimAvatar size={32} />
        <div className="fh-body">
          <div className="fh-line"><strong>فهيم</strong>
            <small>{chat.context.mode === "general" ? "معرفة عامة" : "من المصادر الدراسية"}</small>
          </div>
          {turn.status === "stale" || chat.active?.warning ? <small>الإجابة مرتبطة بمصدر اتغيّر أو مبقاش متاح.</small> :
            turn.status === "pending" ? <div className="fh-stream" dir="auto" role="status">
              {turn.answer || turn.stage || "فهيم بيجهز الرد"}<span className="fh-dots" aria-hidden="true">•••</span>
            </div> : <>
              {turn.answer && <div className="fh-markdown" dir="auto">
                <ReactMarkdown skipHtml components={markdown} remarkPlugins={[remarkGfm, remarkMath]} rehypePlugins={math}>
                  {turn.answer}
                </ReactMarkdown>
              </div>}
              {turn.sources?.length > 0 && <div className="fh-sources">
                {turn.sources.map((source) => (
                  <button key={source.chunkId} className="fh-source" onClick={() => chat.source(source)}>
                    <small><i className="bi bi-journal-bookmark" aria-hidden="true" /> {source.subject} · صفحة {source.pageNumber}</small>
                    <strong>{source.title}</strong>
                    <span dir="auto">{source.excerpt}</span>
                    <b>فتح المصدر <i className="bi bi-arrow-up-left" aria-hidden="true" /></b>
                  </button>
                ))}
              </div>}
              {stopped && <p className="fh-note" role="status">{turn.error}</p>}
              <div className="fh-line fh-response-actions">
                {turn.answer && <button className="fh-btn" onClick={copy}>
                  <i className="bi bi-copy" aria-hidden="true" />{copied ? "تم النسخ" : "نسخ"}
                </button>}
                <button className="fh-btn" disabled={!chat.canSend}
                  onClick={() => chat.submit(turn.question, turn.action, turn)}>
                  <i className="bi bi-arrow-repeat" aria-hidden="true" />{stopped ? "إعادة المحاولة" : "إعادة الإجابة"}
                </button>
              </div>
            </>}
        </div>
      </div>
    </article>
  );
}

function Welcome({ chat, suggest }) {
  const { context } = chat;
  const ideas = context.mode === "general" ? [
    ["lightbulb", "شرح مبسط", "اشرحلي الفرق بين الروابط الأيونية والتساهمية بمثال"],
    ["table", "جدول مقارنة", "اعمل جدول مقارنة بين الأحماض والقواعد"],
    ["patch-question", "اختبر فهمي", "اسألني سؤال قصير عن الاتزان الكيميائي واستنى إجابتي"],
  ] : [
    ["journal-text", context.page ? actions.page : context.mode === "resource" ? actions.summary : actions.review, "", context.page ? "page" : context.mode === "resource" ? "summary" : "review"],
    ["bookmark-star", actions.points, "", "points"],
    ["lightbulb", actions.definitions, "", "definitions"],
  ];
  return (
    <div className="fh-welcome">
      <FahimAvatar size={74} />
      <h2>أهلاً بيك، أنا فهيم 👋</h2>
      <p>مساعدك الذكي في المذاكرة. اختار محاضرة أو مادة، أو اسألني سؤال عام.</p>
      <div className="fh-ideas">
        {ideas.map(([icon, title, text, kind]) => (
          <button key={title} onClick={() => suggest(kind || "", text || title)}>
            <i aria-hidden="true" className={"bi bi-" + icon} />{title}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function FahimMessages({ chat, suggest }) {
  const view = useRef(null);
  const stick = useRef(true);
  const [away, setAway] = useState(false);
  const { turns, pending, active } = chat;
  const latest = turns.at(-1);
  useEffect(() => {
    if (stick.current && view.current && (pending || latest)) view.current.scrollTop = view.current.scrollHeight;
  }, [pending, latest, active]);
  useEffect(() => {
    stick.current = true;
    if (view.current) view.current.scrollTop = active?._id || pending?.clientId ? view.current.scrollHeight : 0;
  }, [active?._id, pending?.clientId]);

  return (
    <div className="fh-scroll-wrap">
      <div className="fh-messages" role="log" aria-label="رسائل المحادثة" ref={view}
        onScroll={(event) => {
          const el = event.currentTarget;
          stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 90;
          setAway(!stick.current);
        }}>
        {chat.more && <button className="fh-btn" disabled={chat.busy} onClick={() => chat.open(active._id, turns[0]._id)}>رسائل أقدم</button>}
        {chat.loading && <p role="status">جاري تحميل المحادثة…</p>}
        {!chat.loading && !turns.length && !pending && <Welcome chat={chat} suggest={suggest} />}
        {turns.map((turn) => pending?._id && turn._id === pending._id ? null :
          <Response key={turn._id || turn.clientId} turn={turn} chat={chat} />)}
        {pending && <Response turn={pending} chat={chat} />}
      </div>
      {away && <button aria-label="آخر رسالة" className="fh-btn fh-bottom" onClick={() => {
        view.current.scrollTop = view.current.scrollHeight;
      }}><i className="bi bi-arrow-down" /></button>}
    </div>
  );
}
