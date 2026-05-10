# Kanban Board

A local-first Kanban board built with React and Vite. Manage tasks visually across customizable columns with full drag-and-drop support, card details, and persistent local storage. No backend or authentication required.

## Features

- **Multiple boards** — create, rename, and delete boards from a home screen
- **Columns** — add, rename, delete, and drag to reorder; set optional WIP limits (column header turns amber/red when limit is reached or exceeded)
- **Cards** — drag between columns and within columns; each card shows priority label, due date, and overdue highlight
- **Card detail modal** — edit title, description (with live markdown preview), priority, and due date
- **Dark mode** — toggle between light and dark, preference persisted across sessions
- **Keyboard shortcut** — press `N` to add a card to the last-hovered column
- **Fully offline** — all data stored in `localStorage`, nothing leaves your browser

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 19 + Vite 6 |
| State | Zustand 5 (with `persist` middleware) |
| Drag & Drop | dnd-kit |
| Styling | Tailwind CSS v3 |
| Markdown | react-markdown + remark-gfm |
| Dates | date-fns |
| Persistence | localStorage |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Usage

### Boards
- The home screen lists all boards sorted by last modified date
- Click **New Board** to create one, hover a board card to rename or delete it
- Deleting the last remaining board is blocked

### Columns
- Inside a board, click **Add column** to create a column
- Hover the column header for rename, delete, and WIP limit controls
- Drag the ⠿ grip icon to reorder columns

### Cards
- Click **Add a card** (or press **N**) to create a card
- Drag cards to reorder within a column or move between columns
- Click a card to open the detail modal

### Card Detail Modal
- Edit title, description, priority, and due date
- Toggle the **Edit / Preview** tabs on the description to render markdown
- Click **Delete card** to remove it permanently
- Changes are saved when you close the modal

## Project Structure

```
src/
├── components/
│   ├── board/          # Board view, columns, cards, modal
│   └── boards/         # Home screen (board list & board card)
├── hooks/
│   ├── useBoardDnd.ts  # Drag-and-drop event logic
│   └── useDarkMode.ts  # Dark mode toggle & persistence
├── store/
│   └── boardStore.ts   # Zustand store with localStorage persistence
└── types/
    └── index.ts        # Shared TypeScript types
```

## Scripts

```bash
npm run dev      # Start dev server
npm run build    # Type-check + production build
npm run preview  # Preview production build locally
```
