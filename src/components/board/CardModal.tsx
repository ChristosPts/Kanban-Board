import { useState, useCallback } from 'react'
import { useBoardStore } from '../../store/boardStore'
import { DescriptionField } from './DescriptionField'
import type { Priority } from '../../types'

interface CardModalProps {
  cardId: string
  onClose: () => void
}

const PRIORITY_OPTIONS: { value: Priority; label: string }[] = [
  { value: 'none',   label: 'None'   },
  { value: 'low',    label: 'Low'    },
  { value: 'medium', label: 'Medium' },
  { value: 'high',   label: 'High'   },
]

const labelCls = 'block text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500 mb-1.5'
const fieldCls = 'w-full text-sm px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900/30 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'

export function CardModal({ cardId, onClose }: CardModalProps) {
  const card = useBoardStore(s => s.cards.find(c => c.id === cardId))
  const updateCard = useBoardStore(s => s.updateCard)
  const deleteCard = useBoardStore(s => s.deleteCard)

  const [title, setTitle] = useState(card?.title ?? '')
  const [description, setDescription] = useState(card?.description ?? '')
  const [priority, setPriority] = useState<Priority>(card?.priority ?? 'none')
  const [dueDate, setDueDate] = useState(card?.dueDate ?? '')

  const save = useCallback(() => {
    if (!card || !title.trim()) return
    updateCard(card.id, { title: title.trim(), description, priority, dueDate: dueDate || null })
  }, [card, title, description, priority, dueDate, updateCard])

  const handleClose = () => { save(); onClose() }

  const handleDelete = () => {
    if (!card) return
    if (window.confirm('Delete this card? This cannot be undone.')) {
      deleteCard(card.id)
      onClose()
    }
  }

  if (!card) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-3 px-6 py-5 border-b border-gray-200 dark:border-gray-700">
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Card title"
            className="flex-1 text-xl font-semibold bg-transparent focus:outline-none text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600"
          />
          <button
            onClick={handleClose}
            className="shrink-0 p-1 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 dark:hover:text-gray-200 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <DescriptionField value={description} onChange={setDescription} />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as Priority)}
                className={fieldCls}
              >
                {PRIORITY_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className={fieldCls}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handleDelete}
            className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Delete card
          </button>
          <button
            onClick={handleClose}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  )
}
