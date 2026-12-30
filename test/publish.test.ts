/** From GitHub's word to a package on npm, against a registry that only listens: scripts/publish.ts. */
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { npmToken, publish } from "../scripts/publish";
import { writePackage } from "../scripts/release";

test("the id token becomes a token for this package, and bun publishes with it", async () => {
  const seen: { at: string; auth: string | null; body: string }[] = [];
  using server = Bun.serve({
    port: 0,
    async fetch(r) {
      const { pathname, search } = new URL(r.url);
      seen.push({
        at: `${r.method} ${pathname}${search}`,
        auth: r.headers.get("authorization"),
        body: await r.text(),
      });
      if (pathname === "/id") return Response.json({ value: "who-we-are" });
      if (pathname.includes("/oidc/")) return Response.json({ token: "for-an-hour" });
      return Response.json({ ok: true });
    },
  });
  const registry = `http://localhost:${server.port}`,
    folder = await mkdtemp(join(tmpdir(), "rotalacss-"));
  const token = await npmToken(
    "rotalacss",
    {
      ACTIONS_ID_TOKEN_REQUEST_URL: `${registry}/id?v=1`,
      ACTIONS_ID_TOKEN_REQUEST_TOKEN: "ask",
    },
    registry,
  );
  expect(seen.map((s) => [s.at, s.auth])).toEqual([
    ["GET /id?v=1&audience=npm%3Alocalhost", "Bearer ask"],
    ["POST /-/npm/v1/oidc/token/exchange/package/rotalacss", "Bearer who-we-are"],
  ]);

  const cwd = await writePackage("9.9.9-preview.1", join(folder, "package"));
  expect(
    await Bun.spawn(["bun", "pm", "pack", "--quiet", "--destination", folder], {
      cwd,
      stdout: "ignore",
    }).exited,
  ).toBe(0);
  expect(
    await publish(join(folder, "rotalacss-9.9.9-preview.1.tgz"), "preview", token, registry),
  ).toBe(0);
  const put = seen.find((s) => s.at.startsWith("PUT"))!;
  expect([put.at, put.auth]).toEqual(["PUT /rotalacss", "Bearer for-an-hour"]);
  const sent = JSON.parse(put.body);
  expect([sent.name, sent["dist-tags"], sent.access]).toEqual([
    "rotalacss",
    { preview: "9.9.9-preview.1" },
    "public",
  ]);
  await rm(folder, { recursive: true });
});

test("without the permission it says which one", async () => {
  await expect(npmToken("rotalacss", {})).rejects.toThrow("id-token: write");
});
