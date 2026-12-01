# Design System — "Quiet"

A restrained, text-first system for a local task workspace. The reference is not a dashboard;
it is a document. Structure comes from alignment, 1px borders, and whitespace — not shadows,
gradients, or color.

---

## 1. Principles

1. **Calm by subtraction.** Remove before adding. One background, one surface, one accent.
2. **Text carries the hierarchy.** Size and weight do the work; color is a last resort.
3. **Chrome recedes.** Sidebar and top bar are quieter than content: smaller type, no shadow.
4. **One accent per view.** Accent marks selection, focus, and the primary action. Nothing else.
5. **Motion explains, never decorates.** Movement only when something appears, moves, or leaves.
6. **Keyboard is a first-class pointer.** Every hover affordance has a key, and a visible focus ring.

Banned: gradients, glassmorphism, neon, glows, animated backgrounds, emoji, pill-shaped buttons,
rainbow category colors, shadows on list rows, tooltip on every icon.

---

## 2. Tokens

Defined as CSS variables in `src/index.css`, exposed to Tailwind v4 via `@theme inline`.
Components use token utilities (`bg-surface`, `text-muted`), never raw `zinc-*` scales.

```css
@theme inline {
  --color-bg:          var(--bg);
  --color-panel:       var(--panel);
  --color-surface:     var(--surface);
  --color-surface-hover: var(--surface-hover);
  --color-border:      var(--border);
  --color-border-strong: var(--border-strong);
  --color-fg:          var(--fg);
  --color-muted:       var(--muted);
  --color-subtle:      var(--subtle);
  --color-accent:      var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-accent-fg:   var(--accent-fg);
  --color-success:     var(--success);
  --color-warning:     var(--warning);
  --color-danger:      var(--danger);
  --color-focus:       var(--focus);
}
```

### Color

| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#0f0f11` | `#fbfbfa` | App background, main pane |
| `panel` | `#0b0b0d` | `#f4f4f2` | Sidebar, top bar |
| `surface` | `#161619` | `#ffffff` | Composer, menus, dialogs |
| `surface-hover` | `#1c1c21` | `#eeeeeb` | Row hover, sidebar hover |
| `border` | `#26262c` | `#e4e4e1` | All 1px separators |
| `border-strong` | `#36363e` | `#d0d0cc` | Inputs, focus-adjacent edges |
| `fg` | `#ececef` | `#191919` | Primary text |
| `muted` | `#a2a2ad` | `#5f5f68` | Secondary text, meta |
| `subtle` | `#71717c` | `#8a8a93` | Placeholders, disabled, hints |
| `accent` | `#8b87ff` | `#5b57e0` | Selection, links, primary button |
| `accent-hover` | `#a5a1ff` | `#4a46cc` | Hover state |
| `accent-fg` | `#101014` | `#ffffff` | Text on accent |
| `success` | `#3fb950` | `#1a7f37` | "All done", import success |
| `warning` | `#d29922` | `#9a6700` | Medium priority dot, quota warning |
| `danger` | `#f85149` | `#cf222e` | High priority, destructive actions |
| `focus` | `#8b87ff` | `#5b57e0` | Focus ring only (2px, 2px offset) |

Rules:
- Priority is a **7px dot + text where space allows**: high = danger, medium = warning, low = subtle.
  Never three bright colors competing in a row.
- Collections carry no color. The sidebar icon is `text-subtle`; the active row gets
  `surface-hover` + `text-fg`.
- Accent is never used for decoration — not for icons, not for category chips, not for progress
  except the single progress bar.

### Typography

UI family: **Geist** (400 / 500 / 600 only — drop 300 and 700 from the font request).
Numeric/meta family: **Geist Mono** (400 / 500).
Reading family for note body: `ui-serif, Georgia, Cambria, "Times New Roman", serif`.

