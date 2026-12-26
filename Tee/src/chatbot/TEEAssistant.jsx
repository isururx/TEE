import { useEffect, useRef, useState } from "react";
import {
  Bot, X, Send, Sparkles, Leaf, RotateCcw, LoaderCircle,
  MessageCircle, ShieldCheck, AlertCircle,
} from "lucide-react";
import { API_BASE_URL, authFetch } from "../services/authFetch";
import "./TEEAssistant.css";

const STARTER_PROMPTS = [
  "What features are available in TEE?",
  "What can I do as my user role?",
  "Explain the inventory management module",
];

function getRoleLabel() {
  const role = (localStorage.getItem("user_role") || localStorage.getItem("role") || "user").trim();
  return role.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function TEEAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    }
  }, [isOpen, messages, isSending]);

  const sendMessage = async (text = draft) => {
    const message = text.trim();
    if (!message || isSending) return;

    const history = messages.map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: "user", content: message }]);
    setDraft("");
    setError("");
    setIsSending(true);

    try {
      const response = await authFetch(`${API_BASE_URL}/api/chatbot/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message, history: history.slice(-20) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        const detail = typeof payload.detail === "string"
          ? payload.detail
          : "The assistant could not process that message. Please try again.";
        throw new Error(detail);
      }
      if (!payload.reply || typeof payload.reply !== "string") {
        throw new Error("The assistant returned an empty response. Please try again.");
      }
      setMessages((current) => [
        ...current,
        { role: "model", content: payload.reply, model: payload.model },
      ]);
    } catch (requestError) {
      setError(requestError.message || "Unable to reach the TEE assistant.");
    } finally {
      setIsSending(false);
      inputRef.current?.focus();
    }
  };

  const resetConversation = () => {
    if (isSending) return;
    setMessages([]);
    setError("");
    setDraft("");
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendMessage();
  };

  if (!localStorage.getItem("token") && !localStorage.getItem("access_token")) return null;

  return (
    <div className="tee-assistant-root">
      {isOpen && (
        <section className="tee-assistant-panel" aria-label="TEE AI assistant">
          <header className="tee-assistant-header">
            <div className="tee-assistant-brand">
              <div className="tee-assistant-brand-icon"><Leaf size={19} /></div>
              <div>
                <h2>TEE Assistant</h2>
                <span><i /> AI support · {getRoleLabel()}</span>
              </div>
            </div>
            <div className="tee-assistant-header-actions">
              <button type="button" onClick={resetConversation} disabled={isSending} aria-label="New conversation" title="New conversation">
                <RotateCcw size={17} />
              </button>
              <button type="button" onClick={() => setIsOpen(false)} aria-label="Close assistant">
                <X size={19} />
              </button>
            </div>
          </header>

          <div className="tee-assistant-trust">
            <ShieldCheck size={14} />
            Responses respect your signed-in account. Live actions are not enabled yet.
          </div>

          <div className="tee-assistant-messages" ref={listRef} aria-live="polite">
            {messages.length === 0 ? (
              <div className="tee-assistant-welcome">
                <div className="tee-assistant-welcome-icon"><Sparkles size={23} /></div>
                <h3>How can I help with TEE?</h3>
                <p>Ask about estate operations, system modules, or the features available to your role.</p>
                <div className="tee-assistant-suggestions">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button key={prompt} type="button" onClick={() => sendMessage(prompt)} disabled={isSending}>
                      {prompt}<span>↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((item, index) => (
                <div className={`tee-assistant-message-row ${item.role === "user" ? "is-user" : "is-assistant"}`} key={`${item.role}-${index}`}>
                  {item.role === "model" && <div className="tee-assistant-avatar"><Bot size={16} /></div>}
                  <div className="tee-assistant-bubble">
                    <div className="tee-assistant-message-text">{item.content}</div>
                    {item.model && <span className="tee-assistant-model">{item.model}</span>}
                  </div>
                </div>
              ))
            )}
            {isSending && (
              <div className="tee-assistant-message-row is-assistant">
                <div className="tee-assistant-avatar"><Bot size={16} /></div>
                <div className="tee-assistant-bubble tee-assistant-thinking">
                  <LoaderCircle size={15} className="tee-assistant-spinner" />
                  Thinking…
                </div>
              </div>
            )}
            {error && (
              <div className="tee-assistant-error" role="alert">
                <AlertCircle size={16} /><span>{error}</span>
              </div>
            )}
          </div>

          <form className="tee-assistant-composer" onSubmit={handleSubmit}>
            <textarea
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleSubmit(event);
                }
              }}
              placeholder="Ask the TEE assistant…"
              rows={1}
              maxLength={4000}
              disabled={isSending}
              aria-label="Message the TEE assistant"
            />
            <button type="submit" disabled={!draft.trim() || isSending} aria-label="Send message">
              {isSending ? <LoaderCircle size={18} className="tee-assistant-spinner" /> : <Send size={18} />}
            </button>
          </form>
          <div className="tee-assistant-footer">AI can make mistakes. Verify important operational information.</div>
        </section>
      )}

      <button
        className={`tee-assistant-launcher ${isOpen ? "is-open" : ""}`}
        type="button"
        onClick={() => setIsOpen((value) => !value)}
        aria-label={isOpen ? "Close TEE assistant" : "Open TEE assistant"}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={23} /> : <><MessageCircle size={22} /><span>Ask TEE AI</span></>}
      </button>
    </div>
  );
}
