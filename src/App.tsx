import { Routes, Route, Navigate } from 'react-router-dom'
import SetupPage from '@/pages/SetupPage'
import FocusPage from '@/pages/FocusPage'
import BreakPage from '@/pages/BreakPage'
import { usePomodoroStore } from '@/store/pomodoro'

export default function App() {
  const status = usePomodoroStore((s) => s.status)

  const isFocusActive = status === 'FOCUS_RUNNING' || status === 'FOCUS_PAUSED'
  const isBreakActive = status === 'BREAK_RUNNING' || status === 'BREAK_PAUSED'
  const wasInterrupted = status === 'FOCUS_INTERRUPTED'

  return (
    <Routes>
      <Route path="/" element={<SetupPage />} />
      <Route
        path="/focus"
        element={status === 'IDLE' ? <Navigate to="/" replace /> : <FocusPage />}
      />
      <Route
        path="/break"
        element={
          isFocusActive ? (
            <FocusPage />
          ) : !isBreakActive && !wasInterrupted ? (
            <Navigate to="/" replace />
          ) : (
            <BreakPage />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
