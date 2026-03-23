"use client";

import { useState, useEffect, useRef } from "react";
import { Message, Session, AppSettings } from "@/app/types";
import {
  getSessions,
  saveSession,
  deleteSession,
  createSession,
  deriveTitle,
  getSettings,
} from "@/app/lib/sessions";
import MessageBubble from "@/app/components/MessageBubble";
import ChatInput from "@/app/components/ChatInput";
import SettingsModal from "@/app/components/SettingsModal";
import SessionDrawer from "@/app/components/SessionDrawer";

export default function ChatPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [settings, setSettings] = useState<AppSettings>({ apiKey: "", model: "claude-sonnet-4-5" });
  const [streaming, setStreaming] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showDrawer, setShowDrawer] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadedSettings = getSettings();
    setSettings(loadedSettings);

    const loadedSessions = getSessions();
    setSessions(loadedSessions);

    if (loadedSessions.length > 0) {
      setCurrentSession(loadedSessions[0]);
    } else {
      const newSession = createSession();
      setSessions([newSession]);
      setCurrentSession(newSession);
    }

    if (!loadedSettings.apiKey) {
      setShowSettings(true);
    }
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentSession?.messages, streamingContent]);

  const persistSession = (session: Session) => {
    saveSession(session);
    setSessions(getSessions());
  };

  const handleSend = async (text: string) => {
    if (!currentSession) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
      createdAt: Date.now(),
    };

    const updatedMessages = [...currentSession.messages, userMessage];
    const updatedSession: Session = {
      ...currentSession,
      messages: updatedMessages,
      title: deriveTitle(updatedMessages),
      updatedAt: Date.now(),
    };
    setCurrentSession(updatedSession);
    persistSession(updatedSession);

    setStreaming(true);
    setStreamingContent("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          apiKey: settings.apiKey,
          model: settings.model,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "API 请求失败");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        accumulated += chunk;
        setStreamingContent(accumulated);
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: accumulated,
        createdAt: Date.now(),
      };

      const finalSession: Session = {
        ...updatedSession,
        messages: [...updatedMessages, assistantMessage],
        updatedAt: Date.now(),
      };
      setCurrentSession(finalSession);
      persistSession(finalSession);
    } catch (err) {
      const errorMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `错误：${err instanceof Error ? err.message : "未知错误"}`,
        createdAt: Date.now(),
      };
      const finalSession = {
        ...updatedSession,
        messages: [...updatedMessages, errorMessage],
        updatedAt: Date.now(),
      };
      setCurrentSession(finalSession);
      persistSession(finalSession);
    } finally {
      setStreaming(false);
      setStreamingContent("");
    }
  };

  const handleNewSession = () => {
    const newSession = createSession();
    setSessions((prev) => [newSession, ...prev]);
    setCurrentSession(newSession);
    saveSession(newSession);
  };

  const handleSelectSession = (id: string) => {
    const s = sessions.find((s) => s.id === id);
    if (s) setCurrentSession(s);
  };

  const handleDeleteSession = (id: string) => {
    deleteSession(id);
    const remaining = getSessions();
    setSessions(remaining);
    if (currentSession?.id === id) {
      if (remaining.length > 0) {
        setCurrentSession(remaining[0]);
      } else {
        const newSession = createSession();
        setSessions([newSession]);
        setCurrentSession(newSession);
        saveSession(newSession);
      }
    }
  };

  const messages = currentSession?.messages ?? [];

  return (
    <div className="flex flex-col h-dvh bg-slate-950 text-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 bg-slate-900 border-b border-slate-700">
        <button
          onClick={() => setShowDrawer(true)}
          className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
          aria-label="对话列表"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <span className="flex-1 text-center font-semibold text-sm truncate px-2">
          {currentSession?.title || "MobileCode"}
        </span>

        <div className="flex items-center gap-1">
          <button
            onClick={handleNewSession}
            className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="新建对话"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-lg hover:bg-slate-800 transition-colors"
            aria-label="设置"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>
      </header>

      {/* Messages */}
      <main className="flex-1 overflow-y-auto px-3 py-4">
        {messages.length === 0 && !streaming && (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="text-5xl mb-4 font-mono text-indigo-400">{"</>"}</div>
            <h1 className="text-xl font-bold text-slate-200 mb-2">MobileCode</h1>
            <p className="text-slate-500 text-sm">
              {settings.apiKey
                ? "发送消息，开始用 Claude 编程"
                : "先在设置中填入 Claude API Key"}
            </p>
            {!settings.apiKey && (
              <button
                onClick={() => setShowSettings(true)}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm hover:bg-indigo-500 transition-colors"
              >
                去设置
              </button>
            )}
          </div>
        )}

        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}

        {streaming && (
          <div className="flex justify-start mb-3">
            <div className="max-w-[85%] rounded-2xl rounded-bl-sm px-4 py-2.5 bg-slate-800 text-slate-100">
              {streamingContent ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {streamingContent}
                  <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-0.5 animate-pulse align-middle" />
                </p>
              ) : (
                <div className="flex gap-1 items-center py-1">
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
              )}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </main>

      {/* Input */}
      <ChatInput onSend={handleSend} disabled={streaming || !settings.apiKey} />

      {showSettings && (
        <SettingsModal
          settings={settings}
          onClose={(updated) => {
            setSettings(updated);
            setShowSettings(false);
          }}
        />
      )}

      {showDrawer && (
        <SessionDrawer
          sessions={sessions}
          currentId={currentSession?.id ?? ""}
          onSelect={handleSelectSession}
          onNew={() => { handleNewSession(); setShowDrawer(false); }}
          onClose={() => setShowDrawer(false)}
          onDelete={handleDeleteSession}
        />
      )}
    </div>
  );
}
