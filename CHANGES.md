# 更改

每个版本一节，最新的在最上面，写给用 rotalacss 的人看：改了什么，要不要改代码。改了类名、`data-*` 属性或变量名的，前面写“要核对：”。
发布时把“未发布”改成版本号和日期，例如 `## 0.1.0 · 2027-01-05`，再在上面新开一节“未发布”。

## 未发布

## 0.1.0 · 2026-12-30

- 全部重写：纯 CSS 的设计系统，不再依赖 Tailwind。和 npm 上的 `rotala` 0.0.x 不兼容。
- 组件的样式在 `shapes/`，主题在 `themes/`：`soft`（默认）、`quiet`、`ticket`、`newspaper`，各有浅色和深色。来自 dicranum 0.2.1。
- 新增 `blank` 主题：只有细线和文字，从这里开始做自己的样子。
- 新增 `@import "rotalacss"`：样式放在 `@layer rotala` 里，自己写的 `.btn { … }` 总是生效。
- 新增 `rotalacss/tailwind.css`（可选）：Tailwind 4 里可以写 `bg-surface`、`text-muted`、`rounded-lg`，跟着主题变。
- 新增 HTML.md：24 个组件不用脚本的写法。
