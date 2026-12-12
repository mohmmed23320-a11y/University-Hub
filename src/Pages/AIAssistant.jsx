
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  sendAIMessage,
  getAIConversations,
  getAIConversation,
  deleteAIConversation,
} from "../services/aiService";

import "./AIAssistant.scss";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const WELCOME_MESSAGE = {
  role: "model",
  text: "أهلاً بيك في المساعد الذكي لبوابتك الجامعية! 👋\n\nأنا مساعدك الدراسي، أقدر أساعدك في فهم المحاضرات، شرح المفاهيم، حل المسائل، وتلخيص المواد الدراسية.\n\n**ابدأ بسؤالي عن أي موضوع دراسي تحب تفهمه.**",
  sources: [],
};

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("ar-EG", {
    day: "numeric",
    month: "short",
  });
}

function AIAssistant() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);

  const [input, setInput] = useState("");
  const [searchHistory, setSearchHistory] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [openingConversation, setOpeningConversation] = useState(false);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [retryMessage, setRetryMessage] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const isWelcome =
    messages.length === 1 && messages[0] === WELCOME_MESSAGE;

  const loadConversations = async () => {
    try {
      setHistoryError("");

      const response = await getAIConversations();

      if (response?.success) {
        setConversations(response.conversations || []);
      }
    } catch (err) {
      console.error("Failed to load AI conversations:", err);

      setHistoryError(
        err.response?.data?.message || "تعذر تحميل سجل المحادثات."
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  const handleNewChat = () => {
    if (loading || openingConversation) return;

    setActiveConversationId(null);
    setMessages([WELCOME_MESSAGE]);
    setInput("");
    setError("");
    setRetryMessage("");
    setCopiedIndex(null);

    inputRef.current?.focus();
  };

  const handleOpenConversation = async (conversationId) => {
    if (
      loading ||
      openingConversation ||
      conversationId === activeConversationId
    ) {
      return;
    }

    try {
      setOpeningConversation(true);
      setError("");
      setHistoryError("");

      const response = await getAIConversation(conversationId);

      if (!response?.success || !response?.conversation) {
        throw new Error("تعذر فتح المحادثة.");
      }

      const conversation = response.conversation;

      setActiveConversationId(conversation._id);

      setMessages(
        conversation.messages?.length
          ? conversation.messages.map((message) => ({
              ...message,
              sources: Array.isArray(message.sources)
                ? message.sources
                : [],
            }))
          : [WELCOME_MESSAGE]
      );

      setInput("");
      setRetryMessage("");
      setCopiedIndex(null);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "حصلت مشكلة أثناء فتح المحادثة."
      );
    } finally {
      setOpeningConversation(false);
    }
  };

  const handleDeleteConversation = async (e, conversationId) => {
    e.stopPropagation();

    if (loading || openingConversation) return;

    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه المحادثة؟ لا يمكن التراجع عن هذا الإجراء."
    );

    if (!confirmed) return;

    try {
      setHistoryError("");

      await deleteAIConversation(conversationId);

      setConversations((prev) =>
        prev.filter((item) => item._id !== conversationId)
      );

      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([WELCOME_MESSAGE]);
        setInput("");
        setError("");
        setRetryMessage("");
      }
    } catch (err) {
      setHistoryError(
        err.response?.data?.message ||
          "تعذر حذف المحادثة. حاول مرة أخرى."
      );
    }
  };

  const handleSend = async (e, customMessage, isRetry = false) => {
    e?.preventDefault();

    const message = (customMessage ?? input).trim();

    if (!message || loading || openingConversation) return;

    if (!isRetry) {
      setMessages((prev) => [
        ...prev,
        { role: "user", text: message, sources: [] },
      ]);
    }

    setInput("");
    setError("");
    setRetryMessage("");
    setLoading(true);

    try {
      const response = await sendAIMessage(
        message,
        activeConversationId
      );

      if (!response?.success || !response?.reply) {
        throw new Error("لم يصل رد صحيح من المساعد الذكي.");
      }

      if (response.conversationId) {
        setActiveConversationId(response.conversationId);
      }

      if (response.conversation) {
        setConversations((prev) => [
          response.conversation,
          ...prev.filter(
            (item) => item._id !== response.conversation._id
          ),
        ]);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: response.reply,
          sources: Array.isArray(response.sources)
            ? response.sources
            : [],
        },
      ]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "حصلت مشكلة أثناء الاتصال بالمساعد الذكي."
      );

      setRetryMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex((current) =>
          current === index ? null : current
        );
      }, 2000);
    } catch {
      setError("تعذر نسخ الإجابة. حاول مرة أخرى.");
    }
  };

  const filteredConversations = conversations.filter((conversation) =>
    (conversation.title || "محادثة جديدة")
      .toLowerCase()
      .includes(searchHistory.toLowerCase())
  );

  return (
    <div className="ai-page" dir="rtl">
      <div className="ai-workspace">

        {/* Conversation Sidebar */}
        <aside className="ai-sidebar">
          <div className="ai-sidebar-header">
            <div className="ai-brand">
              <div className="ai-brand-icon">
                <i className="bi bi-mortarboard-fill" />
              </div>

              <div>
                <h5>المحادثات</h5>
                <span>مساحتك الدراسية</span>
              </div>
            </div>

            <button
              type="button"
              className="ai-add-chat"
              onClick={handleNewChat}
              disabled={loading || openingConversation}
              title="محادثة جديدة"
            >
              <i className="bi bi-plus-lg" />
            </button>
          </div>

          <div className="ai-search-box">
            <i className="bi bi-search" />

            <input
              type="search"
              value={searchHistory}
              onChange={(e) => setSearchHistory(e.target.value)}
              placeholder="ابحث في المحادثات..."
              aria-label="البحث في المحادثات"
            />
          </div>

          <div className="ai-history-heading">
            <span>سجل المحادثات</span>
            <span className="ai-history-count">
              {conversations.length}
            </span>
          </div>

          <div className="ai-history-list">
            {loadingHistory ? (
              <div className="ai-history-empty">
                <span className="spinner-border spinner-border-sm" />
                <span>جاري تحميل المحادثات...</span>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="ai-history-empty">
                <i className="bi bi-chat-square-text" />

                <span>
                  {searchHistory
                    ? "لا توجد نتائج مطابقة"
                    : "لا توجد محادثات سابقة"}
                </span>

                <small>ستظهر محادثاتك هنا تلقائيًا.</small>
              </div>
            ) : (
              filteredConversations.map((conversation) => (
                <div
                  key={conversation._id}
                  className={`ai-history-item ${
                    activeConversationId === conversation._id
                      ? "active"
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    className="ai-history-open"
                    onClick={() =>
                      handleOpenConversation(conversation._id)
                    }
                    disabled={loading || openingConversation}
                  >
                    <i className="bi bi-chat-dots" />

                    <span className="ai-history-title">
                      {conversation.title || "محادثة جديدة"}
                    </span>

                    <small>
                      {formatDate(conversation.updatedAt)}
                    </small>
                  </button>

                  <button
                    type="button"
                    className="ai-history-delete"
                    title="حذف المحادثة"
                    onClick={(e) =>
                      handleDeleteConversation(e, conversation._id)
                    }
                    disabled={loading || openingConversation}
                  >
                    <i className="bi bi-trash3" />
                  </button>
                </div>
              ))
            )}

            {historyError && (
              <div className="ai-history-error">
                <p>{historyError}</p>

                <button type="button" onClick={loadConversations}>
                  إعادة المحاولة
                </button>
              </div>
            )}
          </div>

          <div className="ai-sidebar-footer">
            <div className="ai-secure-icon">
              <i className="bi bi-shield-check" />
            </div>

            <div>
              <strong>محادثاتك بأمان</strong>
              <span>محفوظة داخل حسابك الجامعي</span>
            </div>
          </div>
        </aside>

        {/* Main Chat */}
        <main className="ai-main">
          <header className="ai-topbar">
            <div className="ai-topbar-info">
              <div className="ai-bot-avatar">
                <i className="bi bi-stars" />
              </div>

              <div>
                <h5>المساعد الذكي</h5>
                <span>
                  <span className="ai-online-dot" />
                  مساعدك الشخصي للتعلم والدراسة
                </span>
              </div>
            </div>

            <div className="ai-topbar-badge">
              <i className="bi bi-stars" />
              <span>Gemini AI</span>
            </div>
          </header>

          <section className="ai-messages">
            {openingConversation && (
              <div className="ai-opening">
                <span className="spinner-border spinner-border-sm" />
                جاري فتح المحادثة...
              </div>
            )}

            {isWelcome && (
              <div className="ai-welcome">
                <div className="ai-welcome-glow" />

                <div className="ai-welcome-icon">
                  <i className="bi bi-stars" />
                </div>

                <span className="ai-welcome-eyebrow">
                  UNIVERSITY HUB AI
                </span>

                <h2>
                  أهلاً بيك في
                  <span> مساعدك الذكي</span>
                </h2>

                <p>
                  اسأل، افهم، وتعلم. أنا هنا لمساعدتك في رحلتك الجامعية.
                </p>

                <div className="ai-suggestions">
                  <button
                    type="button"
                    onClick={() =>
                      handleSend(
                        null,
                        "اشرح لي قانون نيوتن الثاني مع أمثلة."
                      )
                    }
                    disabled={loading || openingConversation}
                  >
                    <i className="bi bi-lightbulb" />
                    <span>اشرح لي مفهومًا علميًا</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSend(
                        null,
                        "ساعدني في تلخيص محاضرة دراسية."
                      )
                    }
                    disabled={loading || openingConversation}
                  >
                    <i className="bi bi-journal-text" />
                    <span>لخص لي محاضرة</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleSend(
                        null,
                        "أنشئ لي أسئلة للمراجعة والاختبار."
                      )
                    }
                    disabled={loading || openingConversation}
                  >
                    <i className="bi bi-patch-question" />
                    <span>أنشئ أسئلة للمذاكرة</span>
                  </button>
                </div>
              </div>
            )}

            {messages.map((message, index) => {
              // لا نعرض رسالة الترحيب كفقاعة ثانية.
              if (message === WELCOME_MESSAGE) return null;

              const isUser = message.role === "user";
              const sources = Array.isArray(message.sources)
                ? message.sources
                : [];

              return (
                <div
                  key={`${index}-${message.role}`}
                  className={`ai-message-row ${
                    isUser ? "user-message-row" : "bot-message-row"
                  }`}
                >
                  {!isUser && (
                    <div className="ai-message-avatar">
                      <i className="bi bi-robot" />
                    </div>
                  )}

                  <div
                    className={`ai-message-bubble ${
                      isUser ? "user-bubble" : "bot-bubble"
                    }`}
                  >
                    <div className="ai-message-meta">
                      <span>{isUser ? "أنت" : "المساعد الذكي"}</span>

                      {!isUser && (
                        <button
                          type="button"
                          className="ai-copy-btn"
                          title="نسخ الإجابة"
                          onClick={() => handleCopy(message.text, index)}
                        >
                          <i
                            className={`bi ${
                              copiedIndex === index
                                ? "bi-check2"
                                : "bi-clipboard"
                            }`}
                          />

                          <span>
                            {copiedIndex === index ? "تم النسخ" : "نسخ"}
                          </span>
                        </button>
                      )}
                    </div>

                    {isUser ? (
                      <div className="ai-user-text">{message.text}</div>
                    ) : (
                      <>
                        <div className="ai-markdown">
                        <ReactMarkdown
  remarkPlugins={[remarkGfm, remarkMath]}
  rehypePlugins={[rehypeKatex]}
  components={{
    a: ({ children, href }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {children}
      </a>
    ),
    pre: ({ children }) => (
      <pre dir="ltr">{children}</pre>
    ),
    code: ({ children, className }) => (
      <code className={className} dir="ltr">
        {children}
      </code>
    ),
  }}
>
  {message.text}
</ReactMarkdown>
                        </div>

                        {sources.length > 0 && (
                          <div className="ai-sources">
                            <div className="ai-sources-heading">
                              <div className="ai-sources-heading-icon">
                                <i className="bi bi-journal-bookmark" />
                              </div>

                              <span>مصادر الإجابة</span>

                              <span className="ai-source-count">
                                {sources.length}
                              </span>
                            </div>

                            <div className="ai-source-grid">
                              {sources.map((source, sourceIndex) => (
                                <div
                                  key={`${source.resourceId || sourceIndex}-${source.pageNumber}`}
                                  className="ai-source-item"
                                >
                                  <div className="ai-source-icon">
                                    <i className="bi bi-file-earmark-pdf" />
                                  </div>

                                  <div className="ai-source-info">
                                    <strong>
                                      {source.title || "محاضرة بدون عنوان"}
                                    </strong>

                                    <span>
                                      {source.subject || "مادة غير محددة"}
                                    </span>

                                    <small>
                                      صفحة {source.pageNumber}
                                    </small>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {isUser && (
                    <div className="ai-user-avatar">
                      <i className="bi bi-person-fill" />
                    </div>
                  )}
                </div>
              );
            })}

            {loading && (
              <div className="ai-message-row bot-message-row">
                <div className="ai-message-avatar">
                  <i className="bi bi-robot" />
                </div>

                <div className="ai-typing-bubble">
                  <div className="ai-typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <span>جاري تجهيز الرد...</span>
                </div>
              </div>
            )}

            {error && (
              <div className="ai-error">
                <div>
                  <i className="bi bi-exclamation-circle" />
                  <span>{error}</span>
                </div>

                {retryMessage && (
                  <button
                    type="button"
                    onClick={() =>
                      handleSend(null, retryMessage, true)
                    }
                    disabled={loading}
                  >
                    <i className="bi bi-arrow-clockwise" />
                    إعادة المحاولة
                  </button>
                )}
              </div>
            )}

            <div ref={messagesEndRef} />
          </section>

          <footer className="ai-composer">
            <form onSubmit={handleSend}>
              <div className="ai-composer-box">
                <div className="ai-composer-tools">
                  <span title="اسأل عن محاضراتك">
                    <i className="bi bi-book" />
                  </span>

                  <span title="المساعد الذكي">
                    <i className="bi bi-stars" />
                  </span>
                </div>

                <textarea
                  ref={inputRef}
                  rows="1"
                  placeholder="اكتب سؤالك هنا..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      !e.shiftKey &&
                      !e.nativeEvent.isComposing
                    ) {
                      e.preventDefault();
                      e.currentTarget.form?.requestSubmit();
                    }
                  }}
                  disabled={loading || openingConversation}
                  maxLength={4000}
                />

                <button
                  type="submit"
                  className="ai-send-btn"
                  disabled={
                    !input.trim() || loading || openingConversation
                  }
                  title="إرسال الرسالة"
                >
                  <i className="bi bi-send-fill" />
                </button>
              </div>

              <div className="ai-composer-footer">
                <span>
                  <i className="bi bi-keyboard" />
                  Enter للإرسال · Shift + Enter لسطر جديد
                </span>

                <span>{input.length}/4000</span>
              </div>
            </form>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default AIAssistant;
