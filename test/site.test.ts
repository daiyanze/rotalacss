/** The site says all of HTML.md and THEMES.md, runs no script, and its links lead somewhere. */
import { expect, test } from "bun:test";
import { join } from "node:path";
import { page, parts, styles, themeNames } from "../scripts/site";

const html = await page(),
  css = await styles(),
  ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);

test("every part of HTML.md is there, drawn and as code", async () => {
  const text = html.replace(/<[^>]+>/g, "");
  for (const p of await parts()) {
    expect(ids).toContain(p.id);
    expect(html).toContain(p.html.replace(/href="[^"]*"/g, `href="#${p.id}"`));
    const shown = p.html.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    expect(text).toContain(shown.replace(/"/g, "&quot;").replace(/\n/g, ""));
  }
});

test("every theme can be picked, and stands beside the others in light and dark", () => {
  expect(themeNames().length).toBeGreaterThan(4);
  for (const t of themeNames()) {
    expect(ids).toContain(`theme-${t}`);
    expect(css).toContain(`:root:has(#theme-${t}:checked) {`);
    for (const mode of ["light", "dark"])
      expect(html).toContain(`data-ui="${t}" data-theme="${mode}"`);
  }
});

test("no script, no id twice, no link that leads nowhere", () => {
  expect(html).not.toMatch(/<script|\son[a-z]+="|javascript:/);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
  const links = [...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((m) => m[1]);
  expect(links.filter((l) => !l.startsWith("https://") && !ids.includes(l.slice(1)))).toEqual([]);
});

test("the icons and other files the page asks for are there", async () => {
  const files = [...html.matchAll(/<(?:link|img)[^>]* (?:href|src)="\/([^"]+)"/g)].map((m) => m[1]);
  expect(files).toContain("favicon.svg");
  for (const f of files)
    expect(await Bun.file(join(import.meta.dir, "../site", f)).exists()).toBe(true);
});

test("the page round the parts has no colour of its own", async () => {
  const own = await Bun.file(join(import.meta.dir, "../site/site.css")).text();
  expect(own).not.toMatch(/:[^;{}]*?(#[0-9a-f]{3,8}\b|rgb\(|hsl\()/i);
});
