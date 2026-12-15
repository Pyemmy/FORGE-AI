import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { env } from "../env";

// Model named in CLAUDE.md §3: fast and cheap enough for a live demo.
export const MODEL = "claude-sonnet-5-5";

let client: Anthropic | null = null;
function anthropic(): Anthropic {
  if (!client) client = new Anthropic({ apiKey: env.anthropicApiKey, timeout: 45_000, maxRetries: 2 });
  return client;
}

export class AiError extends Error {}

/**
 * One structured-output call. The JSON arrives in the text block and is parsed here;
 * callers validate the shape with zod. Server-side fallback is on, so a declined
 * request is retried on another model inside the same call instead of failing on stage.
 */
export async function jsonCall(opts: {
  system: string;
  user: string;
  schema: Record<string, unknown>;
  effort: "low" | "medium" | "high";
  maxTokens?: number;
}): Promise<unknown> {
  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await anthropic().beta.messages.create({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: opts.system,
      messages: [{ role: "user", content: opts.user }],
      output_config: { effort: opts.effort, format: { type: "json_schema", schema: opts.schema } },
    });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new AiError("The Claude API key was rejected. Check ANTHROPIC_API_KEY.");
    if (e instanceof Anthropic.RateLimitError) throw new AiError("Claude is rate limited right now. Try again in a minute.");
    if (e instanceof Anthropic.APIConnectionError) throw new AiError("Couldn't reach the Claude API.");
    if (e instanceof Anthropic.APIError) throw new AiError(`Claude API error ${e.status ?? ""}: ${e.message}`);
    throw e;
  }
  if (response.stop_reason === "refusal") throw new AiError("Claude declined this request.");
  if (response.stop_reason === "max_tokens") throw new AiError("Claude's answer was cut off. Try a shorter brief.");
  const text = response.content.find((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")?.text;
  if (!text) throw new AiError("Claude returned no answer.");
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AiError("Claude's answer wasn't valid JSON.");
  }
}
