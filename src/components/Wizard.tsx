"use client";

import { useMemo, useRef, useState } from "react";
import type { DbSchemaSuggestion, WizardData } from "@/lib/types";
import { EMPTY_WIZARD_DATA } from "@/lib/types";
import {
  ADVANTAGE_OPTIONS,
  APP_TYPES,
  DEFAULT_FEATURES,
  FEATURE_PRESETS,
  RETENTION_OPTIONS,
} from "@/lib/presets";
import { aiSuggest } from "@/lib/aiClient";
import { generateMarkdown } from "@/lib/generateMarkdown";
import { AiButton, Field, TagPillGroup, TextArea, TextInput } from "./ui";
import { StepStack } from "./StepStack";
import { StepStyle } from "./StepStyle";
import { PrdOutput } from "./PrdOutput";

const STEPS = [
  "Ide & Nama",
  "Masalah & User",
  "First Action",
  "Tech Stack",
  "Fitur MVP",
  "Keunggulan",
  "Retensi",
  "Style & Desain",
  "Generate",
] as const;

export function Wizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(EMPTY_WIZARD_DATA);
  const [markdown, setMarkdown] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [typeReason, setTypeReason] = useState("");

  // Snapshot nama+deskripsi saat AI assist terakhir dipakai. Jika user kembali
  // ke step 1 dan mengubahnya, state hasil AI (tipe, stack, fitur) di-reset
  // setelah konfirmasi — sesuai UX constraint di PRD.
  const aiSnapshot = useRef<string | null>(null);

  function markAiApplied() {
    aiSnapshot.current = `${data.appName}|${data.appIdea}`;
  }

  function update<K extends keyof WizardData>(key: K, value: WizardData[K]) {
    setData((prev) => ({ ...prev, [key]: value }));
  }

  function maybeResetAiState(): boolean {
    if (aiSnapshot.current === null) return true;
    if (aiSnapshot.current === `${data.appName}|${data.appIdea}`) return true;
    const ok = window.confirm(
      "Nama/deskripsi aplikasi berubah. Rekomendasi AI sebelumnya (tipe aplikasi, tech stack, fitur) akan di-reset. Lanjutkan?"
    );
    if (ok) {
      setData((prev) => ({
        ...prev,
        appType: "",
        techStack: EMPTY_WIZARD_DATA.techStack,
        features: [],
      }));
      setTypeReason("");
      aiSnapshot.current = null;
    }
    return ok;
  }

  async function next() {
    setAiError("");
    if (step === 0 && !maybeResetAiState()) return;
    if (step === STEPS.length - 2) {
      // Generate: minta AI merancang skema database + ERD, lalu kompilasi markdown.
      setGenerating(true);
      let schema: DbSchemaSuggestion | null = null;
      try {
        schema = await aiSuggest<DbSchemaSuggestion>({
          action: "generate-schema",
          ...baseContext(),
          firstAction: data.firstAction,
          features: data.features,
        });
      } catch {
        // PRD tetap dibuat tanpa section database jika AI tidak tersedia.
      }
      setMarkdown(generateMarkdown(data, schema));
      setGenerating(false);
    }
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setAiError("");
    setStep((s) => Math.max(s - 1, 0));
  }

  function baseContext() {
    return {
      appName: data.appName,
      appIdea: data.appIdea,
      problem: data.problem,
      targetUser: data.targetUser,
      appType: data.appType,
    };
  }

  async function runAi(task: () => Promise<void>) {
    setAiLoading(true);
    setAiError("");
    try {
      await task();
    } catch (e) {
      setAiError(e instanceof Error ? e.message : "Permintaan AI gagal.");
    } finally {
      setAiLoading(false);
    }
  }

  const detectType = () =>
    runAi(async () => {
      const result = await aiSuggest<{ appType: string; reason: string }>({
        action: "detect-type",
        ...baseContext(),
      });
      update("appType", result.appType);
      setTypeReason(result.reason);
      markAiApplied();
    });

  const suggestProblem = () =>
    runAi(async () => {
      const result = await aiSuggest<{ problem: string; targetUser: string }>({
        action: "suggest-problem",
        ...baseContext(),
      });
      setData((prev) => ({
        ...prev,
        problem: result.problem,
        targetUser: result.targetUser,
      }));
    });

  const suggestFirstAction = () =>
    runAi(async () => {
      const result = await aiSuggest<{ firstAction: string }>({
        action: "suggest-first-action",
        ...baseContext(),
      });
      update("firstAction", result.firstAction);
    });

  const suggestFeatures = () =>
    runAi(async () => {
      const result = await aiSuggest<{ features: string[] }>({
        action: "suggest-features",
        ...baseContext(),
      });
      // Gabungkan saran AI dengan pilihan user yang sudah ada, tanpa duplikat.
      update("features", [...new Set([...data.features, ...result.features])]);
      markAiApplied();
    });

  const suggestAdvantages = () =>
    runAi(async () => {
      const result = await aiSuggest<{ advantages: string[] }>({
        action: "suggest-advantages",
        ...baseContext(),
      });
      update("advantages", [...new Set([...data.advantages, ...result.advantages])]);
    });

  const suggestRetention = () =>
    runAi(async () => {
      const result = await aiSuggest<{ retention: string[] }>({
        action: "suggest-retention",
        ...baseContext(),
      });
      update("retention", [...new Set([...data.retention, ...result.retention])]);
    });

  const featureOptions = useMemo(
    () => FEATURE_PRESETS[data.appType] ?? DEFAULT_FEATURES,
    [data.appType]
  );

  const canProceed =
    step !== 0 || data.appName.trim().length > 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-10">
      <header className="flex flex-col gap-2">
        <h1 className="font-mono text-2xl font-bold tracking-tight">
          PRD<span className="text-accent">_</span>Generator
        </h1>
        <p className="text-sm text-muted">
          Jawab pertanyaan step-by-step, dapatkan PRD Markdown siap pakai.
        </p>
      </header>

      {/* Progress indicator */}
      <nav className="flex items-center gap-1.5" aria-label="Progress">
        {STEPS.map((label, i) => (
          <div key={label} className="flex flex-1 flex-col gap-1.5">
            <div
              className={`h-1 rounded-full transition ${
                i < step ? "bg-accent" : i === step ? "bg-accent/60" : "bg-border-soft"
              }`}
            />
            <span
              className={`hidden font-mono text-[10px] uppercase tracking-wide sm:block ${
                i === step ? "text-accent" : "text-muted/60"
              }`}
            >
              {label}
            </span>
          </div>
        ))}
      </nav>

      <main className="flex flex-col gap-6 rounded-xl border border-border-soft bg-surface/50 p-6">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-sm text-accent">
            [{step + 1}/{STEPS.length}]
          </span>
          <h2 className="font-mono text-lg font-semibold">{STEPS[step]}</h2>
        </div>

        {step === 0 && (
          <>
            <Field label="Nama Aplikasi">
              <TextInput
                value={data.appName}
                onChange={(e) => update("appName", e.target.value)}
                placeholder="contoh: PRD Generator"
                autoFocus
              />
            </Field>
            <Field label="Deskripsi Singkat Ide">
              <TextArea
                value={data.appIdea}
                onChange={(e) => update("appIdea", e.target.value)}
                placeholder="Aplikasi apa yang ingin kamu buat? Jelaskan dalam 1-3 kalimat."
              />
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <AiButton
              label="AI Isi Masalah & Target"
              loading={aiLoading}
              onClick={suggestProblem}
            />
            <Field label="Masalah Utama" hint="Masalah apa yang diselesaikan aplikasi ini?">
              <TextArea
                value={data.problem}
                onChange={(e) => update("problem", e.target.value)}
                placeholder="contoh: Developer sering skip dokumentasi karena prosesnya membosankan…"
              />
            </Field>
            <Field label="Target Pengguna">
              <TextInput
                value={data.targetUser}
                onChange={(e) => update("targetUser", e.target.value)}
                placeholder="contoh: Developer dan product builder solo"
              />
            </Field>
            <Field
              label="Tipe Aplikasi"
              hint="Pilih manual, atau biarkan AI mendeteksi dari nama + deskripsi."
            >
              <div className="flex flex-wrap gap-2">
                {APP_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => update("appType", data.appType === type ? "" : type)}
                    className={`rounded-full border px-3 py-1.5 font-mono text-sm transition ${
                      data.appType === type
                        ? "border-accent bg-accent-dim/50 text-accent"
                        : "border-border-soft bg-surface text-muted hover:border-muted hover:text-foreground"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
              <AiButton label="Deteksi Tipe Aplikasi" loading={aiLoading} onClick={detectType} />
              {typeReason && <p className="text-sm text-accent">✦ {typeReason}</p>}
            </Field>
          </>
        )}

        {step === 2 && (
          <Field
            label="First Action"
            hint='Ini adalah "aha moment" — satu hal yang bisa LANGSUNG dilakukan user saat pertama kali membuka aplikasi, sebelum menutupnya. Bukan daftar fitur, tapi satu aksi konkret. Contoh: "mengisi step pertama wizard dan melihat preview PRD".'
          >
            <AiButton
              label="AI Sarankan First Action"
              loading={aiLoading}
              onClick={suggestFirstAction}
            />
            <TextArea
              value={data.firstAction}
              onChange={(e) => update("firstAction", e.target.value)}
              placeholder="Apa satu hal yang bisa langsung dilakukan user di kunjungan pertama?"
            />
          </Field>
        )}

        {step === 3 && (
          <StepStack
            data={data}
            onStackChange={(stack) => update("techStack", stack)}
            onAiApplied={markAiApplied}
          />
        )}

        {step === 4 && (
          <Field
            label="Fitur Wajib (MVP)"
            hint="Pilih fitur dari pill di bawah, minta rekomendasi AI, atau tambah sendiri."
          >
            <AiButton
              label="AI Rekomendasikan Fitur"
              loading={aiLoading}
              onClick={suggestFeatures}
            />
            <TagPillGroup
              options={featureOptions}
              selected={data.features}
              onChange={(features) => update("features", features)}
              customPlaceholder="Tambah fitur custom…"
            />
          </Field>
        )}

        {step === 5 && (
          <Field
            label="Keunggulan Dibanding Kompetitor"
            hint="Apa yang membuat aplikasimu berbeda? Pilih beberapa dan/atau ketik sendiri."
          >
            <AiButton
              label="AI Sarankan Keunggulan"
              loading={aiLoading}
              onClick={suggestAdvantages}
            />
            <TagPillGroup
              options={ADVANTAGE_OPTIONS}
              selected={data.advantages}
              onChange={(advantages) => update("advantages", advantages)}
              customPlaceholder="Tambah keunggulan lain…"
            />
          </Field>
        )}

        {step === 6 && (
          <Field
            label="Alasan Retensi"
            hint="Kenapa user akan kembali memakai aplikasi ini? Pilih beberapa dan/atau ketik sendiri."
          >
            <AiButton
              label="AI Sarankan Alasan Retensi"
              loading={aiLoading}
              onClick={suggestRetention}
            />
            <TagPillGroup
              options={RETENTION_OPTIONS}
              selected={data.retention}
              onChange={(retention) => update("retention", retention)}
              customPlaceholder="Tambah alasan lain…"
            />
          </Field>
        )}

        {step === 7 && (
          <StepStyle data={data} onStyleChange={(style) => update("style", style)} />
        )}

        {step === 8 && <PrdOutput markdown={markdown} appName={data.appName} />}

        {aiError && <p className="text-sm text-red-400">{aiError}</p>}

        {/* Navigasi */}
        <div className="mt-2 flex items-center justify-between border-t border-border-soft pt-4">
          <button
            type="button"
            onClick={back}
            disabled={step === 0}
            className="rounded-lg border border-border-soft px-5 py-2.5 font-mono text-sm text-muted transition hover:border-muted hover:text-foreground disabled:invisible"
          >
            ← Back
          </button>
          {!canProceed && (
            <p className="text-xs text-muted">Isi nama aplikasi dulu untuk lanjut</p>
          )}
          {step < STEPS.length - 1 && (
            <button
              type="button"
              onClick={next}
              disabled={!canProceed || generating}
              className="rounded-lg bg-accent px-6 py-2.5 font-mono text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {generating
                ? "⏳ Menyusun PRD + skema DB…"
                : step === STEPS.length - 2
                  ? "Generate PRD ✦"
                  : "Next →"}
            </button>
          )}
        </div>
      </main>

      <footer className="text-center font-mono text-xs text-muted/60">
        Tanpa login · Hasil bisa langsung di-copy sebagai Markdown
      </footer>
    </div>
  );
}
