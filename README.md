# Rotala

A design system in plain CSS. Write HTML with its class names and it has a look; change the look by naming a theme, or by setting variables.
There is no JavaScript in it and nothing to build.

```sh
bun add rotalacss
```

```html
<link rel="stylesheet" href="rotalacss/shapes/all.css">
<link rel="stylesheet" href="rotalacss/themes/soft.css">

<body class="ui-page">
  <button class="btn" data-kind="main" type="button">New order</button>
</body>
```

- **Shapes** (`shapes/`): one file per component. Load `all.css`, or `base.css` and the ones the page uses. The menus of a game are in `game.css`, which `all.css` leaves out.
- **Themes** (`themes/`): values only. `soft` is the default; `quiet`, `poster` and `blank` are there too. Each has a light and a dark side.
- **The HTML of each part**: [HTML.md](HTML.md).
- **The site**, [rotalacss.com](https://rotalacss.com): every part and every theme on one page, made from these documents. `bun run site` writes it to `dist/site`; there is nothing to serve, open `index.html`.

## A look of your own

Start from `blank`, which has thin lines, text and nothing else: `<html data-ui="blank">` with `rotalacss/themes/blank.css`. Then

- set variables in one rule: [THEMES.md](THEMES.md) lists every one; or
- write the class again. `@import "rotalacss";` puts the shapes and `soft` in a layer, so a rule of yours counts over them, in any order:

```css
@import "rotalacss";
@import "rotalacss/themes/blank.css" layer(rotala);

.btn { border-radius: 3px; }
```

A reset that is in no layer counts over them too: put it in one before, `@layer reset, rotala;`.

A theme for others to install is a package named `rotala-theme-…`; more parts, `rotala-extension-…`.

## With Tailwind CSS 4

Not needed, and at home beside it. `tailwind.css` makes utilities of the theme's values, `bg-surface`, `text-muted`, `rounded-lg`, which follow the theme and its dark side:

```css
@layer theme, base, rotala, components, utilities;
@import "tailwindcss";
@import "rotalacss";
@import "rotalacss/tailwind.css";
```

It takes the place of Tailwind's own `rounded-sm`, `-md` and `-lg`.

Dialogs, menus, calendars and tables also need keys, focus and state, which CSS cannot give: [dicranum](https://github.com/daiyanze/dicranum) has
components for them, drawn with these shapes.

## Working on it

`bun install`, then `bun run check`: layout of the code, types, and the rules of the themes (every variable set, no colour in a shape, text that can be
read in light and dark, chart colours a colour-blind reader can tell apart).

Changes go to `develop`, with a line in [CHANGES.md](CHANGES.md); every push there publishes `rotalacss@preview`. To release: on `develop`, turn “未发布” in CHANGES.md
into the version and the date, write the version in package.json, and merge `develop` into `main`. That publishes to npm, tags the version and makes its
GitHub Release with those words.

`bun run package` writes the package as npm gets it to `dist/npm`, with the version in package.json. Nobody publishes by hand, unless the workflow is
broken: then `bun run package`, and `bun publish --access public` in `dist/npm`, with a token of npm in `NPM_CONFIG_TOKEN`.
