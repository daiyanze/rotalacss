/**
 * What a push publishes to npm (.github/workflows/publish.yml). master: the version in package.json, as "latest", when npm does not have it yet.
 * develop: a preview of the version to come, as "preview", at every push. bun scripts/release.ts master|develop says which; --pack <folder> writes
 * the package there too. bun scripts/release.ts notes <version> prints what CHANGES.md says about it, for its GitHub Release.
 * bun run package (bun scripts/release.ts package) only writes the package, with the version in package.json, to dist/npm.
 */
import { appendFile, cp, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";

const root = join(import.meta.dir, "..");
export type Release = { version: string; tag: "latest" | "preview" };

/** CHANGES.md by version; what has none yet under "next". */
export function splitNotes(md: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of md.split(/^## /m).slice(1)) {
    const [head, ...rest] = part.split("\n");
    out[head.startsWith("未发布") ? "next" : head.trim().split(/\s/)[0]] = rest.join("\n").trim();
  }
  return out;
}

/** What CHANGES.md says about one version. */
export function notesOf(md: string, version: string): string {
  const said = splitNotes(md)[version];
  if (!said) throw new Error(`CHANGES.md has no words for ${version}`);
  return said;
}

/** number: the version in package.json. published: what npm has. notes: CHANGES.md. run: a number that only grows. null: nothing to publish. */
export function release(
  branch: string,
  number: string,
  published: readonly string[],
  notes: string,
  run: number,
): Release | null {
  const parts = /^(\d+)\.(\d+)\.(\d+)$/.exec(number);
  if (!parts)
    throw new Error(`package.json says ${number}: write a plain version such as 0.2.0 there`);
  const out = published.includes(number);
  if (branch === "develop") {
    // after 0.1.0 comes at least 0.1.1, so a preview stands above the last version and below the next, whichever that will be
    const next = out ? `${parts[1]}.${parts[2]}.${Number(parts[3]) + 1}` : number,
      version = `${next}-preview.${run}`;
    return published.includes(version) ? null : { version, tag: "preview" };
  }
  if (branch !== "master") throw new Error(`nothing is published from ${branch}`);
  const said = splitNotes(notes);
  if (said.next)
    throw new Error(
      `CHANGES.md still has changes under “未发布”. Give them a version and a date there, and write the same version in package.json (now ${number}${out ? ", which npm has" : ""})`,
    );
  if (out) return null;
  notesOf(notes, number);
  return { version: number, tag: "latest" };
}

async function onNpm(name: string): Promise<string[]> {
  const r = await fetch(`https://registry.npmjs.org/${name}`, {
    headers: { accept: "application/vnd.npm.install-v1+json" },
  });
  if (r.status === 404) return []; // before the first version
  if (!r.ok) throw new Error(`npm answers ${r.status} for ${name}`);
  return Object.keys(((await r.json()) as { versions: object }).versions);
}

/** The package as npm gets it: the files package.json names, without what only this repository needs. */
export async function writePackage(version: string, out = join(root, "dist/npm")) {
  const {
    private: _,
    devDependencies: _d,
    scripts: _s,
    packageManager: _p,
    ...about
  } = await Bun.file(join(root, "package.json")).json();
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  for (const f of [...about.files, "README.md", "LICENSE"])
    await cp(join(root, f), join(out, f), { recursive: true });
  await Bun.write(join(out, "package.json"), `${JSON.stringify({ ...about, version }, null, 2)}\n`);
  return out;
}

if (import.meta.main && process.argv[2] === "notes") {
  console.log(notesOf(await Bun.file(join(root, "CHANGES.md")).text(), process.argv[3] ?? ""));
} else if (import.meta.main && process.argv[2] === "package") {
  const { name, version } = await Bun.file(join(root, "package.json")).json();
  await writePackage(version);
  console.log(`${name}@${version}, in dist/npm`);
} else if (import.meta.main) {
  const [branch = "", flag, folder] = process.argv.slice(2),
    { name, version } = await Bun.file(join(root, "package.json")).json(),
    is = release(
      branch,
      version,
      await onNpm(name),
      await Bun.file(join(root, "CHANGES.md")).text(),
      Number(process.env.GITHUB_RUN_NUMBER ?? 0),
    );
  console.log(
    is ? `${name}@${is.version}, as ${is.tag}` : `npm has ${version}: nothing to publish`,
  );
  if (is && flag === "--pack") {
    const to = resolve(folder);
    await mkdir(to, { recursive: true });
    const p = Bun.spawn(["bun", "pm", "pack", "--quiet", "--destination", to], {
      cwd: await writePackage(is.version),
      stdout: "ignore",
      stderr: "inherit",
    });
    if (await p.exited) throw new Error("bun pm pack failed");
  }
  if (process.env.GITHUB_OUTPUT)
    await appendFile(
      process.env.GITHUB_OUTPUT,
      `version=${is?.version ?? ""}\ntag=${is?.tag ?? ""}\n`,
    );
}
