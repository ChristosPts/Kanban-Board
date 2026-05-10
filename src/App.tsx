import { useBoardStore } from './store/boardStore'
import { useDarkMode } from './hooks/useDarkMode'
import { BoardList } from './components/boards/BoardList'
import { BoardView } from './components/board/BoardView'

function App() {
  const activeBoardId = useBoardStore(s => s.activeBoardId)
  const setActiveBoardId = useBoardStore(s => s.setActiveBoardId)
  const { isDark, toggle } = useDarkMode()

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {activeBoardId === null ? (
        <BoardList isDark={isDark} onToggleDark={toggle} />
      ) : (
        <BoardView
          boardId={activeBoardId}
          isDark={isDark}
          onToggleDark={toggle}
          onBack={() => setActiveBoardId(null)}
        />
      )}
    </div>
  )
}

export default App
