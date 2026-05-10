import { useState, useEffect, useRef, useMemo } from 'react'
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core'
import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'
import { useBoardStore } from '../../store/boardStore'
import { useBoardDnd } from '../../hooks/useBoardDnd'
import { Column } from './Column'
import type { ColumnHandle } from './Column'
import { CardModal } from './CardModal'

interface BoardViewProps {
  boardId: string
  isDark: boolean
  onToggleDark: () => void
  onBack: () => void
}

export function BoardView({ boardId, isDark, onToggleDark, onBack }: BoardViewProps) {
  const board = useBoardStore(s => s.boards.find(b => b.id === boardId))
  const allColumns = useBoardStore(s => s.columns)
  const columns = useMemo(
    () => allColumns.filter(c => c.boardId === boardId).sort((a, b) => a.order - b.order),
    [allColumns, boardId]
  )
  const cards = useBoardStore(s => s.cards)
  const createColumn = useBoardStore(s => s.createColumn)

  const { sensors, activeId, activeType, onDragStart, onDragOver, onDragEnd } = useBoardDnd(boardId)

  const [isAddingCol, setIsAddingCol] = useState(false)
  const [newColTitle, setNewColTitle] = useState('')
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)

  const focusedColId = useRef<string | null>(null)
  const colRefs = useRef<Map<string, ColumnHandle>>(new Map())

  // N shortcut — add card to the last-hovered (or first) column
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) return
      if (e.key !== 'n' && e.key !== 'N') return
      e.preventDefault()
      const targetId = focusedColId.current ?? columns[0]?.id
      if (targetId) colRefs.current.get(targetId)?.startAdding()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [columns])

  if (!board) return null

  const handleAddColumn = () => {
    const t = newColTitle.trim()
    if (!t) return
    createColumn(boardId, t)
    setNewColTitle('')
    setIsAddingCol(false)
  }

  const activeCard = activeId && activeType === 'card' ? cards.find(c => c.id === activeId) : null
  const activeColumn = activeId && activeType === 'column' ? columns.find(c => c.id === activeId) : null

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd}>
      <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
        <header className="flex items-center gap-3 px-6 py-3.5 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shrink-0">
          <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors shrink-0">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Boards
          </button>
          <span className="text-gray-300 dark:text-gray-600">/</span>
          <h1 className="flex-1 text-base font-semibold text-gray-900 dark:text-white truncate">{board.title}</h1>
          <span className="hidden sm:inline text-xs text-gray-400 dark:text-gray-600 mr-2">Press N to add a card</span>
          <button onClick={onToggleDark} className="p-2 rounded-lg text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-800 transition-colors" aria-label="Toggle dark mode">
            {isDark ? (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 7a5 5 0 100 10A5 5 0 0012 7z" /></svg>
            ) : (
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
            )}
          </button>
        </header>

        <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
          <div className="flex gap-4 h-full items-start">
            <SortableContext items={columns.map(c => c.id)} strategy={horizontalListSortingStrategy}>
              {columns.map(col => (
                <Column
                  key={col.id}
                  ref={el => { if (el) colRefs.current.set(col.id, el); else colRefs.current.delete(col.id) }}
                  column={col}
                  onCardClick={setSelectedCardId}
                  onFocus={() => { focusedColId.current = col.id }}
                />
              ))}
            </SortableContext>

            <div className="w-72 shrink-0">
              {isAddingCol ? (
                <div className="bg-gray-100 dark:bg-gray-800/60 rounded-xl p-3 space-y-2">
                  <input autoFocus value={newColTitle} onChange={e => setNewColTitle(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') handleAddColumn(); if (e.key === 'Escape') { setIsAddingCol(false); setNewColTitle('') } }}
                    placeholder="Column name"
                    className="w-full text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <button onClick={handleAddColumn} className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Add column</button>
                    <button onClick={() => { setIsAddingCol(false); setNewColTitle('') }} className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setIsAddingCol(true)}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl hover:border-gray-400 dark:hover:border-gray-500 hover:text-gray-700 dark:hover:text-gray-200 transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                  Add column
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="bg-white dark:bg-gray-700 rounded-lg px-3 py-2.5 shadow-xl w-72 rotate-1 cursor-grabbing">
            <p className="text-sm text-gray-800 dark:text-gray-100 font-medium leading-snug">{activeCard.title}</p>
          </div>
        )}
        {activeColumn && (
          <div className="bg-gray-100 dark:bg-gray-800/60 rounded-xl px-3 py-2.5 w-72 shadow-xl rotate-1 opacity-90">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">{activeColumn.title}</p>
          </div>
        )}
      </DragOverlay>

      {selectedCardId && (
        <CardModal cardId={selectedCardId} onClose={() => setSelectedCardId(null)} />
      )}
    </DndContext>
  )
}
