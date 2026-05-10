export type Priority = 'none' | 'low' | 'medium' | 'high'

export interface Board {
  id: string
  title: string
  createdAt: string
  updatedAt: string
}

export interface Column {
  id: string
  boardId: string
  title: string
  order: number
  wipLimit: number | null
}

export interface Card {
  id: string
  columnId: string
  title: string
  description: string
  priority: Priority
  dueDate: string | null
  order: number
  createdAt: string
}
