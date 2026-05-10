import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Board, Column, Card, Priority } from '../types'

interface BoardStore {
  boards: Board[]
  columns: Column[]
  cards: Card[]
  activeBoardId: string | null

  setActiveBoardId: (id: string | null) => void

  createBoard: (title: string) => void
  renameBoard: (id: string, title: string) => void
  deleteBoard: (id: string) => void

  createColumn: (boardId: string, title: string) => void
  renameColumn: (id: string, title: string) => void
  deleteColumn: (id: string) => void
  setColumnWipLimit: (id: string, limit: number | null) => void
  reorderColumns: (boardId: string, orderedIds: string[]) => void

  createCard: (columnId: string, title: string) => void
  updateCard: (id: string, updates: Partial<Pick<Card, 'title' | 'description' | 'priority' | 'dueDate'>>) => void
  deleteCard: (id: string) => void
  reorderCardsInColumn: (columnId: string, orderedIds: string[]) => void
  moveCardToColumn: (
    cardId: string,
    fromColumnId: string,
    toColumnId: string,
    sourceOrderedIds: string[],
    targetOrderedIds: string[]
  ) => void
}

function now() {
  return new Date().toISOString()
}

function touchBoard(boards: Board[], boardId: string): Board[] {
  return boards.map(b => (b.id === boardId ? { ...b, updatedAt: now() } : b))
}

const defaultBoardId = crypto.randomUUID()

const initialBoards: Board[] = [
  { id: defaultBoardId, title: 'My Board', createdAt: now(), updatedAt: now() },
]

const initialColumns: Column[] = [
  { id: crypto.randomUUID(), boardId: defaultBoardId, title: 'To Do', order: 0, wipLimit: null },
  { id: crypto.randomUUID(), boardId: defaultBoardId, title: 'In Progress', order: 1, wipLimit: null },
  { id: crypto.randomUUID(), boardId: defaultBoardId, title: 'Done', order: 2, wipLimit: null },
]

export const useBoardStore = create<BoardStore>()(
  persist(
    (set, get) => ({
      boards: initialBoards,
      columns: initialColumns,
      cards: [],
      activeBoardId: null,

      setActiveBoardId: (id) => set({ activeBoardId: id }),

      // ── Boards ──────────────────────────────────────────────────────────

      createBoard: (title) => {
        const board: Board = { id: crypto.randomUUID(), title, createdAt: now(), updatedAt: now() }
        set(s => ({ boards: [...s.boards, board] }))
      },

      renameBoard: (id, title) =>
        set(s => ({
          boards: s.boards.map(b => (b.id === id ? { ...b, title, updatedAt: now() } : b)),
        })),

      deleteBoard: (id) =>
        set(s => {
          if (s.boards.length <= 1) return s
          const removedColIds = s.columns.filter(c => c.boardId === id).map(c => c.id)
          const newBoards = s.boards.filter(b => b.id !== id)
          return {
            boards: newBoards,
            columns: s.columns.filter(c => c.boardId !== id),
            cards: s.cards.filter(c => !removedColIds.includes(c.columnId)),
            activeBoardId: s.activeBoardId === id ? (newBoards[0]?.id ?? null) : s.activeBoardId,
          }
        }),

      // ── Columns ─────────────────────────────────────────────────────────

      createColumn: (boardId, title) => {
        const existing = get().columns.filter(c => c.boardId === boardId)
        const maxOrder = existing.length > 0 ? Math.max(...existing.map(c => c.order)) : -1
        const column: Column = {
          id: crypto.randomUUID(),
          boardId,
          title,
          order: maxOrder + 1,
          wipLimit: null,
        }
        set(s => ({ columns: [...s.columns, column], boards: touchBoard(s.boards, boardId) }))
      },

      renameColumn: (id, title) =>
        set(s => {
          const col = s.columns.find(c => c.id === id)
          if (!col) return s
          return {
            columns: s.columns.map(c => (c.id === id ? { ...c, title } : c)),
            boards: touchBoard(s.boards, col.boardId),
          }
        }),

      deleteColumn: (id) =>
        set(s => {
          const col = s.columns.find(c => c.id === id)
          if (!col) return s
          return {
            columns: s.columns.filter(c => c.id !== id),
            cards: s.cards.filter(c => c.columnId !== id),
            boards: touchBoard(s.boards, col.boardId),
          }
        }),

      setColumnWipLimit: (id, limit) =>
        set(s => ({ columns: s.columns.map(c => (c.id === id ? { ...c, wipLimit: limit } : c)) })),

      reorderColumns: (boardId, orderedIds) =>
        set(s => ({
          columns: s.columns.map(c => {
            const idx = orderedIds.indexOf(c.id)
            return idx !== -1 ? { ...c, order: idx } : c
          }),
          boards: touchBoard(s.boards, boardId),
        })),

      // ── Cards ────────────────────────────────────────────────────────────

      createCard: (columnId, title) => {
        const col = get().columns.find(c => c.id === columnId)
        if (!col) return
        const existing = get().cards.filter(c => c.columnId === columnId)
        const maxOrder = existing.length > 0 ? Math.max(...existing.map(c => c.order)) : -1
        const card: Card = {
          id: crypto.randomUUID(),
          columnId,
          title,
          description: '',
          priority: 'none',
          dueDate: null,
          order: maxOrder + 1,
          createdAt: now(),
        }
        set(s => ({ cards: [...s.cards, card], boards: touchBoard(s.boards, col.boardId) }))
      },

      updateCard: (id, updates) =>
        set(s => {
          const card = s.cards.find(c => c.id === id)
          if (!card) return s
          const col = s.columns.find(c => c.id === card.columnId)
          return {
            cards: s.cards.map(c => (c.id === id ? { ...c, ...updates } : c)),
            boards: col ? touchBoard(s.boards, col.boardId) : s.boards,
          }
        }),

      deleteCard: (id) =>
        set(s => {
          const card = s.cards.find(c => c.id === id)
          if (!card) return s
          const col = s.columns.find(c => c.id === card.columnId)
          return {
            cards: s.cards.filter(c => c.id !== id),
            boards: col ? touchBoard(s.boards, col.boardId) : s.boards,
          }
        }),

      reorderCardsInColumn: (columnId, orderedIds) =>
        set(s => {
          const col = s.columns.find(c => c.id === columnId)
          return {
            cards: s.cards.map(c => {
              const idx = orderedIds.indexOf(c.id)
              return idx !== -1 ? { ...c, order: idx } : c
            }),
            boards: col ? touchBoard(s.boards, col.boardId) : s.boards,
          }
        }),

      moveCardToColumn: (cardId, _fromColumnId, toColumnId, sourceOrderedIds, targetOrderedIds) =>
        set(s => {
          const col = s.columns.find(c => c.id === toColumnId)
          const newCards = s.cards.map(c => {
            if (c.id === cardId) {
              return { ...c, columnId: toColumnId, order: targetOrderedIds.indexOf(cardId) }
            }
            const srcIdx = sourceOrderedIds.indexOf(c.id)
            if (srcIdx !== -1) return { ...c, order: srcIdx }
            const tgtIdx = targetOrderedIds.indexOf(c.id)
            if (tgtIdx !== -1) return { ...c, order: tgtIdx }
            return c
          })
          return {
            cards: newCards,
            boards: col ? touchBoard(s.boards, col.boardId) : s.boards,
          }
        }),
    }),
    { name: 'kanban-store' }
  )
)
