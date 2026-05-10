import { useState, useEffect, useRef, useMemo, forwardRef, useImperativeHandle } from 'react'
import { useSortable, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useBoardStore } from '../../store/boardStore'
import { ColumnHeader } from './ColumnHeader'
import { CardItem } from './CardItem'
import type { Column as ColumnType } from '../../types'

export interface ColumnHandle {
  startAdding: () => void
}

interface ColumnProps {
  column: ColumnType
  onCardClick: (cardId: string) => void
  onFocus?: () => void
}

export const Column = forwardRef<ColumnHandle, ColumnProps>(
  ({ column, onCardClick, onFocus }, ref) => {
    const allCards = useBoardStore(s => s.cards)
    const cards = useMemo(
      () => allCards.filter(c => c.columnId === column.id).sort((a, b) => a.order - b.order),
      [allCards, column.id]
    )
    const createCard = useBoardStore(s => s.createCard)

    const [isAdding, setIsAdding] = useState(false)
    const [newTitle, setNewTitle] = useState('')
    const textareaRef = useRef<HTMLTextAreaElement>(null)

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
      id: column.id,
      data: { type: 'column' },
    })

    useImperativeHandle(ref, () => ({ startAdding: () => setIsAdding(true) }))

    useEffect(() => {
      if (isAdding) textareaRef.current?.focus()
    }, [isAdding])

    const handleAdd = () => {
      const t = newTitle.trim()
      if (!t) return
      createCard(column.id, t)
      setNewTitle('')
      setIsAdding(false)
    }

    const cancelAdd = () => { setIsAdding(false); setNewTitle('') }

    return (
      <div
        ref={setNodeRef}
        style={{ transform: CSS.Transform.toString(transform), transition }}
        onMouseEnter={onFocus}
        className={`flex flex-col w-72 shrink-0 rounded-xl bg-gray-100 dark:bg-gray-800/60 max-h-full transition-opacity ${isDragging ? 'opacity-40' : ''}`}
      >
        <ColumnHeader
          column={column}
          cardCount={cards.length}
          dragHandleListeners={listeners}
          dragHandleAttributes={attributes}
        />

        <SortableContext items={cards.map(c => c.id)} strategy={verticalListSortingStrategy}>
          <div className="flex-1 overflow-y-auto px-2 py-1.5 space-y-2 min-h-[60px]">
            {cards.map(card => (
              <CardItem key={card.id} card={card} onClick={() => onCardClick(card.id)} />
            ))}
            {cards.length === 0 && !isAdding && (
              <button
                onClick={() => setIsAdding(true)}
                className="w-full mt-1 py-6 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-xs text-gray-400 dark:text-gray-600 hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-500 dark:hover:text-blue-500 transition-colors"
              >
                + Add a card
              </button>
            )}
          </div>
        </SortableContext>

        <div className="shrink-0 p-2">
          {isAdding ? (
            <div className="space-y-2">
              <textarea
                ref={textareaRef}
                rows={2}
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAdd() }
                  if (e.key === 'Escape') cancelAdd()
                }}
                placeholder="Card title..."
                className="w-full text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex gap-2">
                <button onClick={handleAdd} className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">Add card</button>
                <button onClick={cancelAdd} className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">Cancel</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsAdding(true)}
              className="w-full flex items-center gap-2 px-3 py-2 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add a card
            </button>
          )}
        </div>
      </div>
    )
  }
)

Column.displayName = 'Column'
