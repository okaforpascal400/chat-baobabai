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

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Page() {
  const [language, setLanguage] = useState("Nigerian Pidgin");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Ndewo! I am BaobabAI. Talk to me in any African language.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function sendMessage() {
    const prompt = input.trim();
    if (!prompt || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: prompt }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          language,
          max_new_tokens: 300,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const reply =
        typeof data?.response === "string" && data.response.trim().length > 0
          ? data.response
          : "BaobabAI is sleeping, try again";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "BaobabAI is sleeping, try again" },
      ]);
    } finally {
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
    <div className="flex flex-col flex-1 min-h-screen bg-[#050e07] text-white">
      {/* Header */}
      <header className="border-b border-white/5 px-4 sm:px-6 py-4">
        <div className="mx-auto w-full max-w-3xl flex items-center justify-between">
          <h1
            className="text-xl sm:text-2xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-space-mono)" }}
          >
            Baobab<span style={{ color: "#2ecc71" }}>AI</span>
          </h1>
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full pulse-dot"
              style={{ backgroundColor: "#2ecc71" }}
            />
            <span
              className="text-xs tracking-[0.2em] text-white/70"
              style={{ fontFamily: "var(--font-space-mono)" }}
            >
              LIVE
            </span>
          </div>
        </div>
      </header>

      {/* Language selector */}
      <div className="border-b border-white/5">
        <div className="mx-auto w-full max-w-3xl">
          <div className="no-scrollbar overflow-x-auto px-4 sm:px-6 py-3">
            <div className="flex gap-2 w-max">
              {LANGUAGES.map((lang) => {
                const selected = lang === language;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs sm:text-sm border transition-colors"
                    style={
                      selected
                        ? {
                            backgroundColor: "#2ecc71",
                            color: "#050e07",
                            borderColor: "#2ecc71",
                            fontFamily: "var(--font-space-mono)",
                          }
                        : {
                            backgroundColor: "transparent",
                            color: "#ffffff",
                            borderColor: "#2ecc71",
                            fontFamily: "var(--font-space-mono)",
                          }
                    }
                  >
                    {lang}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Chat window */}
      <div className="flex-1 overflow-hidden">
        <div
          ref={scrollRef}
          className="h-full overflow-y-auto"
          style={{ fontFamily: "var(--font-inter)" }}
        >
          <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-6 flex flex-col gap-4">
            {messages.map((m, i) => (
              <MessageBubble key={i} message={m} />
            ))}
            {loading && <LoadingBubble />}
          </div>
        </div>
      </div>

      {/* Input bar */}
      <div className="sticky bottom-0 border-t border-white/5 bg-[#050e07]/95 backdrop-blur">
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-3">
          <div className="flex gap-2 items-center">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              disabled={loading}
              placeholder={`Type in ${language}...`}
              className="flex-1 rounded-full bg-white/5 border border-white/10 px-4 py-3 text-sm outline-none transition-colors disabled:opacity-50 focus:border-[#2ecc71] focus:bg-white/[0.07] placeholder-white/40"
              style={{ fontFamily: "var(--font-inter)" }}
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="rounded-full px-5 py-3 text-sm font-semibold transition-opacity disabled:opacity-50"
              style={{
                backgroundColor: "#2ecc71",
                color: "#050e07",
                fontFamily: "var(--font-space-mono)",
              }}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div
          className="max-w-[80%] rounded-2xl rounded-br-md px-4 py-2.5 text-sm leading-relaxed"
          style={{ backgroundColor: "#2ecc71", color: "#050e07" }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start items-end gap-2">
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
        style={{
          backgroundColor: "#2ecc71",
          color: "#050e07",
          fontFamily: "var(--font-space-mono)",
        }}
      >
        B
      </div>
      <div
        className="max-w-[80%] rounded-2xl rounded-bl-md px-4 py-2.5 text-sm leading-relaxed text-white"
        style={{ backgroundColor: "rgba(46,204,113,0.08)" }}
      >
        {message.content}
      </div>
    </div>
  );
}

function LoadingBubble() {
  return (
    <div className="flex justify-start items-end gap-2">
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold"
        style={{
          backgroundColor: "#2ecc71",
          color: "#050e07",
          fontFamily: "var(--font-space-mono)",
        }}
      >
        B
      </div>
      <div
        className="rounded-2xl rounded-bl-md px-4 py-3 flex gap-1.5 items-center"
        style={{ backgroundColor: "rgba(46,204,113,0.08)" }}
      >
        <span
          className="inline-block w-2 h-2 rounded-full bounce-dot"
          style={{ backgroundColor: "#2ecc71", animationDelay: "0s" }}
        />
        <span
          className="inline-block w-2 h-2 rounded-full bounce-dot"
          style={{ backgroundColor: "#2ecc71", animationDelay: "0.15s" }}
        />
        <span
          className="inline-block w-2 h-2 rounded-full bounce-dot"
          style={{ backgroundColor: "#2ecc71", animationDelay: "0.3s" }}
        />
      </div>
    </div>
  );
}
