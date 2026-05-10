import { useState } from 'react'
import type { DraggableSyntheticListeners, DraggableAttributes } from '@dnd-kit/core'
import { useBoardStore } from '../../store/boardStore'
import type { Column } from '../../types'

interface ColumnHeaderProps {
  column: Column
  cardCount: number
  dragHandleListeners?: DraggableSyntheticListeners
  dragHandleAttributes?: DraggableAttributes
}

export function ColumnHeader({ column, cardCount, dragHandleListeners, dragHandleAttributes }: ColumnHeaderProps) {
  const renameColumn = useBoardStore(s => s.renameColumn)
  const deleteColumn = useBoardStore(s => s.deleteColumn)
  const setColumnWipLimit = useBoardStore(s => s.setColumnWipLimit)

  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(column.title)
  const [isSettingWip, setIsSettingWip] = useState(false)
  const [wipValue, setWipValue] = useState(column.wipLimit?.toString() ?? '')

  const wip = column.wipLimit
  const isOver = wip !== null && cardCount > wip
  const isAt = wip !== null && cardCount === wip

  const badgeCls = isOver
    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    : isAt
    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
    : 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400'

  const headerBg = isOver
    ? 'bg-red-50 dark:bg-red-900/10'
    : isAt
    ? 'bg-amber-50 dark:bg-amber-900/10'
    : 'bg-gray-100 dark:bg-gray-800/60'

  const commitRename = () => {
    const t = editTitle.trim()
    if (t) renameColumn(column.id, t)
    else setEditTitle(column.title)
    setIsEditing(false)
  }

  const commitWip = () => {
    const n = parseInt(wipValue)
    setColumnWipLimit(column.id, isNaN(n) || n <= 0 ? null : n)
    setIsSettingWip(false)
  }

  const iconBtn = 'p-1 rounded text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors'

  return (
    <div className={`flex items-center justify-between px-2 py-2 rounded-t-xl ${headerBg}`}>
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <button
          {...dragHandleListeners}
          {...dragHandleAttributes}
          className="shrink-0 p-1 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 cursor-grab active:cursor-grabbing touch-none"
          aria-label="Drag column"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="9" cy="7" r="1.5"/><circle cx="15" cy="7" r="1.5"/>
            <circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/>
            <circle cx="9" cy="17" r="1.5"/><circle cx="15" cy="17" r="1.5"/>
          </svg>
        </button>
        {isEditing ? (
          <input autoFocus value={editTitle} onChange={e => setEditTitle(e.target.value)}
            onBlur={commitRename}
            onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') { setEditTitle(column.title); setIsEditing(false) } }}
            className="flex-1 text-sm font-semibold bg-transparent border-b border-blue-500 focus:outline-none text-gray-900 dark:text-white min-w-0"
          />
        ) : (
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 truncate">{column.title}</h3>
        )}
        <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full shrink-0 ${badgeCls}`}>
          {wip !== null ? `${cardCount}/${wip}` : cardCount}
        </span>
      </div>

      <div className="flex items-center gap-0.5 ml-1 shrink-0">
        {isSettingWip ? (
          <input autoFocus type="number" min="1" value={wipValue}
            onChange={e => setWipValue(e.target.value)} onBlur={commitWip}
            onKeyDown={e => { if (e.key === 'Enter') commitWip(); if (e.key === 'Escape') setIsSettingWip(false) }}
            placeholder="Limit" className="w-14 text-xs px-1.5 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none"
          />
        ) : (
          <button onClick={() => { setWipValue(column.wipLimit?.toString() ?? ''); setIsSettingWip(true) }}
            className={`${iconBtn} text-xs font-medium px-1 hover:text-gray-700 dark:hover:text-gray-200`}
            title={wip ? `WIP limit: ${wip}` : 'Set WIP limit'}>
            WIP
          </button>
        )}
        <button onClick={() => { setEditTitle(column.title); setIsEditing(true) }}
          className={`${iconBtn} hover:text-gray-700 dark:hover:text-gray-200`} aria-label="Rename column">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button onClick={() => deleteColumn(column.id)}
          className={`${iconBtn} hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/20`} aria-label="Delete column">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}
