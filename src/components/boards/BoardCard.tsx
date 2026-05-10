import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { useBoardStore } from '../../store/boardStore'
import type { Board } from '../../types'

interface BoardCardProps {
  board: Board
}

export function BoardCard({ board }: BoardCardProps) {
  const setActiveBoardId = useBoardStore(s => s.setActiveBoardId)
  const renameBoard = useBoardStore(s => s.renameBoard)
  const deleteBoard = useBoardStore(s => s.deleteBoard)
  const boardCount = useBoardStore(s => s.boards.length)

  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(board.title)

  const commitRename = () => {
    const trimmed = editTitle.trim()
    if (trimmed && trimmed !== board.title) renameBoard(board.id, trimmed)
    else setEditTitle(board.title)
    setIsEditing(false)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (window.confirm(`Delete "${board.title}"? This cannot be undone.`)) {
      deleteBoard(board.id)
    }
  }

  const isLast = boardCount <= 1

  return (
    <div className="group relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
      {isEditing ? (
        <input
          autoFocus
          value={editTitle}
          onChange={e => setEditTitle(e.target.value)}
          onBlur={commitRename}
          onKeyDown={e => {
            if (e.key === 'Enter') commitRename()
            if (e.key === 'Escape') { setEditTitle(board.title); setIsEditing(false) }
          }}
          className="w-full text-lg font-semibold bg-transparent border-b-2 border-blue-500 focus:outline-none text-gray-900 dark:text-white mb-2"
          onClick={e => e.stopPropagation()}
        />
      ) : (
        <button
          onClick={() => setActiveBoardId(board.id)}
          className="block w-full text-left text-lg font-semibold text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors mb-1 truncate"
        >
          {board.title}
        </button>
      )}

      <p className="text-xs text-gray-400 dark:text-gray-500">
        Updated {formatDistanceToNow(new Date(board.updatedAt), { addSuffix: true })}
      </p>

      <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={e => { e.stopPropagation(); setEditTitle(board.title); setIsEditing(true) }}
          className="p-1.5 rounded-md text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Rename board"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
        <button
          onClick={handleDelete}
          disabled={isLast}
          className={`p-1.5 rounded-md transition-colors ${
            isLast
              ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
              : 'text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-900/20'
          }`}
          aria-label="Delete board"
          title={isLast ? 'Cannot delete the last board' : 'Delete board'}
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  )
}