| Role | Size / line | Weight | Tracking | Token |
|---|---|---|---|---|
| Display (page title) | 20 / 28 | 600 | -0.02em | `text-xl` |
| Section title | 15 / 24 | 600 | -0.01em | `text-[15px]` |
| Body | 14 / 22 | 400 | 0 | `text-sm` |
| Body strong | 14 / 22 | 500 | 0 | `text-sm font-medium` |
| Note body | 15 / 26 | 400 serif | 0 | `font-reading` |
| Meta / label | 12 / 16 | 500 | 0.01em | `text-xs` |
| Micro (counts, kbd) | 11 / 14 | 500 mono | 0.02em | `text-[11px] font-mono` |

- Max 3 sizes visible in one region.
- Sentence case everywhere. No ALL CAPS labels; no letter-spaced section headers.
- Numbers in lists and counts use `font-mono` + `tabular-nums` so they don't jitter.

### Spacing

4px base. Allowed steps: `2, 4, 8, 12, 16, 20, 24, 32, 40, 56`.
- Row vertical padding: 8px. Sidebar item height: 30px. Top bar: 44px.
- Between sections in the main column: 32px. Between page title and list: 20px.
- No arbitrary values (`p-[13px]`) — if a value isn't on the scale, the design is wrong.

### Radius

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 4px | Checkbox, kbd, small chips |
| `rounded-md` | 6px | Buttons, inputs, sidebar rows, task rows |
| `rounded-lg` | 8px | Composer, menus, popovers |
| `rounded-xl` | 12px | Dialogs, toasts |

No full pills except the progress bar. Buttons are rectangles with 6px corners.

### Elevation

- Default: **no shadow.** Separation by 1px `border`.
- Popover/menu: `0 8px 24px rgb(0 0 0 / 0.16)` + border.
- Dialog: `0 24px 64px rgb(0 0 0 / 0.28)` + border.
- Never combine shadow and strong border on list rows.

### Motion

| Token | Duration | Easing | Use |
|---|---|---|---|
| `fast` | 120ms | `cubic-bezier(.2,0,0,1)` | Hover, color, checkbox |
| `base` | 180ms | same | Row enter/leave, detail expand |
| `slow` | 240ms | same | Dialog, sidebar overlay |

- No spring except drag reorder settle.
- Only animate `opacity`, `transform`, `height` (detail), and color.
- Global reduced-motion: all durations → `0.01ms`, no confetti, no reorder animation.
- Never animate layout on scroll.

### Iconography

Lucide, stroke `1.75`. 16px inline, 20px in empty states, 14px inside 28px icon buttons.
Icons use `text-muted`, becoming `text-fg` on hover. Icons never carry the only meaning —
always paired with text or an `aria-label`.

---

## 3. Layout

```
┌──────────────┬──────────────────────────────────────────┐
│ Sidebar 248  │ Top bar 44                               │
│              ├──────────────────────────────────────────┤
│ Workspace    │  ← content column, max 720, gutters 32   │
│ Search       │  Page title                  count · %   │
│ ──────────   │  Composer                                │
│ Smart lists  │  ── section label ──────────────────────  │
│ Collections  │  Task rows (32–56px)                     │
│ ──────────   │                                          │
│ Theme · ⚙    │  Footer count                            │
└──────────────┴──────────────────────────────────────────┘
```

- Sidebar: fixed 248px, `bg-panel`, right border. Collapses to 0; on `<900px` it becomes an
  overlay (280px) with a scrim and a 44px menu button in the top bar.
- Main column: `max-width: 720px`, centered, horizontal gutter 32px (20px mobile).
- Top bar: sticky, `bg-panel`, bottom border, no blur. Left: breadcrumb `Collection / View`.
  Right: search field (collapses to icon on narrow), `⌘K` button.
- Page header: title + one meta line with counts, then a 3px progress bar (only on Inbox /
  collection views). No greeting, no date badge, no live dot.
- No footer credit bar. Author/repo links move to Settings → About.

---

## 4. Components

