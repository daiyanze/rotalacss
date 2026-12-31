/** Which version a push publishes, and what is in the package: scripts/release.ts. */
import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { notesOf, release, writePackage } from "../scripts/release";

const done = "# 更改\n\n## 0.2.0 · 2027-01-05\n\n- b\n\n## 0.1.0 · 2026-12-29\n\n- a\n",
  open = done.replace("## 0.2.0 · 2027-01-05", "## 未发布");

test("develop: a preview above the last version and below the next", () => {
  const is = release("develop", "0.1.0", ["0.0.0-stage", "0.1.0"], open, 12)!;
  expect(is).toEqual({ version: "0.1.1-preview.12", tag: "preview" });
  expect(Bun.semver.order(is.version, "0.1.0")).toBe(1);
  expect(Bun.semver.order(is.version, "0.1.1")).toBe(-1);
  expect(Bun.semver.order(is.version, "0.1.1-preview.9")).toBe(1);
  // the next number is already written down
  expect(release("develop", "0.2.0", ["0.1.0"], done, 13)?.version).toBe("0.2.0-preview.13");
  // the same run once more
  expect(release("develop", "0.1.0", ["0.1.0", "0.1.1-preview.12"], open, 12)).toBeNull();
});

test("master: the version in package.json, once", () => {
  expect(release("master", "0.2.0", ["0.1.0", "0.2.0-preview.13"], done, 14)).toEqual({
    version: "0.2.0",
    tag: "latest",
  });
  expect(release("master", "0.2.0", ["0.2.0"], done, 15)).toBeNull();
  // a heading with nothing under it yet
  const empty = done.replace("## 0.2.0", "## 未发布\n\n## 0.2.0");
  expect(release("master", "0.2.0", [], empty, 16)?.version).toBe("0.2.0");
});

test("master: changes without a version, and a version without words, stop it", () => {
  expect(() => release("master", "0.1.0", ["0.1.0"], open, 1)).toThrow("未发布");
  expect(() => release("master", "0.3.0", ["0.1.0"], done, 1)).toThrow("no words for 0.3.0");
  expect(() => release("master", "0.3.0-beta", [], done, 1)).toThrow("plain version");
  expect(() => release("claude/x", "0.2.0", [], done, 1)).toThrow("nothing is published");
});

test("the GitHub Release says what CHANGES.md says about that version, and nothing else", () => {
  expect(notesOf(done, "0.2.0")).toBe("- b");
  expect(notesOf(done, "0.1.0")).toBe("- a");
  expect(() => notesOf(done, "0.3.0")).toThrow("no words for 0.3.0");
});

test("before the first version: a preview of it", () => {
  expect(release("develop", "0.1.0", [], open, 3)?.version).toBe("0.1.0-preview.3");
});

test("the package has a file for every address README.md names, and no word of this repository's tools", async () => {
  const out = await writePackage("9.9.9", await mkdtemp(join(tmpdir(), "rotalacss-")));
  const about = await Bun.file(join(out, "package.json")).json(),
    text = await Bun.file(join(out, "README.md")).text();
  expect([about.version, about.private, about.devDependencies]).toEqual([
    "9.9.9",
    undefined,
    undefined,
  ]);
  const named = [...text.matchAll(/rotalacss\/([a-z/]+\.css)/g)].map((m) => m[1]);
  expect(named.length).toBeGreaterThan(3);
  for (const f of [...named, about.exports["."]])
    expect([f, await Bun.file(join(out, f)).exists()]).toEqual([f, true]);
  await rm(out, { recursive: true });
});
