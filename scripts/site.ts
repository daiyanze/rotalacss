/** The site: one page made of README.md, HTML.md and THEMES.md, so what it says is what the repository says. No script on it: the theme, light or dark and
    the density are radio buttons that the style sheet reads with :has(). `bun run site` writes it to dist/site. */
import { mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..");
const REPO = "https://github.com/daiyanze/rotalacss";
const read = (f: string) => Bun.file(join(root, f)).text();

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const unesc = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** The default first, then as they are named; blank, where a look of one's own starts, last. */
export const themeNames = () => {
  const all = readdirSync(join(root, "themes")).map((f) => f.replace(".css", ""));
  return ["soft", ...all.filter((t) => t !== "soft" && t !== "blank").sort(), "blank"];
};

/** Code in the shape of shapes/code.css. The words are marked in HTML, the comments in CSS too. */
const code = (text: string, lang: string) => {
  const mark = (kind: string, s: string) => `<span class="code-${kind}">${esc(s)}</span>`;
  const words =
    lang === "html"
      ? /(?<note><!--.*?-->)|(?<key><\/?[a-z][\w-]*)|(?<name>[a-z][\w-]*)(?==")|(?<str>"[^"]*")/g
      : lang === "css"
        ? /(?<note>\/\*.*?\*\/)|(?<key>@[a-z]+)|(?<str>"[^"]*")/g
        : /(?!)/g;
  const lines = text
    .trimEnd()
    .split("\n")
    .map((line) => {
      let out = "",
        at = 0;
      for (const m of line.matchAll(words)) {
        const [kind, s] = Object.entries(m.groups!).find(([, v]) => v !== undefined)!;
        out += esc(line.slice(at, m.index)) + mark(kind, s);
        at = m.index + s.length;
      }
      return `<span class="codebox-line">${out}${esc(line.slice(at))}</span>`;
    });
  // each line is a block, so the line ends between them would show as empty lines
  return `<div class="codebox" data-wrap><pre><code>${lines.join("")}</code></pre></div>`;
};

const LINKS: Record<string, string> = {
  "HTML.md": "#parts",
  "THEMES.md": "#a-new-theme",
  "README.md": "#with-tailwind-css-4",
};
/** Markdown as HTML: links between the documents become links on the page, headings go down `down` levels and can be linked to. */
const md = (text: string, down = 0) =>
  Bun.markdown
    .html(text)
    .replace(/<pre><code(?: class="language-(\w+)")?>([\s\S]*?)<\/code><\/pre>/g, (_, lang, s) =>
      code(unesc(s), lang ?? ""),
    )
    .replace(/href="([^"#:]+)"/g, (_, to) => `href="${LINKS[to] ?? `${REPO}/blob/develop/${to}`}"`)
    .replace(/<h(\d)>(.*?)<\/h\1>/g, (_, n, s) => {
      const h = Number(n) + down;
      return `<h${h} id="${slug(unesc(s.replace(/<[^>]+>/g, "")))}">${s}</h${h}>`;
    });

export type Part = { title: string; id: string; about: string; html: string };
export const parts = async (): Promise<Part[]> =>
  (await read("HTML.md"))
    .split(/^## /m)
    .slice(1)
    .map((s) => {
      const [title] = s.split("\n", 1),
        [about, rest] = s.slice(title.length).split("```html\n");
      return { title, id: slug(title), about: about.trim(), html: rest.split("\n```")[0] };
    });

const section = ({ title, id, about, html }: Part) => `
<section class="site-part" aria-labelledby="${id}">
  <div class="site-about prose">
    <h3 id="${id}"><a href="#${id}">${esc(title)}</a></h3>
    ${md(about)}
  </div>
  <div class="site-demo">${html.replace(/href="[^"]*"/g, `href="#${id}"`)}</div>
  ${code(html, "html")}
</section>`;

/** The same few parts in every theme. No ids, as the page has it many times. */
const scene = `
<div class="site-scene">
  <div class="row">
    <button type="button" class="btn" data-kind="main">New order</button>
    <button type="button" class="btn">Export</button>
  </div>
  <div class="stat">
    <div class="stat-label">Revenue</div>
    <div class="stat-value">$12.4K</div>
    <div class="stat-change"><b data-tone="good"><span aria-hidden="true">▲ </span><span class="ui-sr">up </span>12%</b> than last month</div>
  </div>
  <ul class="items" aria-label="Orders">
    <li><div class="item"><span class="item-text"><span>#1042</span><small>Ana Ruiz</small></span><span class="badge" data-tone="good">Paid</span></div></li>
    <li><div class="item"><span class="item-text"><span>#1041</span><small>Tom Berg</small></span><span class="badge" data-tone="warn">Waiting</span></div></li>
    <li><div class="item"><span class="item-text"><span>#1040</span><small>Li Wen</small></span><span class="badge" data-tone="bad">Refused</span></div></li>
  </ul>
</div>`;

const gallery = (theme: string) => `
<section class="site-theme" aria-labelledby="theme-of-${theme}">
  <div class="site-theme-head">
    <h3 id="theme-of-${theme}">${theme}</h3>
    <label class="btn" data-size="small" for="theme-${theme}">Use on this page</label>
  </div>
  <div class="site-pair">
    ${["light", "dark"]
      .map(
        (mode) =>
          `<div class="ui-page" role="group" aria-label="${theme}, ${mode}" data-ui="${theme}" data-theme="${mode}">${scene}</div>`,
      )
      .join("\n    ")}
  </div>
</section>`;

const choice = (name: string, label: string, values: string[]) => `
<fieldset class="segm" id="site-${name}">
  <legend class="ui-sr">${label}</legend>
  <div class="segm-list">
    ${values
      .map(
        (v, i) =>
          `<label><input type="radio" name="site-${name}" id="${name}-${v}" value="${v}"${i ? "" : " checked"}><span>${v}</span></label>`,
      )
      .join("\n    ")}
  </div>
</fieldset>`;

/** A dot in the colour itself before the name of each variable that is one. */
const dots = (html: string, soft: string) =>
  html.replace(/<code>(--ui-[a-z0-9-]+)<\/code>/g, (all, v) =>
    new RegExp(`${v}: light-dark\\(#`).test(soft)
      ? `<code><i class="site-dot" aria-hidden="true" style="background:var(${v})"></i>${v}</code>`
      : all,
  );

export const page = async () => {
  const [readme, themesDoc, soft, pkg, all] = await Promise.all([
    read("README.md"),
    read("THEMES.md"),
    read("themes/soft.css"),
    Bun.file(join(root, "package.json")).json(),
    parts(),
  ]);
  const intro = (await read("HTML.md")).split(/^## /m)[0].replace(/^# .*\n/, "");
  const start = readme.split(/^## Working on it/m)[0].replace(/^# .*\n/, "");
  const cut = start.indexOf("```"),
    lead = start.slice(0, cut),
    use = start.slice(cut);
  const [making, tables] = themesDoc.replace(/^# .*\n/, "").split(/^(?=## For everything)/m);
  const link = (id: string, text: string) => `<li><a href="#${id}">${esc(text)}</a></li>`;
  return `<!doctype html>
<html lang="en" data-ui="site">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Rotala: a design system in plain CSS</title>
<meta name="description" content="${esc(pkg.description)}">
<link rel="canonical" href="https://rotalacss.com/">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="rotala.css">
<link rel="stylesheet" href="site.css">
</head>
<body class="ui-page">
<a class="btn site-skip" href="#main">Skip to the page</a>
<header class="site-bar">
  <a class="site-name" href="#main"><img src="/icon.svg" alt="" width="28" height="28">Rotala</a>
  ${choice("theme", "Theme", themeNames())}
  ${choice("mode", "Light or dark", ["system", "light", "dark"])}
  ${choice("density", "Density", ["normal", "compact", "roomy"])}
</header>
<main id="main" tabindex="-1">
  <div class="site-hero">
    <div class="site-lead">
      <h1>Rotala</h1>
      ${md(lead)}
      <div class="row">
        <a class="btn" data-kind="main" href="#start">Start</a>
        <a class="btn" href="${REPO}">GitHub</a>
      </div>
    </div>
    ${scene}
  </div>
<div class="site">
<nav class="site-nav" aria-label="On this page">
  <h2><a href="#start">Start</a></h2>
  <ul>${link("a-look-of-your-own", "A look of your own")}${link("with-tailwind-css-4", "With Tailwind CSS 4")}</ul>
  <h2><a href="#themes">Themes</a></h2>
  <ul>${link("a-new-theme", "A new theme")}${link("beside-tailwind-css", "Beside Tailwind CSS")}${link("for-everything", "Variables for everything")}${link("for-one-component", "Variables for one component")}</ul>
  <h2><a href="#parts">Parts</a></h2>
  <ul>${all.map((p) => link(p.id, p.title)).join("")}</ul>
</nav>
<div class="site-text">
  <div class="prose">
    <h2 id="start">Start</h2>
    ${md(use)}
  </div>
  <div class="prose">
    <h2 id="themes">Themes</h2>
    <p>The same HTML in each theme, light and dark.</p>
  </div>
  ${themeNames().map(gallery).join("")}
  <div class="prose">
    ${md(making, 1)}
  </div>
  <div class="prose site-tables">
    ${dots(md(tables, 1), soft)}
  </div>
  <div class="prose">
    <h2 id="parts">Parts</h2>
    ${md(intro)}
  </div>
  ${all.map(section).join("")}
</div>
</div>
</main>
<footer class="site-foot">rotalacss ${esc(pkg.version)}, MIT. <a href="${REPO}">github.com/daiyanze/rotalacss</a></footer>
</body>
</html>
`;
};

/** Every shape and theme in one file, and each theme once more under the radio button that picks it. */
export const styles = async () => {
  const shapes = [...(await read("shapes/all.css")).matchAll(/@import "\.\/(.+?)"/g)].map(
    (m) => `shapes/${m[1]}`,
  );
  const names = themeNames(),
    themes = await Promise.all(names.map((t) => read(`themes/${t}.css`)));
  const picked = themes.map((css, i) =>
    css.replaceAll(`[data-ui="${names[i]}"]`, `:root:has(#theme-${names[i]}:checked)`),
  );
  return [...(await Promise.all(shapes.map(read))), ...themes, ...picked].join("\n");
};

/* Besides these two, the site is the files in site/ as they are: site.css; icon.svg, and favicon.svg, the same with fewer tones and wider gaps for 32px and
   less, which favicon.ico has as pixels; and for Cloudflare _headers and _redirects, which says where the addresses of the site for Rotala 0.0.x lead now. */
if (import.meta.main) {
  const out = join(root, "dist/site");
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  await Promise.all([
    Bun.write(join(out, "index.html"), await page()),
    Bun.write(join(out, "rotala.css"), await styles()),
    ...readdirSync(join(root, "site")).map((f) =>
      Bun.write(join(out, f), Bun.file(join(root, "site", f))),
    ),
  ]);
  console.log(`${out}: ${(await parts()).length} parts, ${themeNames().length} themes`);
}
