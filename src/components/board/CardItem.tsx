import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { isBefore, startOfDay, parseISO, format } from 'date-fns'
import type { Card, Priority } from '../../types'

interface PriorityMeta { label: string; cls: string }

const PRIORITY: Record<Exclude<Priority, 'none'>, PriorityMeta> = {
  low:    { label: 'Low',    cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
  medium: { label: 'Medium', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
  high:   { label: 'High',   cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
}

interface CardItemProps {
  card: Card
  onClick: () => void
}

export function CardItem({ card, onClick }: CardItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card' },
  })

  const isOverdue =
    card.dueDate !== null && isBefore(parseISO(card.dueDate), startOfDay(new Date()))
  const priority = card.priority !== 'none' ? PRIORITY[card.priority] : null

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={[
        'relative bg-white dark:bg-gray-700 rounded-lg px-3 py-2.5 shadow-sm cursor-pointer select-none',
        'border border-transparent transition-all',
        isOverdue ? 'border-l-[3px] border-l-red-500' : '',
        isDragging ? 'opacity-30 shadow-none' : 'hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md',
      ].filter(Boolean).join(' ')}
    >
      {priority && (
        <span className={`inline-block text-xs font-medium px-1.5 py-0.5 rounded-full mb-1.5 ${priority.cls}`}>
          {priority.label}
        </span>
      )}
      <p className="text-sm text-gray-800 dark:text-gray-100 font-medium leading-snug break-words">
        {card.title}
      </p>
      {card.dueDate && (
        <p className={`mt-1.5 text-xs font-medium ${isOverdue ? 'text-red-500 dark:text-red-400' : 'text-gray-400 dark:text-gray-500'}`}>
          {isOverdue ? 'Overdue · ' : 'Due '}
          {format(parseISO(card.dueDate), 'MMM d')}
        </p>
      )}
    </div>
  )
}
