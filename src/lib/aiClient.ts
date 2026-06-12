import type { AiSuggestRequest } from "./types";

export async function aiSuggest<T>(payload: AiSuggestRequest): Promise<T> {
  const res = await fetch("/api/ai-suggest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "Permintaan AI gagal.");
  }
  return data as T;
}
