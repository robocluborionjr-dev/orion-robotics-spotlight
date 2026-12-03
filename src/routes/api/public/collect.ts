import { createFileRoute } from "@tanstack/react-router";

/**
 * Dev-only collector: the preview browser posts its saved club content here so
 * it can be baked into the site. Removed once the content is in the code.
 */
const OUT_DIR = "/tmp/club-data";
const OUT_FILE = "/tmp/club-data/payload.json";
const MAX_BYTES = 40 * 1024 * 1024;

export const Route = createFileRoute("/api/public/collect")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const raw = await request.text();
        if (raw.length > MAX_BYTES) return new Response("too big", { status: 413 });

        let parsed: unknown;
        try {
          parsed = JSON.parse(raw);
        } catch {
          return new Response("bad json", { status: 400 });
        }
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
          return new Response("bad shape", { status: 400 });
        }

        const { mkdir, writeFile } = await import("node:fs/promises");
        await mkdir(OUT_DIR, { recursive: true });
        await writeFile(OUT_FILE, JSON.stringify(parsed, null, 2), "utf8");

        return Response.json({ ok: true, bytes: raw.length });
      },
    },
  },
});
