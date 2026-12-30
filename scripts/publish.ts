/**
 * Publishes a packed package from GitHub Actions: bun scripts/publish.ts <file.tgz> <tag>. `bun publish` does not know npm's Trusted Publisher yet, so
 * this asks GitHub who we are, gives that to npm for a token that lasts an hour (https://api-docs.npmjs.com, exchangeOidcToken), and hands it to bun.
 */
import { join } from "node:path";

const home = "https://registry.npmjs.org";

/** A short token for one package. env: what GitHub sets when the job has `id-token: write`. */
export async function npmToken(
  name: string,
  env: Record<string, string | undefined>,
  registry = home,
): Promise<string> {
  const { ACTIONS_ID_TOKEN_REQUEST_URL: ask, ACTIONS_ID_TOKEN_REQUEST_TOKEN: pass } = env;
  if (!ask || !pass) throw new Error("no id token: run this in a job with `id-token: write`");
  const url = new URL(ask);
  url.searchParams.set("audience", `npm:${new URL(registry).hostname}`);
  const id = await fetch(url, { headers: { authorization: `Bearer ${pass}` } });
  if (!id.ok) throw new Error(`GitHub answers ${id.status} for an id token`);
  const { value } = (await id.json()) as { value: string };
  const r = await fetch(
    `${registry}/-/npm/v1/oidc/token/exchange/package/${encodeURIComponent(name)}`,
    { method: "POST", headers: { authorization: `Bearer ${value}` } },
  );
  if (!r.ok)
    throw new Error(
      `npm answers ${r.status} for a token: ${await r.text()}\nIs the Trusted Publisher of ${name} set on npmjs.com, for this repository and publish.yml, and not expired?`,
    );
  return ((await r.json()) as { token: string }).token;
}

/** The exit code of `bun publish`. */
export function publish(file: string, tag: string, token: string, registry = home) {
  return Bun.spawn(
    ["bun", "publish", file, "--tag", tag, "--access", "public", "--registry", registry],
    { env: { ...process.env, NPM_CONFIG_TOKEN: token }, stdout: "inherit", stderr: "inherit" },
  ).exited;
}

if (import.meta.main) {
  const [file, tag, more] = process.argv.slice(2);
  if (!file || !tag || more) throw new Error("bun scripts/publish.ts <file.tgz> <tag>");
  const { name } = await Bun.file(join(import.meta.dir, "../package.json")).json(),
    token = await npmToken(name, process.env);
  console.log(`::add-mask::${token}`);
  process.exit(await publish(file, tag, token));
}
