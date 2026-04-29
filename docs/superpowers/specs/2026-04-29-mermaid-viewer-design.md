# Mermaid Viewer — Design

**Date:** 2026-04-29
**Status:** Approved

## Goal

A simple, single-page web app that lets a user write Mermaid syntax on the left and see the rendered diagram on the right. The user can export the rendered diagram as SVG or PNG.

## Stack

- **SvelteKit 2** (Svelte 5 with runes)
- **Vite**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **shadcn-svelte** components: `Button`, `Textarea`, `DropdownMenu`, `Resizable`, `Sonner` (toast for export feedback / errors)
- **`beautiful-mermaid`** (https://github.com/lukilabs/beautiful-mermaid) for rendering
- **`mode-watcher`** for dark/light theme handling

The home page (`/`) disables SSR because Mermaid renders into the DOM.

## UX decisions (resolved during brainstorming)

| Decision | Choice |
|----------|--------|
| Render trigger | Live preview, debounced ~300ms |
| Persistence | Auto-save input to `localStorage`, plus a "Reset to sample" button |
| Theme | System default + manual light/dark toggle (Mermaid theme follows app theme) |

## Layout

```
┌─────────────────────────────────────────────────────┐
│ Mermaid Viewer        [Reset]  [Export ▾]  [☾]      │  header ~48px
├──────────────────────┬──────────────────────────────┤
│                      │                              │
│  Textarea editor     │   Rendered diagram           │
│  (monospace, fills   │   (centered, scrollable      │
│   the pane)          │    if larger than pane)      │
│                      │                              │
└──────────────────────┴──────────────────────────────┘
```

- Two vertical panels, resizable via shadcn-svelte `Resizable`, default 50/50.
- Stacks vertically below the `md` breakpoint.
- Header right side: **Reset**, **Export ▾** (SVG / PNG), **Theme toggle**.

## Components

| Unit | Purpose | Depends on |
|------|---------|-----------|
| `src/routes/+page.svelte` | Wires header + 2 panes, owns the `code` state | child components |
| `src/lib/components/Header.svelte` | App title + actions | shadcn `Button`, `DropdownMenu` |
| `src/lib/components/Editor.svelte` | Textarea bound to code | shadcn `Textarea` |
| `src/lib/components/Preview.svelte` | Debounced render via beautiful-mermaid; exposes the rendered SVG | `beautiful-mermaid`, theme |
| `src/lib/state/code.svelte.ts` | Code state rune + `localStorage` sync + sample default | — |
| `src/lib/state/render.svelte.ts` | Holds a reference to the latest successfully rendered `<svg>` so exports can grab it | — |
| `src/lib/export.ts` | `exportSvg(svg)` and `exportPng(svg, theme)` | — |

Each component has a single, clear job. State lives in dedicated modules so components stay thin.

## Data flow

1. `code.svelte.ts` initializes a `$state` rune from `localStorage` on first read; falls back to a sample flowchart string. A `$effect` writes back to `localStorage` on change.
2. `Editor` two-way binds (`bind:value`) the textarea to that state.
3. `Preview` runs an `$effect` on `code` and the current theme. It debounces ~300ms before calling beautiful-mermaid into a container `div`.
4. After each successful render, `Preview` writes the rendered `<svg>` node into `render.svelte.ts`.
5. The Export dropdown reads from `render.svelte.ts` to produce SVG/PNG. Buttons are disabled while `render.svg` is null (no successful render yet).
6. `mode-watcher` exposes the current mode; `Preview` re-renders with the matching Mermaid theme (`default` for light, `dark` for dark).

## Error handling

- **Parse errors:** the Mermaid render call throws → `Preview` catches and shows an error card in the right pane (red border, monospace error text). `render.svg` is cleared so export stays disabled until a good render happens.
- **Empty input:** muted placeholder in the right pane ("Start typing on the left to see your diagram.").
- **Export with nothing to export:** dropdown items disabled.

## Export

- **SVG:** clone the SVG node, run through `XMLSerializer`, wrap in a `Blob` of type `image/svg+xml`, trigger download as `diagram.svg`.
- **PNG:** serialize the SVG, load it into an `Image`, draw onto a `<canvas>` at `2× devicePixelRatio` for crisp output. Fill the canvas background with the current theme background colour first so dark-mode PNGs aren't transparent-on-dark. `canvas.toBlob` → download as `diagram.png`.

A toast confirms each successful export; failures show a destructive toast.

## Default sample

A small flowchart so a fresh user immediately sees something rendered:

```
flowchart TD
    A[Start] --> B{Is it working?}
    B -- Yes --> C[Ship it]
    B -- No --> D[Debug]
    D --> B
```

## Out of scope (YAGNI)

- Syntax highlighting in the editor (plain textarea is fine)
- Multi-file or tabbed editing
- Sharing via URL hash
- Zoom / pan / fit-to-screen controls in the preview
- Server-side rendering of the home page
- Authentication, accounts, or storage beyond `localStorage`

## Project structure (target)

```
mermaid-viewer/
├── docs/superpowers/specs/2026-04-29-mermaid-viewer-design.md
├── src/
│   ├── app.css                  # Tailwind directives, shadcn theme tokens
│   ├── app.html
│   ├── lib/
│   │   ├── components/
│   │   │   ├── Editor.svelte
│   │   │   ├── Header.svelte
│   │   │   └── Preview.svelte
│   │   ├── components/ui/       # shadcn-svelte generated components
│   │   ├── state/
│   │   │   ├── code.svelte.ts
│   │   │   └── render.svelte.ts
│   │   └── export.ts
│   └── routes/
│       ├── +layout.svelte       # Tailwind import, ModeWatcher, Toaster
│       └── +page.svelte         # Header + Resizable(Editor, Preview)
├── svelte.config.js
├── vite.config.ts
├── tailwind.config / app.css    # Tailwind v4 is config-in-CSS
├── components.json              # shadcn-svelte registry config
├── package.json
└── tsconfig.json
```
