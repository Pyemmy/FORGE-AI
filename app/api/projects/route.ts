import { z } from "zod";
import { db, must } from "@/lib/db";
import { body, handle, ok } from "@/lib/http";
import { randomToken } from "@/lib/crypto";
import type { Project } from "@/lib/types";

const Create = z.object({
  client_name: z.string().trim().min(1, "Add the client's name").max(120),
  app_url: z.string().trim().url("Use a full address, like https://brightpath.lovable.app").max(500),
  brief: z.string().max(8000).default(""),
  freelancer_name: z.string().trim().max(120).default(""),
});

export async function POST(req: Request) {
  return handle(async () => {
    const input = await body(req, Create);
    const project = must(
      await db()
        .from("projects")
        .insert({ ...input, verify_token: randomToken(12) })
        .select("*")
        .single<Project>(),
      "Create project",
    );
    return ok({ project }, 201);
  });
}
