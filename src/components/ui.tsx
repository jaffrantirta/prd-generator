"use client";

import { useState } from "react";

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label className="font-mono text-sm uppercase tracking-wider text-accent">
        {label}
      </label>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {children}
    </div>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-lg border border-border-soft bg-surface px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
    />
  );
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      rows={4}
      {...props}
      className="w-full resize-y rounded-lg border border-border-soft bg-surface px-4 py-3 text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
    />
  );
}

export function AiButton({
  label,
  loading,
  onClick,
}: {
  label: string;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      className="inline-flex w-fit items-center gap-2 rounded-lg border border-accent/40 bg-accent-dim/30 px-4 py-2 font-mono text-sm text-accent transition hover:bg-accent-dim/60 disabled:cursor-wait disabled:opacity-60"
    >
      <span aria-hidden>{loading ? "⏳" : "✦"}</span>
      {loading ? "Memproses…" : label}
    </button>
  );
}

export function TagPillGroup({
  options,
  selected,
  onChange,
  customPlaceholder = "Tambah opsi sendiri…",
}: {
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  customPlaceholder?: string;
}) {
  const [custom, setCustom] = useState("");
  // Item terpilih yang bukan bagian dari preset (hasil AI atau ketikan user)
  // tetap ditampilkan sebagai pill agar bisa di-toggle.
  const allOptions = [...options, ...selected.filter((s) => !options.includes(s))];

  function toggle(option: string) {
    onChange(
      selected.includes(option)
        ? selected.filter((s) => s !== option)
        : [...selected, option]
    );
  }

  function addCustom() {
    const value = custom.trim();
    if (!value) return;
    if (!selected.includes(value)) onChange([...selected, value]);
    setCustom("");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {allOptions.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              onClick={() => toggle(option)}
              className={`rounded-full border px-3 py-1.5 font-mono text-sm transition ${
                active
                  ? "border-accent bg-accent-dim/50 text-accent"
                  : "border-border-soft bg-surface text-muted hover:border-muted hover:text-foreground"
              }`}
            >
              {active ? "✓ " : ""}
              {option}
            </button>
          );
        })}
      </div>
      <div className="flex gap-2">
        <input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder={customPlaceholder}
          className="flex-1 rounded-lg border border-border-soft bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
        />
        <button
          type="button"
          onClick={addCustom}
          className="rounded-lg border border-border-soft px-4 py-2 font-mono text-sm text-muted hover:border-accent hover:text-accent"
        >
          + Tambah
        </button>
      </div>
    </div>
  );
}
