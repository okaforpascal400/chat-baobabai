"use client";

import { useEffect, useRef, useState } from "react";

const LANGUAGES = [
  "Hausa",
  "Igbo",
  "Yoruba",
  "Nigerian Pidgin",
  "Swahili",
  "Amharic",
  "Somali",
  "Xhosa",
  "Zulu",
  "Shona",
  "Luganda",
  "Lingala",
  "Wolof",
  "Oromo",
  "Tigrinya",
  "Rundi",
  "Twi",
  "Fulani",
  "Malagasy",
  "Kinyarwanda",
];

const API_URL =
  "https://okaforpascal40--baobabai-api-fastapi-app.modal.run/chat";

const ERROR_MSG =
  "BaobabAI is loading (first message takes ~60 seconds)... please wait 🌿";
const WELCOME_MSG =
  "Ndewo! I am BaobabAI — Africa's first continental AI. Send me a message in any of the 20 African languages.";

const MONO = "var(--font-space-mono), ui-monospace, monospace";
const SANS = "var(--font-inter), system-ui, sans-serif";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Page() {
  const [language, setLanguage] = useState("Nigerian Pidgin");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: WELCOME_MSG },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hoveredPill, setHoveredPill] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const prompt = input.trim();
    if (!prompt || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 120000);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `You are BaobabAI. The user is speaking ${language}. You MUST respond ONLY in ${language}. Never switch to another language. User message: ${prompt}`,
          language,
          max_new_tokens: 300,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply =
        typeof data?.response === "string" && data.response.trim().length > 0
          ? data.response
          : ERROR_MSG;
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: ERROR_MSG },
      ]);
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100%",
        background: "#050e07",
        color: "#ffffff",
        fontFamily: SANS,
      }}
    >
      {/* HEADER */}
      <header
        style={{
          height: 60,
          flexShrink: 0,
          background: "#050e07",
          borderBottom: "1px solid rgba(46,204,113,0.15)",
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "#2ecc71",
                color: "#050e07",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              B
            </div>
            <span
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 16,
                color: "#ffffff",
                letterSpacing: 0.2,
              }}
            >
              BaobabAI
            </span>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                marginLeft: 4,
              }}
            >
              <span
                className="pulse-dot"
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#2ecc71",
                  display: "inline-block",
                }}
              />
              <span
                style={{
                  fontFamily: MONO,
                  fontSize: 11,
                  color: "#2ecc71",
                  letterSpacing: 1.2,
                  fontWeight: 700,
                }}
              >
                LIVE
              </span>
            </div>
          </div>

          <div
            style={{
              background: "#2ecc71",
              color: "#050e07",
              padding: "4px 12px",
              borderRadius: 20,
              fontFamily: MONO,
              fontSize: 11,
              fontWeight: 700,
              whiteSpace: "nowrap",
              maxWidth: "50vw",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {language}
          </div>
        </div>
      </header>

      {/* LANGUAGE SELECTOR */}
      <div
        style={{
          flexShrink: 0,
          background: "#050e07",
          borderBottom: "1px solid rgba(46,204,113,0.15)",
        }}
      >
        <div
          className="no-scrollbar"
          style={{
            maxWidth: 700,
            margin: "0 auto",
            overflowX: "auto",
            padding: "12px 16px",
          }}
        >
          <div style={{ display: "flex", gap: 8, width: "max-content" }}>
            {LANGUAGES.map((lang) => {
              const selected = lang === language;
              const hovered = hoveredPill === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  onMouseEnter={() => setHoveredPill(lang)}
                  onMouseLeave={() => setHoveredPill(null)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: 20,
                    fontSize: 13,
                    fontFamily: MONO,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    transition: "all 0.15s ease",
                    background: selected ? "#2ecc71" : "transparent",
                    color: selected
                      ? "#050e07"
                      : hovered
                        ? "#ffffff"
                        : "#888888",
                    border: selected
                      ? "1px solid #2ecc71"
                      : hovered
                        ? "1px solid rgba(46,204,113,0.7)"
                        : "1px solid rgba(46,204,113,0.3)",
                    fontWeight: selected ? 700 : 400,
                  }}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CHAT AREA */}
      <div
        ref={scrollRef}
        className="chat-scroll"
        style={{
          flex: 1,
          overflowY: "auto",
          background: "#050e07",
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto",
            padding: "20px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          {messages.map((m, i) => (
            <MessageBubble key={i} message={m} />
          ))}
          {loading && <LoadingBubble />}
        </div>
      </div>

      {/* INPUT BAR */}
      <div
        style={{
          height: 80,
          flexShrink: 0,
          background: "#050e07",
          borderTop: "1px solid rgba(46,204,113,0.15)",
          padding: 16,
        }}
      >
        <div
          style={{
            maxWidth: 700,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
          }}
        >
          <ChatInput
            inputRef={inputRef}
            value={input}
            onChange={setInput}
            onKeyDown={onKeyDown}
            disabled={loading}
            placeholder={`Type your message in ${language}...`}
          />
          <button
            type="button"
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            style={{
              background: "#2ecc71",
              color: "#050e07",
              border: "none",
              borderRadius: 24,
              padding: "12px 24px",
              fontWeight: 700,
              fontFamily: MONO,
              fontSize: 13,
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              marginLeft: 10,
              opacity: loading || !input.trim() ? 0.4 : 1,
              transition: "opacity 0.15s ease",
            }}
          >
            SEND
          </button>
        </div>
      </div>
    </div>
  );
}

