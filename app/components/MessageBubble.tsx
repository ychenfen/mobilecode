"use client";

import { Message } from "@/app/types";
import CodeBlock from "./CodeBlock";

interface Props {
  message: Message;
}

// Parse message content into text and code segments
function parseContent(content: string) {
  const segments: Array<{ type: "text" | "code"; text: string; lang?: string }> = [];
  const regex = /```(\w*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: "text", text: content.slice(lastIndex, match.index) });
    }
    segments.push({ type: "code", lang: match[1] || "text", text: match[2].trim() });
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    segments.push({ type: "text", text: content.slice(lastIndex) });
  }

  return segments;
}

export default function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  const segments = parseContent(message.content);

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
          isUser
            ? "bg-indigo-600 text-white rounded-br-sm"
            : "bg-slate-800 text-slate-100 rounded-bl-sm"
        }`}
      >
        {segments.map((seg, i) =>
          seg.type === "code" ? (
            <CodeBlock key={i} language={seg.lang!} code={seg.text} />
          ) : (
            <p key={i} className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {seg.text}
            </p>
          )
        )}
      </div>
    </div>
  );
}
