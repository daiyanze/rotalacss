# 更改

每个版本一节，最新的在最上面，写给用 rotalacss 的人看：改了什么，要不要改代码。改了类名、`data-*` 属性或变量名的，前面写“要核对：”。
发布时把“未发布”改成版本号和日期，例如 `## 0.1.0 · 2027-01-05`，再在上面新开一节“未发布”。

## 未发布

- 要核对：删掉 `ticket` 和 `newspaper` 主题，它们和 `blank` 太像，只留 `blank`。用到 `themes/ticket.css`、`themes/newspaper.css` 或 `data-ui="ticket"`、`data-ui="newspaper"` 的，换成别的主题；想保留原来样子的，把 0.1.0 里的那个文件复制到自己的项目。类名和变量名没有变。
- 新增 `poster` 主题，照 Browsiege 网站的样子做：纯色、粗墨线、直角，阴影只往正下方落，主按钮是黄色，选中的是蓝色，有浅色和深色。标题字体得意黑（Smiley Sans）由页面自己加载，`@font-face` 里写 `font-weight: 400 900`；没有它时用系统字体。
- 新增 `shapes/game.css`：游戏菜单的样式（开始、设置、暂停、结束、确认、多人房间，页签、选项行、角色格子、底部按键条、按键提示）。**不在 `all.css` 里**，要用的页面自己加载。按菜单所在的框排版，不看窗口，手机横竖屏都适用。变量都以 `--gm-` 开头，不设时跟着主题走；`poster` 给了一套深色、金色选中、圆角的值。

## 0.1.0 · 2026-12-30

- 全部重写：纯 CSS 的设计系统，不再依赖 Tailwind。和 npm 上的 `rotala` 0.0.x 不兼容。
- 组件的样式在 `shapes/`，主题在 `themes/`：`soft`（默认）、`quiet`、`ticket`、`newspaper`，各有浅色和深色。来自 dicranum 0.2.1。
- 新增 `blank` 主题：只有细线和文字，从这里开始做自己的样子。
- 新增 `@import "rotalacss"`：样式放在 `@layer rotala` 里，自己写的 `.btn { … }` 总是生效。
- 新增 `rotalacss/tailwind.css`（可选）：Tailwind 4 里可以写 `bg-surface`、`text-muted`、`rounded-lg`，跟着主题变。
- 新增 HTML.md：24 个组件不用脚本的写法。
