# Kanban Board — Requirements Document

## Overview

A local-first Kanban board built with React and Vite. The app allows users to manage tasks visually across customizable columns, with full drag-and-drop support, card details, and persistent local storage. No backend or authentication required.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React + Vite |
| State Management | Zustand |
| Drag and Drop | dnd-kit |
| Styling | Tailwind CSS |
| Date Handling | date-fns |
| Persistence | localStorage |

---

## Features

### 1. Boards

- Users can create multiple boards
- A home screen lists all boards with name and last modified date
- Users can rename or delete a board
- Boards are persisted in localStorage
- Default board is created on first launch

### 2. Columns

- Each board contains an ordered list of columns
- Users can add, rename, and delete columns
- Column order can be rearranged via drag and drop
- Each column displays a card count badge
- Optional WIP (work in progress) limit can be set per column
  - Column header turns amber when the limit is reached
  - Column header turns red when the limit is exceeded

### 3. Cards

- Cards belong to a column and have a defined order within it
- Users can add, edit, and delete cards
- Cards can be dragged between columns and reordered within a column
- Each card displays: title, priority label, and due date (if set)
- Overdue cards are visually highlighted in red

### 4. Card Detail Modal

Clicking a card opens a modal with the following fields:

| Field | Type | Required |
|---|---|---|
| Title | Text input | Yes |
| Description | Textarea (markdown supported) | No |
| Priority | Select: None / Low / Medium / High | No |
| Due Date | Date picker | No |

- Changes are saved on modal close or explicit save action
- Card can be deleted from within the modal

### 5. Priority Labels

| Priority | Color |
|---|---|
| High | Red |
| Medium | Amber |
| Low | Blue |
| None | Grey |

### 6. Persistence

- All boards, columns, and cards are saved to localStorage on every change
- Data is loaded from localStorage on app start
- No data is lost on page refresh

### 7. UI & UX

- Responsive layout (desktop-first, usable on tablet)
- Dark and light mode toggle, persisted in localStorage
- Smooth drag-and-drop animations via dnd-kit
- Empty column state shows a prompt to add a card
- Keyboard shortcut `N` to quickly add a card to the focused column

---

## Out of Scope

The following are explicitly not included in the build:

- User authentication or accounts
- Cloud sync or backend
- Card comments or attachments
- Team collaboration or multi-user support
- Time tracking per card
- Notifications or reminders

---
 
## Acceptance Criteria

- [ ] A user can create a new board and navigate to it
- [ ] A user can add, rename, and delete columns
- [ ] A user can add cards to a column
- [ ] A user can drag a card to a different column
- [ ] A user can drag a card to a different position within the same column
- [ ] A user can open a card and edit all detail fields
- [ ] Priority label is visible on the card in the column view
- [ ] Overdue cards are visually distinct
- [ ] WIP limit turns the column header amber/red when reached/exceeded
- [ ] All data persists after a full page refresh
- [ ] Dark mode can be toggled and the preference is remembered
- [ ] The app is usable without errors on Chrome, Firefox, and Safari