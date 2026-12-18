import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { DiscoverError } from "./discover";
import { RunError } from "./runner";
import { ProofError } from "./proofs";
import { AiError } from "./ai/claude";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status, headers: { "cache-control": "no-store" } });
}

export async function body<T extends z.ZodType>(req: Request, schema: T): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    throw new BadInput("The request body isn't valid JSON.");
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new BadInput(first ? `${first.path.join(".") || "body"}: ${first.message}` : "Invalid request.");
  }
  return parsed.data;
}

export class BadInput extends Error {}
export class NotFound extends Error {}
export class Conflict extends Error {}

/** Known errors become readable messages; anything else is a 500 without internals. */
export function handle(fn: () => Promise<Response>): Promise<Response> {
  return fn().catch((e: unknown) => {
    if (e instanceof BadInput) return fail(e.message, 400);
    if (e instanceof NotFound) return fail(e.message, 404);
    if (e instanceof Conflict) return fail(e.message, 409);
    if (e instanceof DiscoverError || e instanceof RunError || e instanceof ProofError) return fail(e.message, 422);
    if (e instanceof AiError) return fail(e.message, 502);
    console.error("[forge] unhandled", e instanceof Error ? e.message : e);
    return fail("Something went wrong on FORGE's side. Try again.", 500);
  });
}

export const uuid = z.string().uuid();
