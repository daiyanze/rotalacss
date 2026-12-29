# Rotala

A design system in plain CSS. Write HTML with its class names and it has a look; change the look by naming a theme, or by setting variables.
There is no JavaScript in it and nothing to build.

```sh
npm install rotala@preview
```

```html
<link rel="stylesheet" href="rotala/shapes/all.css">
<link rel="stylesheet" href="rotala/themes/soft.css">

<body class="ui-page">
  <button class="btn" data-kind="main" type="button">New order</button>
</body>
```

- **Shapes** (`shapes/`): one file per component. Load `all.css`, or `base.css` and the ones the page uses.
- **Themes** (`themes/`): values only. `soft` is the default; `quiet`, `ticket` and `newspaper` are there too. Each has a light and a dark side.
- **Your own look**: one rule that sets variables. [THEMES.md](THEMES.md) lists every one.

Dialogs, menus, calendars and tables also need keys, focus and state, which CSS cannot give: [dicranum](https://github.com/daiyanze/dicranum) has
components for them, drawn with these shapes.

## Working on it

`bun install`, then `bun run check`: layout of the code, types, and the rules of the themes (every variable set, no colour in a shape, text that can be
read in light and dark, chart colours a colour-blind reader can tell apart).
