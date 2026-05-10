import { useState, useMemo } from 'react'
import {
  useSensor,
  useSensors,
  PointerSensor,
  KeyboardSensor,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable'
import { useBoardStore } from '../store/boardStore'

export function useBoardDnd(boardId: string) {
  const cards = useBoardStore(s => s.cards)
  const allColumns = useBoardStore(s => s.columns)
  const columns = useMemo(
    () => allColumns.filter(c => c.boardId === boardId).sort((a, b) => a.order - b.order),
    [allColumns, boardId]
  )
  const reorderColumns = useBoardStore(s => s.reorderColumns)
  const reorderCardsInColumn = useBoardStore(s => s.reorderCardsInColumn)
  const moveCardToColumn = useBoardStore(s => s.moveCardToColumn)

  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeType, setActiveType] = useState<'card' | 'column' | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const onDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string)
    setActiveType(active.data.current?.type ?? null)
  }

  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) return
    const activeId = active.id as string
    const overId = over.id as string
    if (activeId === overId) return
    if (active.data.current?.type !== 'card') return

    const activeCard = cards.find(c => c.id === activeId)
    if (!activeCard) return

    const overType = over.data.current?.type
    const targetColId =
      overType === 'column' ? overId : (cards.find(c => c.id === overId)?.columnId ?? null)

    if (!targetColId || activeCard.columnId === targetColId) return

    const sourceIds = cards
      .filter(c => c.columnId === activeCard.columnId && c.id !== activeId)
      .sort((a, b) => a.order - b.order)
      .map(c => c.id)

    const targetCards = cards
      .filter(c => c.columnId === targetColId)
      .sort((a, b) => a.order - b.order)

    let insertIdx = targetCards.length
    if (overType === 'card') {
      const idx = targetCards.findIndex(c => c.id === overId)
      if (idx !== -1) insertIdx = idx
    }

    const targetIds = targetCards.map(c => c.id)
    targetIds.splice(insertIdx, 0, activeId)

    moveCardToColumn(activeId, activeCard.columnId, targetColId, sourceIds, targetIds)
  }

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null)
    setActiveType(null)
    if (!over) return

    const activeId = active.id as string
    const overId = over.id as string
    if (activeId === overId) return

    const activeType = active.data.current?.type
    const overType = over.data.current?.type

    if (activeType === 'column' && overType === 'column') {
      const oldIdx = columns.findIndex(c => c.id === activeId)
      const newIdx = columns.findIndex(c => c.id === overId)
      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        reorderColumns(boardId, arrayMove(columns.map(c => c.id), oldIdx, newIdx))
      }
      return
    }

    if (activeType === 'card' && overType === 'card') {
      const card = cards.find(c => c.id === activeId)
      const overCard = cards.find(c => c.id === overId)
      if (!card || !overCard || card.columnId !== overCard.columnId) return

      const colCards = cards
        .filter(c => c.columnId === card.columnId)
        .sort((a, b) => a.order - b.order)

      const oldIdx = colCards.findIndex(c => c.id === activeId)
      const newIdx = colCards.findIndex(c => c.id === overId)

      if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
        reorderCardsInColumn(card.columnId, arrayMove(colCards.map(c => c.id), oldIdx, newIdx))
      }
    }
  }

  return { sensors, activeId, activeType, onDragStart, onDragOver, onDragEnd }
}
