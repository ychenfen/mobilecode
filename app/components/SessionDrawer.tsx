"use client";

import { Session } from "@/app/types";
import { deleteSession } from "@/app/lib/sessions";

interface Props {
  sessions: Session[];
  currentId: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export default function SessionDrawer({
  sessions,
  currentId,
  onSelect,
  onNew,
  onClose,
  onDelete,
}: Props) {
  return (
    <div className="fixed inset-0 z-40 flex" onClick={onClose}>
      <div
        className="w-72 max-w-[85vw] bg-slate-900 h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
          <span className="font-semibold text-slate-100">对话列表</span>
          <button
            onClick={onNew}
            className="text-sm px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            + 新建
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {sessions.length === 0 && (
            <p className="text-center text-slate-500 text-sm mt-8">暂无对话</p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              className={`flex items-center group px-4 py-3 cursor-pointer hover:bg-slate-800 ${
                s.id === currentId ? "bg-slate-800 border-l-2 border-indigo-500" : ""
              }`}
              onClick={() => { onSelect(s.id); onClose(); }}
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm text-slate-200 truncate">{s.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {s.messages.length} 条消息
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(s.id);
                }}
                className="ml-2 text-slate-600 hover:text-red-400 transition-colors text-lg leading-none"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
