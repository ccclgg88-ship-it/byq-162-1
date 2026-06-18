import { useEffect, useRef } from 'react'
import { usePomodoroStore } from '@/store/pomodoro'

export function useTimer() {
  const { status, tick } = usePomodoroStore()
  const tickRef = useRef(tick)
  tickRef.current = tick

  useEffect(() => {
    if (status !== 'FOCUS_RUNNING' && status !== 'BREAK_RUNNING') return
    const id = setInterval(() => {
      tickRef.current()
    }, 1000)
    return () => clearInterval(id)
  }, [status])
}
