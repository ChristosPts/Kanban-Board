import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface DescriptionFieldProps {
  value: string
  onChange: (v: string) => void
}

export function DescriptionField({ value, onChange }: DescriptionFieldProps) {
  const [tab, setTab] = useState<'edit' | 'preview'>('edit')

  const tabBtn = (active: boolean) =>
    `px-3 py-1 text-xs rounded-md font-medium transition-colors ${
      active
        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
    }`

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
          Description
        </label>
        <div className="flex gap-0.5 bg-gray-100 dark:bg-gray-900/50 p-0.5 rounded-lg">
          <button onClick={() => setTab('edit')} className={tabBtn(tab === 'edit')}>Edit</button>
          <button onClick={() => setTab('preview')} className={tabBtn(tab === 'preview')}>Preview</button>
        </div>
      </div>

      {tab === 'edit' ? (
        <textarea
          value={value}
          onChange={e => onChange(e.target.value)}
          rows={7}
          placeholder="Add a description (markdown supported)..."
          className="w-full text-sm px-3 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900/30 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono"
        />
      ) : (
        <div className="min-h-[7rem] px-3 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/20 overflow-auto">
          {value ? (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm italic text-gray-400 dark:text-gray-600">No description yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