### Button
| Variant | Background | Text | Border | Use |
|---|---|---|---|---|
| Primary | `accent` | `accent-fg` | none | One per view: "Add task", "Import" |
| Secondary | `surface` | `fg` | `border` | Cancel, Export |
| Ghost | transparent | `muted` → `fg` | none | Toolbar/icon actions |
| Danger ghost | transparent | `danger` | none | Delete, Clear completed |

Sizes: `sm` 28px h / 12px pad, `md` 32px h / 12px pad. Radius 6. Weight 500, 13px.
Disabled: opacity 50, `cursor-not-allowed`, no hover change. Loading: spinner replaces leading icon.

### IconButton
28×28 (36×36 on touch), radius 6. Icon 14px. Ghost by default. `aria-label` required.
Hover: `surface-hover`. Active: `surface`. Focus: ring.

### SidebarItem
30px height, 6px radius, 8px horizontal pad, 10px gap. `text-sm` (13px), `text-muted`.
States: hover `surface-hover`; **active** `surface-hover` + `text-fg` + 2px accent bar on the
left edge (inside the radius); count right-aligned in mono 11px `subtle`.
Section labels: 11px `subtle`, 8px top margin, no uppercase.
The sidebar is the only place counts appear twice (smart list + collection), and that is fine.

### Checkbox
16×16, radius 4, 1.5px border `border-strong`. Unchecked fill `transparent`. Hover border `muted`.
Checked: fill `accent`, white check, no border. Transition 120ms. The whole row is not a toggle —
only the box (and `x` when selected). Hit area padded to 28px.

### TaskRow
Layout: grip (16, visible on hover only) · checkbox · title (flex) · meta · actions (hover).
- Height 40px single-line; title truncates with ellipsis. Detail expands below.
- Hover: `surface-hover`; no border change, no lift, no shadow.
- Selected (keyboard): 2px left accent bar + `surface-hover`.
- Completed: title `muted` + `line-through`; row stays in place; no fade-out.
- Meta right: due date (`today` in accent, `overdue` in danger, else `muted`), estimate mono,
  7px priority dot. Category is **not** shown in the row when you're inside that collection;
  in Inbox it shows as plain `muted` text, not a colored chip.
- Actions: edit, delete. Opacity 100 on hover/focus-within, 60 at rest on touch.

### TaskDetail (inline, not a modal)
Expands under the row, `surface` background, 8px radius, 1px border, 16px padding, 12px gap.
Fields: note textarea (serif 15/26, auto-grow, no visible border until focus), then a quiet row
of native `<input type="date">`, estimate select, priority select, collection select.
`Esc` collapses. "Delete" bottom-left in danger ghost. No Save button — autosave + "Saved" text
that fades after 1.5s.

### Composer
Always visible at the top of the list. A single bordered box (`surface`, `border`, radius 8).
Row 1: `+` icon, input (`text-sm`, 44px), `Add` primary button on the right.
Row 2 (revealed on focus or when values exist): collection · due · estimate · priority chips.
Chips are 24px height, radius 4, `surface-hover` at rest, `accent` 12% + accent text when set.
`⌘Enter` opens the paste-notes panel (textarea + "Extract tasks" / "Add all" preview).
No mode tabs, no "Single task vs AI" toggle.

### TextField / Select / DateInput
Height 32, radius 6, `bg-bg`, 1px `border-strong`. Focus: border `accent` + ring. Placeholder
`subtle`. Labels are 12px `muted` above the field, never floating, never placeholder-as-label.

### SearchField
Height 32, icon 14 left, `⌘K`-style `/` hint right until typed, then a clear button.
Focus expands width from 160 → 240 (no layout shift: reserve the space on desktop).

### Dialog (native `<dialog>`)
Use the platform element with `showModal()`: backdrop, Esc, focus containment, and inert
background for free. 12px radius, `surface`, 1px border, max 480px (settings) / 640px (palette).
Header: 15px/600 title, 12px muted description, 28px close IconButton.
Footer: right-aligned Secondary + Primary. Destructive confirmations replace the primary with
a danger button and require a second click; no typed confirmations.

