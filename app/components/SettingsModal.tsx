"use client";

import { useState } from "react";
import { AppSettings } from "@/app/types";
import { saveSettings } from "@/app/lib/sessions";

interface Props {
  settings: AppSettings;
  onClose: (updated: AppSettings) => void;
}

export default function SettingsModal({ settings, onClose }: Props) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);

  const handleSave = () => {
    const updated = { apiKey, model };
    saveSettings(updated);
    onClose(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={() => onClose(settings)}>
      <div
        className="w-full bg-slate-900 rounded-t-2xl p-5 pb-8 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-semibold text-slate-100">设置</h2>

        <div className="space-y-1">
          <label className="text-sm text-slate-400">Claude API Key</label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-ant-..."
            className="w-full bg-slate-800 text-slate-100 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <p className="text-xs text-slate-500">
            Key 仅保存在本地 localStorage，不上传服务器
          </p>
        </div>

        <div className="space-y-1">
          <label className="text-sm text-slate-400">模型</label>
          <select
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="w-full bg-slate-800 text-slate-100 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="claude-sonnet-4-5">claude-sonnet-4-5</option>
            <option value="claude-haiku-4-5-20251001">claude-haiku-4-5 (快速)</option>
            <option value="claude-opus-4-6">claude-opus-4-6 (最强)</option>
          </select>
        </div>

        <button
          onClick={handleSave}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
        >
          保存
        </button>
      </div>
    </div>
  );
}
