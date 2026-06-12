"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const CHARS_PER_TICK = 24;
const TICK_MS = 16;

export function PrdOutput({
  markdown,
  appName,
}: {
  markdown: string;
  appName: string;
}) {
  // State menyimpan sumber markdown-nya agar bisa di-reset saat render ketika
  // markdown berubah (pola "adjust state during render", bukan setState di effect).
  const [progress, setProgress] = useState({ source: markdown, length: 0 });
  const [copied, setCopied] = useState(false);

  if (progress.source !== markdown) {
    setProgress({ source: markdown, length: 0 });
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p.source !== markdown || p.length >= markdown.length) {
          clearInterval(timer);
          return p;
        }
        return { ...p, length: Math.min(p.length + CHARS_PER_TICK, markdown.length) };
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [markdown]);

  const visibleLength = progress.source === markdown ? progress.length : 0;
  const done = visibleLength >= markdown.length;

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function download() {
    const slug =
      appName.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") ||
      "untitled";
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `prd-${slug}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="font-mono text-sm text-muted">
          {done ? "✓ PRD selesai dibuat" : "Menulis PRD…"}
        </p>
        <div className="flex gap-2">
          {!done && (
            <button
              type="button"
              onClick={() => setProgress({ source: markdown, length: markdown.length })}
              className="rounded-lg border border-border-soft px-4 py-2 font-mono text-sm text-muted hover:border-accent hover:text-accent"
            >
              Skip animasi
            </button>
          )}
          <button
            type="button"
            onClick={download}
            className="rounded-lg border border-border-soft px-4 py-2 font-mono text-sm text-muted transition hover:border-accent hover:text-accent"
          >
            ⬇ Download .md
          </button>
          <button
            type="button"
            onClick={copy}
            className="rounded-lg border border-accent/40 bg-accent-dim/30 px-4 py-2 font-mono text-sm text-accent transition hover:bg-accent-dim/60"
          >
            {copied ? "✓ Tersalin!" : "Copy Markdown"}
          </button>
        </div>
      </div>

      <div className="prd-output rounded-xl border border-border-soft bg-surface p-6 font-mono text-sm leading-relaxed">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {markdown.slice(0, visibleLength)}
        </ReactMarkdown>
        {!done && <span className="animate-pulse text-accent">▋</span>}
      </div>
    </div>
  );
}