### CommandPalette
Anchored 15% from the top, 640px max, 8px radius, border, one shadow. Input row 44px.
Results grouped: Destinations · Actions · Tasks. Row 36px, selected row `surface-hover`,
left 2px accent bar, 12px muted shortcut on the right. Empty result: one line, no illustration.
Footer: 11px mono `↑↓ navigate · ↵ open · esc close`.

### Toast
Bottom-left (not center), 8px radius, `surface`, border, one shadow. 13px text + one action
(`Undo`). 6s, pauses on hover/focus. `role="status"` + `aria-live="polite"`. Max one visible;
a new toast replaces the old.

### EmptyState
Centered in the content column, 240px max, no card, no border. 20px icon `subtle`,
15px/600 title, 13px `muted` sentence, one action (primary or ghost). Three variants:
- "No tasks yet" → "Add your first task" (focus composer)
- "Nothing in {Collection}" → "Add a task to {Collection}"
- "No results for “{q}”" → "Clear search"

### Progress
3px track `border`, fill `accent`, radius 2, no animation on mount beyond a 180ms width ease.
Shown only on Inbox and collections, never on Completed/search.

### Kbd
11px mono, 4px radius, `surface-hover`, 1px border, 2px 5px padding, `subtle` text.
Only show a shortcut when it actually exists.

### Tooltip
Use sparingly: icon-only controls and truncated titles. Delay 400ms, 11px, `surface`,
1px border, 6px radius, no arrow. Never wrap a button that already has a visible label.

---

## 5. States

| State | Rule |
|---|---|
| Hover | Background shifts one step. Never scale, lift, or glow. |
| Focus | `2px` ring in `focus`, `2px` offset, always visible — not only on some elements. |
| Active/pressed | Background one step darker; no scale bounce. |
| Selected | `surface-hover` + 2px accent bar; must be visible without hover. |
| Disabled | 50% opacity, no pointer events, `aria-disabled`. |
| Loading | Inline spinner + "Extracting…" text; never a full-screen overlay. |
| Error | 13px `danger` text next to the control; one sentence, what to do next. |
| Empty | See EmptyState. Never a dashed box with an icon in the middle of the page. |
| Saved | Quiet 11px `muted` "Saved" that fades after 1.5s. No toast for autosave. |

---

## 6. Accessibility contract

- Contrast: text ≥ 4.5:1, UI borders and icons ≥ 3:1 against adjacent color.
- Keyboard: full operation, logical tab order, focus trap + restore in dialogs, no traps elsewhere.
- Focus visible on every interactive element, including custom rows and the drag grip.
- Semantics: `<nav>` for the sidebar, `<main>`, `<ul>/<li>` for lists, real `<button>`,
  `<dialog>` for modals, `aria-current="page"` for the active sidebar item.
- Live regions: progress/count changes (`aria-live="polite"`), toasts (`role="status"`).
- Touch targets ≥ 44×44 on coarse pointers.
- Zoom to 200% supported; no `user-scalable=no`.
- `prefers-reduced-motion` respected globally.

---

## 7. Copy rules

- Buttons: verb + object ("Add task", "Clear completed", "Export JSON").
- Empty states: state + next step. No jokes, no "Oops!".
- Errors: what failed, why if known, what to do. Never show a raw provider error or a key.
- Dates: "Today", "Tomorrow", "Mon, 3 Mar". Never raw ISO in the UI.
- Estimates: `15m`, `1h`, `1h 30m`. Never `0.5h`.
- No exclamation marks. No "successfully". No emoji.

---

## 8. Definition of done (per screen)

- [ ] Uses only design tokens — zero raw `zinc-*`, zero hex in TSX.
- [ ] Keyboard reachable, visible focus, correct roles/labels.
- [ ] Hover, focus, selected, disabled, empty, and error states designed.
- [ ] Works at 320px, 768px, 1280px with no horizontal scroll.
- [ ] Reduced motion verified.
- [ ] No new dependency without a one-line justification.
