"use client";

import { useRef, useState } from "react";
import type { StylePref, WizardData } from "@/lib/types";
import { STYLE_VIBE_OPTIONS } from "@/lib/presets";
import { aiSuggest } from "@/lib/aiClient";
import { AiButton, Field, TagPillGroup, TextArea, TextInput } from "./ui";

// Downscale gambar di client agar payload base64 tetap kecil (max sisi 1024px).
async function fileToDataUrl(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.85);
}

export function StepStyle({
  data,
  onStyleChange,
}: {
  data: WizardData;
  onStyleChange: (style: StylePref) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiReason, setAiReason] = useState("");
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { style } = data;

  function set<K extends keyof StylePref>(key: K, value: StylePref[K]) {
    onStyleChange({ ...style, [key]: value });
  }

  async function onPickImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      setImageDataUrl(await fileToDataUrl(file));
    } catch {
      setError("Gagal membaca gambar. Coba file lain (JPG/PNG).");
    }
  }

  async function askAi() {
    setLoading(true);
    setError("");
    try {
      const result = await aiSuggest<{
        vibe: string[];
        colors: string;
        typography: string;
        reason: string;
      }>({
        action: "suggest-style",
        appName: data.appName,
        appIdea: data.appIdea,
        problem: data.problem,
        targetUser: data.targetUser,
        appType: data.appType,
        styleReference: style.reference,
        imageDataUrl: imageDataUrl ?? undefined,
      });
      onStyleChange({
        ...style,
        vibe: [...new Set([...style.vibe, ...result.vibe])],
        colors: result.colors,
        typography: result.typography,
      });
      setAiReason(result.reason);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal meminta saran style.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Field
        label="Referensi Kompetitor (opsional)"
        hint="Upload screenshot aplikasi yang gayanya kamu suka, dan/atau jelaskan dengan teks. AI akan menganalisisnya."
      >
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-border-soft px-4 py-2 font-mono text-sm text-muted hover:border-accent hover:text-accent"
          >
            📷 Upload foto
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onPickImage}
            className="hidden"
          />
          {imageDataUrl && (
            <div className="flex items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- preview data URL lokal */}
              <img
                src={imageDataUrl}
                alt="Referensi kompetitor"
                className="h-16 rounded-lg border border-border-soft object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageDataUrl(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="font-mono text-xs text-muted hover:text-red-400"
              >
                ✕ Hapus
              </button>
            </div>
          )}
        </div>
        <TextArea
          rows={2}
          value={style.reference}
          onChange={(e) => set("reference", e.target.value)}
          placeholder="contoh: Suka gaya dashboard Linear — gelap, rapi, dan cepat"
        />
      </Field>

      <AiButton
        label={imageDataUrl ? "AI Sarankan Style (analisis foto)" : "AI Sarankan Style"}
        loading={loading}
        onClick={askAi}
      />
      {aiReason && <p className="text-sm text-accent">✦ {aiReason}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <Field label="Gaya Umum" hint="Pilih satu atau beberapa, atau tambah sendiri.">
        <TagPillGroup
          options={STYLE_VIBE_OPTIONS}
          selected={style.vibe}
          onChange={(vibe) => set("vibe", vibe)}
          customPlaceholder="Tambah gaya lain…"
        />
      </Field>

      <Field label="Warna">
        <TextInput
          value={style.colors}
          onChange={(e) => set("colors", e.target.value)}
          placeholder="contoh: Dark navy (#0B0E14) dengan aksen teal (#5EEAD4)"
        />
      </Field>

      <Field label="Gaya Tulisan / Tipografi">
        <TextInput
          value={style.typography}
          onChange={(e) => set("typography", e.target.value)}
          placeholder="contoh: Inter untuk body, JetBrains Mono untuk label & kode"
        />
      </Field>
    </div>
  );
}
