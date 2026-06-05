import { useEffect, useMemo, useState } from 'react';
import { toPng } from 'html-to-image';
import { useStore } from '../store/store';
import {
  treeToCode,
  treeToSpec,
  treeToTokens,
} from '../export/serializers';

type Tab = 'spec' | 'code' | 'tokens' | 'preview';

const TABS: { id: Tab; label: string; required?: boolean }[] = [
  { id: 'spec', label: 'Spec', required: true },
  { id: 'code', label: 'Code', required: true },
  { id: 'tokens', label: 'Tokens' },
  { id: 'preview', label: 'Preview' },
];

const TAB_EXT: Record<Tab, string> = {
  spec: 'md',
  code: 'tsx',
  tokens: 'json',
  preview: 'png',
};

function download(filename: string, content: string | Blob, mime?: string) {
  const blob =
    typeof content === 'string'
      ? new Blob([content], { type: mime ?? 'text/plain;charset=utf-8' })
      : content;
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ExportModal({ onClose }: { onClose: () => void }) {
  const root = useStore((s) => s.root);
  const template = useStore((s) => s.template);
  const prompt = useStore((s) => s.prompt);

  const [tab, setTab] = useState<Tab>('spec');
  const [copied, setCopied] = useState(false);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [pngError, setPngError] = useState<string | null>(null);
  const [pngLoading, setPngLoading] = useState(false);

  const componentName = useMemo(() => {
    const base = template?.name?.replace(/\W/g, '') || 'GeneratedUI';
    return base.charAt(0).toUpperCase() + base.slice(1);
  }, [template]);

  const spec = useMemo(
    () =>
      root
        ? treeToSpec(root, {
            prompt: prompt || '(no prompt)',
            templateName: template?.name || 'Component',
          })
        : '',
    [root, prompt, template]
  );
  const code = useMemo(
    () => (root ? treeToCode(root, componentName) : ''),
    [root, componentName]
  );
  const tokens = useMemo(
    () => (root ? JSON.stringify(treeToTokens(root), null, 2) : ''),
    [root]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  useEffect(() => {
    if (tab !== 'preview' || !root) return;
    setPngLoading(true);
    setPngError(null);
    const el = document.querySelector(
      `[data-node-id="${root.id}"]`
    ) as HTMLElement | null;
    if (!el) {
      setPngError('Could not find canvas element.');
      setPngLoading(false);
      return;
    }
    toPng(el, { cacheBust: true, pixelRatio: 2 })
      .then((url) => setPngUrl(url))
      .catch((e) => setPngError(String(e)))
      .finally(() => setPngLoading(false));
  }, [tab, root]);

  const currentText = tab === 'spec' ? spec : tab === 'code' ? code : tokens;

  const copy = async () => {
    if (tab === 'preview') return;
    await navigator.clipboard.writeText(currentText);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const onDownload = () => {
    const base = componentName;
    const ext = TAB_EXT[tab];
    if (tab === 'preview') {
      if (!pngUrl) return;
      fetch(pngUrl)
        .then((r) => r.blob())
        .then((b) => download(`${base}.${ext}`, b, 'image/png'));
      return;
    }
    const mime =
      tab === 'spec'
        ? 'text/markdown;charset=utf-8'
        : tab === 'code'
        ? 'text/plain;charset=utf-8'
        : 'application/json;charset=utf-8';
    download(`${base}.${ext}`, currentText, mime);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[80vh] bg-canvas-card text-ink rounded-lg border border-hairline flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between px-5 py-3 border-b border-hairline">
          <div className="flex items-center gap-3">
            <div className="size-2 rounded-full bg-ink" />
            <div className="font-normal tracking-display-tight text-ink">Export</div>
            <div className="text-xs text-body-mid">
              {template?.name || 'Component'}
            </div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer text-body-mid hover:text-ink text-sm transition-colors"
            title="Close (Esc)"
          >
            Close
          </button>
        </header>

        <div className="flex items-center gap-1 px-3 pt-3 border-b border-hairline">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={[
                'cursor-pointer px-3 py-1.5 text-sm rounded-t-md transition-colors border-b-2 -mb-px',
                tab === t.id
                  ? 'border-ink text-ink'
                  : 'border-transparent text-body-mid hover:text-ink',
              ].join(' ')}
            >
              {t.label}
              {!t.required && (
                <span className="ml-1 font-mono text-[10px] uppercase tracking-wider text-body-mid">
                  opt
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-2 border-b border-hairline bg-white/[0.03]">
          {tab !== 'preview' && (
            <button
              onClick={copy}
              className="cursor-pointer text-xs px-4 py-1.5 rounded-pill border border-white/20 bg-transparent text-body hover:border-white/50 hover:text-ink transition-colors"
            >
              {copied ? 'Copied ✓' : 'Copy'}
            </button>
          )}
          <button
            onClick={onDownload}
            disabled={tab === 'preview' && !pngUrl}
            className="cursor-pointer text-xs px-4 py-1.5 rounded-pill bg-ink text-canvas hover:bg-body disabled:bg-transparent disabled:text-body-mid disabled:border disabled:border-hairline disabled:cursor-not-allowed transition-colors"
          >
            Download .{TAB_EXT[tab]}
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-neutral-950">
          {tab === 'preview' ? (
            <div className="flex items-center justify-center h-full p-6 bg-neutral-100">
              {pngLoading && (
                <div className="text-sm text-neutral-500">Rendering…</div>
              )}
              {pngError && (
                <div className="text-sm text-red-400 max-w-md text-center">
                  {pngError}
                </div>
              )}
              {!pngLoading && !pngError && pngUrl && (
                <img
                  src={pngUrl}
                  alt="Mockup preview"
                  className="max-w-full max-h-full rounded shadow border border-white/10"
                />
              )}
            </div>
          ) : (
            <pre className="text-xs leading-relaxed text-neutral-100 font-mono p-5 whitespace-pre-wrap">
              {currentText}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}
