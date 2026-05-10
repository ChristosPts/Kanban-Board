# CLAUDE.md — Kanban Board

Read this file at the start of every session. Also read `REQUIREMENTS.md` for full feature and business logic detail.

## Project Overview

A local-first Kanban board built with React + Vite. No backend, no auth. All data is persisted in localStorage.  

---

## Tech Stack

- **React + Vite** — framework and build tool
- **Zustand** — global state management
- **dnd-kit** — drag and drop
- **Tailwind CSS** — styling
- **date-fns** — date formatting and comparison
- **localStorage** — persistence layer

---
 

## Key Conventions

### State Management
- All application state lives in the Zustand store (`useBoardStore`)
- Components read from the store and dispatch actions — no local state for shared data
- localStorage is synced via a Zustand middleware (persist middleware from `zustand/middleware`)

### IDs
- Use `crypto.randomUUID()` for all entity IDs

### Ordering
- Cards and columns use an explicit `order: number` field
- On drag end, recalculate and update `order` for affected items only

### Types
- All entities are typed — no use of `any`
- Types live in `src/types/index.ts` and are imported wherever needed

### Styling
- Tailwind utility classes only — no custom CSS files unless strictly necessary
- Dark mode uses Tailwind's `dark:` variant, toggled via a class on `<html>`
- Dark mode preference is stored in localStorage separately from board data

### Components
- Functional components only
- Props are typed with explicit interfaces, not inlined
- Keep components focused — extract sub-components when a component exceeds ~100 lines

---
 
## Drag and Drop

- Use `@dnd-kit/core` and `@dnd-kit/sortable`
- Cards are draggable across columns and within columns
- Columns are draggable within a board
- On drag end, update `order` fields in the Zustand store, which triggers localStorage sync

---

## Milestones

### Milestone 1 — Project Setup ✅ (2026-05-09)
- Scaffolded Vite + React + TypeScript project manually
- Installed all dependencies: zustand, @dnd-kit/core+sortable+utilities, react-markdown, remark-gfm, date-fns, tailwindcss
- Configured Tailwind CSS v3 with `darkMode: 'class'`
- Created tsconfig.json, postcss.config.js, vite.config.ts, index.html, .gitignore
- Description field will use rendered markdown (react-markdown + remark-gfm)
- Deleting the last board is blocked (not allowed)

### Milestone 2 — Types & Zustand Store ✅ (2026-05-09)
### Milestone 3 — Board Home Screen ✅ (2026-05-09)
### Milestone 4 — Columns UI ✅ (2026-05-09)
### Milestone 5 — Cards & Drag and Drop ✅ (2026-05-09)
### Milestone 6 — Card Detail Modal ✅ (2026-05-09)
### Milestone 7 — Dark Mode & Polish ✅ (2026-05-09)
- Keyboard shortcut `N` — triggers add-card form on last-hovered (or first) column via `forwardRef` + `useImperativeHandle`
- Empty column state replaced with dashed-border CTA button ("+ Add a card")
- "Press N to add a card" hint shown in board header
- Column focus tracked via `onMouseEnter` → `useRef` (no re-renders)
- `@tailwindcss/typography` installed for clean markdown prose rendering

### All Acceptance Criteria Met ✅

---

## Do Not

- Do not add a backend or any API calls
- Do not add user authentication
- Do not use `any` types
- Do not use inline styles — use Tailwind classes
- Do not create separate CSS files unless Tailwind cannot handle the case
- Do not store derived data in the store — compute it where needed
- Do not add features outside the requirements document without flagging them first