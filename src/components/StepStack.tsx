"use client";

import { useState } from "react";
import type { TechStack, WizardData } from "@/lib/types";
import { STACK_OPTIONS, STACK_PRESETS } from "@/lib/presets";
import { aiSuggest } from "@/lib/aiClient";
import { AiButton, Field } from "./ui";

const LAYER_LABELS: Record<keyof TechStack, string> = {
  frontend: "Frontend",
  backend: "Backend",
  database: "Database",
  deployment: "Deployment",
};

export function StepStack({
  data,
  onStackChange,
  onAiApplied,
}: {
  data: WizardData;
  onStackChange: (stack: TechStack) => void;
  onAiApplied: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiReason, setAiReason] = useState("");

  const preset = data.appType ? STACK_PRESETS[data.appType] : undefined;

  function setLayer(layer: keyof TechStack, value: string) {
    onStackChange({ ...data.techStack, [layer]: value });
  }

  async function askAi() {
    setLoading(true);
    setError("");
    try {
      const result = await aiSuggest<{ techStack: TechStack; reason: string }>({
        action: "suggest-stack",
        appName: data.appName,
        appIdea: data.appIdea,
        problem: data.problem,
        targetUser: data.targetUser,
        appType: data.appType,
      });
      onStackChange(result.techStack);
      setAiReason(result.reason);
      onAiApplied();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal meminta rekomendasi AI.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <AiButton label="AI Pilihkan Stack" loading={loading} onClick={askAi} />
        {preset && (
          <button
            type="button"
            onClick={() => onStackChange(preset)}
            className="rounded-lg border border-border-soft px-4 py-2 font-mono text-sm text-muted hover:border-accent hover:text-accent"
          >
            Pakai pre-set {data.appType}
          </button>
        )}
      </div>
      {aiReason && <p className="text-sm text-accent">✦ {aiReason}</p>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      {(Object.keys(LAYER_LABELS) as (keyof TechStack)[]).map((layer) => (
        <Field key={layer} label={LAYER_LABELS[layer]}>
          <div className="flex flex-wrap gap-2">
            {[
              ...STACK_OPTIONS[layer],
              ...(data.techStack[layer] &&
              !STACK_OPTIONS[layer].includes(data.techStack[layer])
                ? [data.techStack[layer]]
                : []),
            ].map((option) => {
              const active = data.techStack[layer] === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setLayer(layer, active ? "" : option)}
                  className={`rounded-full border px-3 py-1.5 font-mono text-sm transition ${
                    active
                      ? "border-accent bg-accent-dim/50 text-accent"
                      : "border-border-soft bg-surface text-muted hover:border-muted hover:text-foreground"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
          <input
            value={data.techStack[layer]}
            onChange={(e) => setLayer(layer, e.target.value)}
            placeholder="Atau ketik sendiri…"
            className="mt-1 w-full rounded-lg border border-border-soft bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted/60 focus:border-accent focus:outline-none"
          />
        </Field>
      ))}
    </div>
  );
}
