import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Check, Download, Upload, X } from 'lucide-react';
import { Dialog } from './ui/Dialog';
import {
  clearAllAISettings,
  DEFAULT_MODELS,
  getAISettings,
  saveAISettings,
  type AIProvider,
  type AISettings,
  type StorageMode,
} from '../services/aiSettings';
import { exportTodos, parseBackup } from '../lib/backup';
import type { Todo } from '../types/todo';
import { cn } from '../lib/utils';

interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  todos: Todo[];
  onImport: (todos: Todo[]) => void;
  onClearAll: () => void;
}

const PROVIDERS: { id: AIProvider; label: string; placeholder: string; docUrl: string }[] = [
  { id: 'gemini', label: 'Google Gemini', placeholder: 'AIzaSy…', docUrl: 'https://aistudio.google.com/app/apikey' },
  { id: 'openai', label: 'OpenAI', placeholder: 'sk-proj-…', docUrl: 'https://platform.openai.com/api-keys' },
  { id: 'claude', label: 'Anthropic Claude', placeholder: 'sk-ant-…', docUrl: 'https://console.anthropic.com/settings/keys' },
];

const field =
  'h-8 w-full rounded-md border border-border-strong bg-bg px-2 text-xs text-fg placeholder:text-subtle';
const secondary =
  'flex h-8 items-center gap-1.5 rounded-md border border-border px-2.5 text-xs text-fg transition-colors hover:bg-surface-hover disabled:opacity-50';

export function SettingsDialog({
  open,
  onClose,
  theme,
  onToggleTheme,
  todos,
  onImport,
  onClearAll,
}: SettingsDialogProps) {
  const [ai, setAi] = useState<AISettings>(getAISettings);
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const savedTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!open) return;
    setAi(getAISettings());
    setSaved(false);
    setNotice(null);
    setError(null);
    setConfirmClear(false);
  }, [open]);

  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  const providerInfo = PROVIDERS.find(p => p.id === ai.provider) ?? PROVIDERS[0];

  function saveAI() {
    saveAISettings(ai);
    setSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSaved(false), 2000);
  }

  async function importFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const next = parseBackup(await file.text());
      onImport(next);
      setNotice(`Imported ${next.length} ${next.length === 1 ? 'task' : 'tasks'}.`);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not read that file.');
      setNotice(null);
    } finally {
      e.target.value = '';
    }
  }

  const sizeKb = Math.max(1, Math.round(new Blob([JSON.stringify(todos)]).size / 1024));

  return (
    <Dialog open={open} onClose={onClose} labelledBy="settings-title" className="max-w-md">
      <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
        <h2 id="settings-title" className="text-[15px] font-semibold">
          Settings
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close settings"
          className="flex h-7 w-7 items-center justify-center rounded-md text-subtle transition-colors hover:bg-surface-hover hover:text-fg"
        >
          <X className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>

      <div className="max-h-[70vh] space-y-6 overflow-y-auto px-5 py-4">
        <section className="space-y-2">
          <h3 className="text-[11px] font-medium text-subtle">Appearance</h3>
          <div className="flex gap-1.5">
            {(['light', 'dark'] as const).map(mode => (
              <button
                key={mode}
                type="button"
                onClick={() => theme !== mode && onToggleTheme()}
                className={cn(
                  'h-8 flex-1 rounded-md border text-xs capitalize transition-colors',
                  theme === mode
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-border text-muted hover:bg-surface-hover'
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-[11px] font-medium text-subtle">AI task extraction</h3>
            <a
              href={providerInfo.docUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-accent hover:underline"
            >
              Get a key ↗
            </a>
          </div>

          <select
            value={ai.provider}
            onChange={e => {
              const provider = e.target.value as AIProvider;
              setAi(prev => ({ ...prev, provider, model: DEFAULT_MODELS[provider] }));
            }}
            aria-label="AI provider"
            className={field}
          >
            {PROVIDERS.map(p => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <input
            type="password"
            value={ai.apiKey}
            onChange={e => setAi(prev => ({ ...prev, apiKey: e.target.value }))}
            placeholder={providerInfo.placeholder}
            aria-label="API key"
            autoComplete="off"
            className={cn(field, 'font-mono')}
          />

          <input
            type="text"
            value={ai.model}
            onChange={e => setAi(prev => ({ ...prev, model: e.target.value }))}
            placeholder={DEFAULT_MODELS[ai.provider]}
            aria-label="Model identifier"
            className={cn(field, 'font-mono')}
          />

          <select
            value={ai.storageMode}
            onChange={e => setAi(prev => ({ ...prev, storageMode: e.target.value as StorageMode }))}
            aria-label="Key storage"
            className={field}
          >
            <option value="session">Keep key for this session</option>
            <option value="local">Remember key on this device</option>
          </select>

          <div className="flex items-center gap-2">
            <button type="button" onClick={saveAI} className={secondary}>
              {saved ? <Check className="h-3.5 w-3.5 text-success" /> : null}
              {saved ? 'Saved' : 'Save AI settings'}
            </button>
            {ai.apiKey && (
              <button
                type="button"
                onClick={() => {
                  clearAllAISettings();
                  setAi(prev => ({ ...prev, apiKey: '' }));
                  setSaved(false);
                }}
                className="text-[11px] text-danger hover:underline"
              >
                Wipe key
              </button>
            )}
            <span className="ml-auto text-[11px] text-subtle">
              {ai.apiKey ? 'Uses your key' : 'Offline parser'}
            </span>
          </div>
          <p className="text-[11px] leading-relaxed text-subtle">
            Requests go straight from this browser to the provider. No server sees your key.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-[11px] font-medium text-subtle">Data</h3>
          <p className="text-xs text-muted">
            {todos.length} tasks · ~{sizeKb} KB stored in this browser
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => exportTodos(todos)} className={secondary}>
              <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
              Export JSON
            </button>
            <button type="button" onClick={() => fileRef.current?.click()} className={secondary}>
              <Upload className="h-3.5 w-3.5" strokeWidth={1.75} />
              Import
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={e => void importFile(e)}
              className="sr-only"
            />
          </div>
          {notice && <p className="text-[11px] text-success">{notice}</p>}
          {error && <p className="text-[11px] text-danger">{error}</p>}
          <p className="text-[11px] text-subtle">Import replaces the current list. You can undo it.</p>
        </section>

        <section className="space-y-2">
          <h3 className="text-[11px] font-medium text-subtle">About</h3>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-muted">
            <a
              href="https://github.com/arlandoapraharjo/overclocked-todo-lists"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg hover:underline"
            >
              Repository
            </a>
            <a
              href="https://github.com/arlandoapraharjo"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-fg hover:underline"
            >
              arlandoapraharjo
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true);
                return;
              }
              onClearAll();
              setConfirmClear(false);
              setNotice('All tasks cleared.');
            }}
            className="mt-2 text-[11px] text-danger hover:underline"
          >
            {confirmClear ? 'Click again to delete every task' : 'Delete all tasks'}
          </button>
        </section>
      </div>
    </Dialog>
  );
}