function ChatInput({
  inputRef,
  value,
  onChange,
  onKeyDown,
  disabled,
  placeholder,
}: {
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  disabled: boolean;
  placeholder: string;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={disabled}
      placeholder={placeholder}
      style={{
        flex: 1,
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${focused ? "#2ecc71" : "rgba(46,204,113,0.2)"}`,
        borderRadius: 24,
        padding: "12px 20px",
        color: "#ffffff",
        fontFamily: SANS,
        fontSize: 14,
        outline: "none",
        transition: "border-color 0.15s ease",
        opacity: disabled ? 0.6 : 1,
        width: "100%",
        minWidth: 0,
      }}
    />
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <div
          style={{
            background: "#2ecc71",
            color: "#050e07",
            padding: "10px 16px",
            borderRadius: "18px 18px 4px 18px",
            maxWidth: "75%",
            fontFamily: SANS,
            fontSize: 14,
            lineHeight: 1.6,
            wordBreak: "break-word",
            whiteSpace: "pre-wrap",
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <Avatar />
      <div
        style={{
          background: "rgba(46,204,113,0.06)",
          border: "1px solid rgba(46,204,113,0.1)",
          color: "#e0e0e0",
          padding: "10px 16px",
          borderRadius: "18px 18px 18px 4px",
          maxWidth: "75%",
          fontFamily: SANS,
          fontSize: 14,
          lineHeight: 1.6,
          wordBreak: "break-word",
          whiteSpace: "pre-wrap",
        }}
      >
        {message.content}
      </div>
    </div>
  );
}

function LoadingBubble() {
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
      <Avatar />
      <div
        style={{
          background: "rgba(46,204,113,0.06)",
          border: "1px solid rgba(46,204,113,0.1)",
          padding: "14px 16px",
          borderRadius: "18px 18px 18px 4px",
          display: "flex",
          gap: 6,
          alignItems: "center",
        }}
      >
        {[0, 0.15, 0.3].map((delay) => (
          <span
            key={delay}
            className="typing-dot"
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#2ecc71",
              opacity: 0.6,
              display: "inline-block",
              animationDelay: `${delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function Avatar() {
  return (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: "50%",
        background: "rgba(46,204,113,0.15)",
        border: "1px solid rgba(46,204,113,0.3)",
        color: "#2ecc71",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: MONO,
        fontSize: 14,
        fontWeight: 700,
        flexShrink: 0,
      }}
    >
      B
    </div>
  );
}
