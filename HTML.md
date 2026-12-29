# The HTML of each part

What to write for a part to have its look. Classes say what a thing is, `data-*` which kind of it, and `aria-*` its state: the shapes read all three, so what a
screen reader hears and what the eye sees stay the same. A page that does not load `shapes/all.css` loads `base.css` and the file named with the part.

These need no script. The rest of `shapes/` does, for keys, focus or state: select, menu, pop, dialog, sheet, combo, date, table, chart and its kin, tabs, tree, transfer, toast, tip,
palette, chat and the parts for a finger. [dicranum](https://github.com/daiyanze/dicranum) has those as components.

## Button

`shapes/button.css`. `data-kind`: `main`, `danger`, `quiet`. `data-size="small"`. `aria-busy="true"` turns a ring in it. On an `<a>` too.

```html
<button type="button" class="btn" data-kind="main">New order</button>
<button type="button" class="btn">Export</button>
<button type="button" class="btn" data-kind="danger" data-size="small">Delete</button>
```

## Page title

`shapes/page.css`, `shapes/button.css`

```html
<header class="head">
  <div class="head-text">
    <h1>Orders</h1>
    <p>128 today</p>
  </div>
  <div class="head-actions">
    <button type="button" class="btn">Export</button>
  </div>
</header>
```

## Facts

`shapes/page.css`

```html
<dl class="facts">
  <div>
    <dt>Customer</dt>
    <dd>Ana Ruiz</dd>
  </div>
  <div>
    <dt>Paid</dt>
    <dd>$42.00</dd>
  </div>
</dl>
```

## Badge

`shapes/page.css`. `data-tone`: `good`, `warn`, `bad`, or none.

```html
<span class="badge" data-tone="good">Paid</span>
```

## Card

`shapes/card.css`. `<div class="cards">` sets cards side by side.

```html
<section class="card" aria-labelledby="recent">
  <div class="card-head">
    <h2 id="recent">Recent orders</h2>
  </div>
  <p>…</p>
</section>
```

## Number

`shapes/card.css`

```html
<div class="stat">
  <div class="stat-label">Revenue</div>
  <div class="stat-value">$12.4K</div>
  <div class="stat-change">
    <b data-tone="good">
      <span aria-hidden="true">▲ </span>
      <span class="ui-sr">up </span>
      12%
    </b>
    than last month
  </div>
</div>
```

## What waits

`shapes/card.css`

```html
<span class="skel">
  <i aria-hidden="true" style="width:100%"></i>
  <i aria-hidden="true" style="width:60%"></i>
</span>
```

## List

`shapes/item.css`. A row that leads nowhere is a `<div class="item">`.

```html
<ul class="items" aria-label="Orders">
  <li>
    <a class="item" href="/orders/1042">
      <span class="item-text">
        <span>#1042</span>
        <small>Two things</small>
      </span>
      <span class="item-end">$42.00</span>
    </a>
  </li>
</ul>
```

## Face

`shapes/item.css`. `data-size`: `small`, `large`. `data-square` for a thing.

```html
<span class="face" role="img" aria-label="Ana Ruiz">
  <span>AR</span>
</span>
```

## Line, keys

`shapes/item.css`

```html
<div class="line" role="separator"></div>
<kbd class="keys">
  <kbd>Ctrl</kbd>
  <kbd>K</kbd>
</kbd>
```

## Message

`shapes/notice.css`. `data-tone`: `good`, `warn`, `bad`, or none.

```html
<div class="alert" data-tone="warn" role="alert">
  <span class="alert-mark" aria-hidden="true">!</span>
  <div class="alert-text">
    <b>Stock is low</b>
    <div>Three left.</div>
  </div>
</div>
```

## Progress

`shapes/notice.css`. `--prog`: from 0 to 1.

```html
<div class="prog">
  <span class="prog-label" aria-hidden="true">Upload</span>
  <span class="prog-value" aria-hidden="true">40%</span>
  <div class="prog-bar" role="progressbar" aria-label="Upload" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40" aria-valuetext="40%" style="--prog:0.4"></div>
</div>
```

## Spinner

`shapes/notice.css`. `data-size`: `small`, `large`.

```html
<span class="spin" role="status">
  <span class="ui-sr">Loading</span>
</span>
```

## Nothing yet

`shapes/notice.css`, `shapes/button.css`

```html
<div class="empty">
  <b>No orders yet</b>
  <div>They show here.</div>
  <div class="empty-foot">
    <button type="button" class="btn" data-kind="main">New order</button>
  </div>
</div>
```

## Parts that open

`shapes/fold.css`. With the same `name` on each `<details>`, one is open at a time.

```html
<div class="fold">
  <details open>
    <summary>
      <span>Delivery</span>
    </summary>
    <div class="fold-body">
      <p>Two days.</p>
    </div>
  </details>
</div>
```

## Breadcrumbs

`shapes/ways.css`

```html
<nav class="crumbs" aria-label="Breadcrumbs">
  <ol>
    <li>
      <a href="/orders">Orders</a>
    </li>
    <li>
      <span aria-current="page">#1042</span>
    </li>
  </ol>
</nav>
```

## Pages

`shapes/ways.css`

```html
<nav class="pages" aria-label="Pages">
  <a href="?page=1" aria-label="Previous page">
    <span aria-hidden="true">‹</span>
  </a>
  <a href="?page=1" aria-label="Page 1">1</a>
  <a href="?page=2" aria-label="Page 2" aria-current="page">2</a>
  <a href="?page=3" aria-label="Page 3">3</a>
  <span class="pages-short" aria-hidden="true">2 / 3</span>
  <a href="?page=3" aria-label="Next page">
    <span aria-hidden="true">›</span>
  </a>
</nav>
```

## Steps

`shapes/ways.css`. `data-state`: `done`, `now`, `next`. `data-down` puts them under one another.

```html
<ol class="stages" aria-label="Order">
  <li data-state="done">
    <span class="stages-n" aria-hidden="true">1</span>
    <span class="stages-text">
      Cart
      <span class="ui-sr">, done</span>
    </span>
  </li>
  <li data-state="now" aria-current="step">
    <span class="stages-n" aria-hidden="true">2</span>
    <span class="stages-text">Payment</span>
  </li>
  <li data-state="next">
    <span class="stages-n" aria-hidden="true">3</span>
    <span class="stages-text">Done</span>
  </li>
</ol>
```

## Field

`shapes/field.css`, `shapes/form.css`. With `aria-invalid="true"` on the input, what is wrong goes in `.ui-error`.

```html
<div class="fld">
  <label for="email">Email</label>
  <input id="email" name="email" aria-describedby="email-hint" type="email">
  <small class="ui-error"></small>
  <span class="form-hint" id="email-hint">For the receipt.</span>
</div>
```

## Checkbox, switch

`shapes/form.css`. `role="switch"` makes it a switch.

```html
<div class="check">
  <input type="checkbox" id="news" name="news">
  <label for="news">News</label>
  <small class="ui-error"></small>
</div>
<div class="check">
  <input type="checkbox" role="switch" id="on" name="on">
  <label for="on">On</label>
  <small class="ui-error"></small>
</div>
```

## One of a few

`shapes/choice.css`, `shapes/form.css`

```html
<fieldset class="radios">
  <legend>Step</legend>
  <div class="radios-list">
    <label>
      <input type="radio" name="step" value="day">
      <span>Day</span>
    </label>
    <label>
      <input type="radio" name="step" value="week">
      <span>Week</span>
    </label>
  </div>
  <small class="ui-error"></small>
</fieldset>
```

## One of a few, in one box

`shapes/choice.css`, `shapes/form.css`

```html
<fieldset class="segm">
  <legend class="ui-sr">Span</legend>
  <div class="segm-list">
    <label>
      <input type="radio" name="span" value="day">
      <span>Day</span>
    </label>
    <label>
      <input type="radio" name="span" value="week">
      <span>Week</span>
    </label>
  </div>
  <small class="ui-error"></small>
</fieldset>
```

## One after another

`shapes/time.css`. `data-tone` as on a badge.

```html
<ol class="time" aria-label="Order">
  <li data-tone="good">
    <span class="time-dot" aria-hidden="true"></span>
    <div class="time-head">
      <span>Paid</span>
      <small>14:20</small>
    </div>
  </li>
  <li>
    <span class="time-dot" aria-hidden="true"></span>
    <div class="time-head">
      <span>Placed</span>
      <small>14:18</small>
    </div>
  </li>
</ol>
```

## Text

`shapes/text.css`. Headings, lists, quotes, code and tables written as plain HTML.

```html
<div class="prose">
  <h2>Returns</h2>
  <p>Within 30 days.</p>
</div>
```
