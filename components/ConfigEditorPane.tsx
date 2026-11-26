'use client';

import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { CopyButton } from './CopyButton';

export interface EditorFileTab {
  id: string;
  label: string;
  value: string;
  isEdited: boolean;
  onChange: (next: string) => void;
  onReset: () => void;
}

interface ConfigEditorPaneProps {
  title: string;
  tabs: EditorFileTab[];
}

export function ConfigEditorPane({ title, tabs }: ConfigEditorPaneProps) {
  const [activeTabId, setActiveTabId] = useState(tabs[0]?.id ?? '');
  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  if (!activeTab) return null;

  return (
    <section
      aria-label={title}
      className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col"
    >
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 truncate">{title}</h2>
        <div className="flex items-center gap-2 shrink-0">
          {activeTab.isEdited && (
            <button
              type="button"
              onClick={activeTab.onReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Edits</span>
            </button>
          )}
          <CopyButton text={activeTab.value} label="Copy" />
        </div>
      </div>

      {/* File Switcher Tabs */}
      <div className="px-3 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 overflow-x-auto">
        <div role="tablist" aria-label="Configuration files" className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-lg">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTabId(tab.id)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-sm font-medium'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-[11px] font-medium text-slate-500 whitespace-nowrap shrink-0">
          {activeTab.isEdited ? 'Custom edited' : 'Synced'}
        </span>
      </div>

      {/* Direct Code Editor */}
      <div className="flex-1 flex flex-col">
        <label htmlFor={`editor-${activeTab.id}`} className="sr-only">
          Edit {activeTab.label}
        </label>
        <textarea
          id={`editor-${activeTab.id}`}
          data-testid={`config-editor-${activeTab.id}`}
          value={activeTab.value}
          onChange={(e) => activeTab.onChange(e.target.value)}
          spellCheck={false}
          rows={22}
          className="w-full flex-1 min-h-[420px] p-4 font-mono text-xs leading-relaxed bg-slate-950 text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500"
        />
      </div>

      <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500 flex items-center justify-between gap-2">
        <span>Editable live · Included in 3g-install.sh &amp; .zip bundle</span>
        <span className="font-mono tabular-nums">
          {activeTab.value.split('\n').length} lines
        </span>
      </div>
    </section>
  );
}
