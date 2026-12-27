// SPDX-License-Identifier: MIT
// ai-bridge: optional BYOK tutor/review (H21, §10.3). Disabled unless the user
// configures a key. Keys stay in local settings; only the user's chosen provider
// receives data, and only when used. No default endpoint, no telemetry.
export interface AiAskPayload {
  provider: "openai" | "anthropic" | "ollama";
  baseUrl: string;
  apiKey?: string;
  model?: string;
  systemPrompt: string;
  userMessage: string;
  context?: string;
}

export async function aiAsk(payload: AiAskPayload): Promise<{ ok: boolean; reply?: string; error?: string }> {
  try {
    if (payload.provider === "ollama") {
      const res = await fetch(payload.baseUrl.replace(/\/$/, "") + "/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: payload.model ?? "llama3", prompt: `${payload.systemPrompt}\n\n${payload.userMessage}`, stream: false }),
      });
      if (!res.ok) return { ok: false, error: `Ollama ${res.status}` };
      const data = (await res.json()) as { response?: string };
      return { ok: true, reply: data.response ?? "" };
    }
    if (payload.provider === "anthropic") {
      const res = await fetch(payload.baseUrl.replace(/\/$/, "") + "/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": payload.apiKey ?? "", "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: payload.model ?? "claude-sonnet-4-20250514", max_tokens: 800, system: payload.systemPrompt, messages: [{ role: "user", content: payload.userMessage }] }),
      });
      if (!res.ok) return { ok: false, error: `Anthropic ${res.status}` };
      const data = (await res.json()) as { content?: { text?: string }[] };
      return { ok: true, reply: data.content?.map((c) => c.text ?? "").join("") };
    }
    // OpenAI-compatible default
    const res = await fetch(payload.baseUrl.replace(/\/$/, "") + "/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${payload.apiKey ?? ""}` },
      body: JSON.stringify({ model: payload.model ?? "gpt-4o-mini", messages: [{ role: "system", content: payload.systemPrompt }, { role: "user", content: payload.userMessage }], max_tokens: 800 }),
    });
    if (!res.ok) return { ok: false, error: `OpenAI ${res.status}` };
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    return { ok: true, reply: data.choices?.[0]?.message?.content ?? "" };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export async function aiReview(payload: AiAskPayload & { code: string; failingTests: string }): Promise<{ ok: boolean; reply?: string; error?: string }> {
  return aiAsk({
    ...payload,
    userMessage: `Here is my code:\n\`\`\`\n${payload.code}\n\`\`\`\n\nFailing tests:\n${payload.failingTests}\n\nExplain what is wrong and how to fix it, in plain English.`,
  });
}
