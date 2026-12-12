
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  sendAIMessage,
  getAIConversations,
  getAIConversation,
  deleteAIConversation,
} from "../services/aiService";

const WELCOME_MESSAGE = {
  role: "model",
  text: "أهلاً بيك في المساعد الذكي لبوابتك الجامعية! 👋\n\nأنا هنا لمساعدتك في المذاكرة وفهم المواد الدراسية والإجابة عن أسئلتك.",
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
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [openingConversation, setOpeningConversation] = useState(false);

  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [retryMessage, setRetryMessage] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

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

  return (
    <div className="container-fluid py-4" dir="rtl">
      {/* Page Header */}
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <div className="d-flex align-items-center gap-3">
          <div
            className="rounded-3 d-flex align-items-center justify-content-center"
            style={{
              width: 55,
              height: 55,
              background: "rgba(8,185,245,0.12)",
              color: "#08b9f5",
              fontSize: 25,
            }}
          >
            <i className="bi bi-robot"></i>
          </div>

          <div>
            <h3 className="fw-bold mb-1">المساعد الذكي</h3>
            <p className="text-secondary mb-0">
              مساعدك الشخصي للتعلم والدراسة
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-outline-info rounded-3"
          onClick={handleNewChat}
          disabled={loading || openingConversation}
        >
          <i className="bi bi-plus-circle me-2"></i>
          محادثة جديدة
        </button>
      </div>

      {/* Main Layout */}
      <div className="row g-3">
        {/* Conversation History */}
        <div className="col-12 col-lg-3">
          <div
            className="card border-0 shadow-sm h-100"
            style={{
              background: "var(--bs-body-bg)",
              borderRadius: 18,
              minHeight: 250,
            }}
          >
            <div className="p-3 border-bottom">
              <div className="d-flex align-items-center justify-content-between">
                <h6 className="fw-bold mb-0">
                  <i className="bi bi-clock-history me-2 text-info"></i>
                  سجل المحادثات
                </h6>

                <span className="badge text-bg-info">
                  {conversations.length}
                </span>
              </div>
            </div>

            <div
              className="p-2"
              style={{
                maxHeight: 550,
                overflowY: "auto",
              }}
            >
              {loadingHistory ? (
                <div className="text-center py-4">
                  <div className="spinner-border spinner-border-sm text-info" />
                  <p className="text-secondary small mt-2 mb-0">
                    جاري تحميل المحادثات...
                  </p>
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-4">
                  <i
                    className="bi bi-chat-square-text"
                    style={{
                      fontSize: 32,
                      color: "var(--bs-secondary-color)",
                    }}
                  ></i>

                  <p className="text-secondary small mt-2 mb-0">
                    لا توجد محادثات سابقة
                  </p>
                </div>
              ) : (
                conversations.map((conversation) => (
                  <div
                    key={conversation._id}
                    className="d-flex align-items-center gap-2 mb-2 p-2 rounded-3"
                    style={{
                      background:
                        activeConversationId === conversation._id
                          ? "rgba(8,185,245,0.12)"
                          : "var(--bs-tertiary-bg)",
                      border:
                        activeConversationId === conversation._id
                          ? "1px solid rgba(8,185,245,0.4)"
                          : "1px solid transparent",
                    }}
                  >
                    <button
                      type="button"
                      className="btn p-0 border-0 text-start flex-grow-1"
                      style={{
                        minWidth: 0,
                        color: "var(--bs-body-color)",
                      }}
                      onClick={() =>
                        handleOpenConversation(conversation._id)
                      }
                      disabled={loading || openingConversation}
                    >
                      <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-chat-dots text-info"></i>

                        <span
                          className="fw-semibold small text-truncate"
                          title={conversation.title}
                        >
                          {conversation.title || "محادثة جديدة"}
                        </span>
                      </div>

                      <div className="text-secondary mt-1 small">
                        {formatDate(conversation.updatedAt)}
                      </div>
                    </button>

                    <button
                      type="button"
                      className="btn btn-sm border-0 text-danger"
                      title="حذف المحادثة"
                      onClick={(e) =>
                        handleDeleteConversation(e, conversation._id)
                      }
                      disabled={loading || openingConversation}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                ))
              )}

              {historyError && (
                <div className="alert alert-danger small mt-2 mb-0">
                  {historyError}

                  <button
                    type="button"
                    className="btn btn-sm btn-link p-0 d-block mt-1"
                    onClick={loadConversations}
                  >
                    إعادة المحاولة
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="col-12 col-lg-9">
          <div
            className="card border-0 shadow-sm overflow-hidden"
            style={{
              background: "var(--bs-body-bg)",
              minHeight: "70vh",
              borderRadius: 18,
            }}
          >
            {/* Chat Header */}
            <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
              <div className="d-flex align-items-center gap-2">
                <span
                  className="rounded-circle"
                  style={{
                    width: 10,
                    height: 10,
                    background: "#20c997",
                    boxShadow: "0 0 10px rgba(32,201,151,0.5)",
                  }}
                />

                <div>
                  <div className="fw-semibold">Gemini AI</div>
                  <div className="text-secondary small">
                    مساعدك الذكي متاح الآن
                  </div>
                </div>
              </div>

              <span className="badge text-bg-info">
                <i className="bi bi-stars me-1"></i>
                AI Assistant
              </span>
            </div>

            {/* Messages */}
            <div
              className="flex-grow-1 p-3 p-md-4"
              style={{
                minHeight: 420,
                maxHeight: "60vh",
                overflowY: "auto",
              }}
            >
              {openingConversation && (
                <div className="text-center text-secondary small mb-3">
                  <span className="spinner-border spinner-border-sm text-info me-2" />
                  جاري فتح المحادثة...
                </div>
              )}

              {messages.map((message, index) => {
                const isUser = message.role === "user";
                const sources = Array.isArray(message.sources)
                  ? message.sources
                  : [];

                return (
                  <div
                    key={`${index}-${message.role}`}
                    className={`d-flex mb-4 ${
                      isUser
                        ? "justify-content-start"
                        : "justify-content-end"
                    }`}
                  >
                    <div
                      className="p-3"
                      style={{
                        width: "fit-content",
                        maxWidth: "min(90%, 750px)",
                        minWidth: "min(120px, 90%)",
                        overflowWrap: "anywhere",
                        lineHeight: 1.8,
                        borderRadius: 16,
                        background: isUser
                          ? "#087fa8"
                          : "var(--bs-tertiary-bg)",
                        color: isUser
                          ? "#fff"
                          : "var(--bs-body-color)",
                      }}
                    >
                      <div className="d-flex align-items-center justify-content-between gap-3 small fw-bold mb-2">
                        <span>
                          {isUser ? (
                            <>
                              <i className="bi bi-person-circle me-1"></i>
                              أنت
                            </>
                          ) : (
                            <>
                              <i className="bi bi-robot me-1"></i>
                              المساعد الذكي
                            </>
                          )}
                        </span>

                        {!isUser && (
                          <button
                            type="button"
                            className="btn btn-sm p-0 border-0"
                            title="نسخ الإجابة"
                            onClick={() =>
                              handleCopy(message.text, index)
                            }
                            style={{
                              color: "var(--bs-secondary-color)",
                            }}
                          >
                            <i
                              className={`bi ${
                                copiedIndex === index
                                  ? "bi-check2"
                                  : "bi-clipboard"
                              }`}
                            ></i>
                          </button>
                        )}
                      </div>

                      {isUser ? (
                        <div style={{ whiteSpace: "pre-wrap" }}>
                          {message.text}
                        </div>
                      ) : (
                        <>
                          <div className="ai-markdown">
                            <ReactMarkdown
                              remarkPlugins={[remarkGfm]}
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
                                  <pre
                                    dir="ltr"
                                    style={{
                                      textAlign: "left",
                                      padding: 12,
                                      borderRadius: 10,
                                      overflowX: "auto",
                                      background: "var(--bs-body-bg)",
                                      border: "1px solid var(--bs-border-color)",
                                    }}
                                  >
                                    {children}
                                  </pre>
                                ),
                                code: ({ children, className }) => (
                                  <code
                                    className={className}
                                    dir="ltr"
                                    style={{
                                      overflowWrap: "anywhere",
                                    }}
                                  >
                                    {children}
                                  </code>
                                ),
                              }}
                            >
                              {message.text}
                            </ReactMarkdown>
                          </div>

                          {/* Lecture Sources */}
                          {sources.length > 0 && (
                            <div className="ai-sources mt-3 pt-3 border-top">
                              <div className="d-flex align-items-center gap-2 mb-2">
                                <i className="bi bi-journal-bookmark-fill text-info"></i>
                                <span className="fw-bold small">
                                  مصادر الإجابة
                                </span>
                                <span className="badge text-bg-info">
                                  {sources.length}
                                </span>
                              </div>

                              <div className="d-flex flex-column gap-2">
                                {sources.map((source, sourceIndex) => (
                                  <div
                                    key={`${source.resourceId || sourceIndex}-${source.pageNumber}`}
                                    className="d-flex align-items-center gap-2 p-2 rounded-3"
                                    style={{
                                      background: "var(--bs-body-bg)",
                                      border: "1px solid var(--bs-border-color)",
                                    }}
                                  >
                                    <div
                                      className="d-flex align-items-center justify-content-center rounded-2"
                                      style={{
                                        width: 36,
                                        height: 36,
                                        flexShrink: 0,
                                        background: "rgba(8,185,245,0.12)",
                                        color: "#08b9f5",
                                      }}
                                    >
                                      <i className="bi bi-file-earmark-pdf"></i>
                                    </div>

                                    <div className="flex-grow-1 min-width-0">
                                      <div className="small fw-semibold">
                                        {source.title || "محاضرة بدون عنوان"}
                                      </div>

                                      <div className="text-secondary" style={{ fontSize: 12 }}>
                                        {source.subject || "مادة غير محددة"}
                                      </div>
                                    </div>

                                    <span
                                      className="badge rounded-pill text-bg-secondary"
                                      style={{ flexShrink: 0 }}
                                    >
                                      صفحة {source.pageNumber}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {/* Loading Indicator */}
              {loading && (
                <div className="d-flex justify-content-end mb-4">
                  <div
                    className="p-3 rounded-4"
                    style={{
                      background: "var(--bs-tertiary-bg)",
                      color: "var(--bs-secondary-color)",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        className="spinner-border spinner-border-sm text-info"
                        role="status"
                      />

                      <span className="small">
                        المساعد الذكي بيجهز الرد...
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="alert alert-danger d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2 py-3">
                  <span>{error}</span>

                  {retryMessage && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        handleSend(null, retryMessage, true)
                      }
                      disabled={loading}
                    >
                      <i className="bi bi-arrow-clockwise me-1"></i>
                      إعادة المحاولة
                    </button>
                  )}
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="border-top p-3">
              <form onSubmit={handleSend}>
                <div className="d-flex gap-2 align-items-end">
                  <textarea
                    ref={inputRef}
                    className="form-control"
                    rows="2"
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
                    style={{
                      resize: "none",
                      borderRadius: 12,
                    }}
                  />

                  <button
                    type="submit"
                    className="btn btn-info text-white"
                    disabled={
                      !input.trim() || loading || openingConversation
                    }
                    style={{
                      height: 48,
                      minWidth: 52,
                      borderRadius: 12,
                    }}
                    title="إرسال الرسالة"
                  >
                    <i className="bi bi-send-fill"></i>
                  </button>
                </div>

                <div className="d-flex justify-content-between flex-wrap gap-2 text-secondary small mt-2">
                  <span>
                    Enter للإرسال · Shift + Enter لسطر جديد
                  </span>

                  <span>{input.length}/4000</span>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Markdown Styling */}
      <style>{`
        .ai-markdown {
          overflow-wrap: anywhere;
          line-height: 1.9;
        }

        .ai-markdown p:last-child {
          margin-bottom: 0;
        }

        .ai-markdown pre {
          max-width: 100%;
          margin: 12px 0;
        }

        .ai-markdown pre code {
          background: transparent;
          padding: 0;
          color: inherit;
        }

        .ai-markdown :not(pre) > code {
          background: rgba(8, 185, 245, 0.12);
          color: #08b9f5;
          padding: 2px 6px;
          border-radius: 5px;
        }

        .ai-markdown table {
          width: 100%;
          border-collapse: collapse;
          margin: 12px 0;
        }

        .ai-markdown th,
        .ai-markdown td {
          border: 1px solid var(--bs-border-color);
          padding: 8px;
          text-align: right;
        }

        .ai-markdown a {
          color: #08b9f5;
        }

        .ai-markdown blockquote {
          border-right: 3px solid #08b9f5;
          padding-right: 12px;
          color: var(--bs-secondary-color);
        }

        .ai-markdown img {
          max-width: 100%;
          height: auto;
        }

        .ai-sources {
          border-color: var(--bs-border-color) !important;
        }
      `}</style>
    </div>
  );
}

export default AIAssistant;
