import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Coffee, SkipForward, Home, BarChart3, Sprout } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { useTimer } from '@/hooks/useTimer'
import { ProgressRing } from '@/components/ProgressRing'
import { StatsPanel } from '@/components/StatsPanel'
import { CurrentTaskBadge } from '@/components/CurrentTaskBadge'
import { formatMMSS } from '@/utils/storage'

export default function BreakPage() {
  const nav = useNavigate()
  useTimer()

  const {
    status,
    totalSeconds,
    remainingSeconds,
    getTodayStats,
    pause,
    resume,
    skipBreak,
    startFocus,
    resetAll,
  } = usePomodoroStore()

  const [showStats, setShowStats] = useState(false)
  const stats = getTodayStats()

  useEffect(() => {
    if (status === 'FOCUS_RUNNING' || status === 'FOCUS_PAUSED') {
      nav('/focus', { replace: true })
      return
    }
    if (status === 'IDLE') {
      nav('/', { replace: true })
    }
  }, [status, nav])

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0
  const isPaused = status === 'BREAK_PAUSED'
  const isRunning = status === 'BREAK_RUNNING'

  const handleSkipAndNext = () => {
    skipBreak()
    startFocus()
    nav('/focus', { replace: true })
  }

  const handleBackHome = () => {
    skipBreak()
    resetAll()
    nav('/', { replace: true })
  }

  const tips = [
    '站起来，伸个懒腰',
    '喝一杯温水',
    '看看窗外的绿植 🌿',
    '做 10 次深呼吸',
    '转动眼球，远眺放松',
    '脸部拉伸，放松表情',
  ]
  const tip = tips[new Date().getMinutes() % tips.length]

  return (
    <div className="fixed inset-0 text-white overflow-hidden bg-[#142826]">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 -right-40 w-[40rem] h-[40rem] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(74, 157, 124, 0.7), transparent 60%)',
          }}
        />
        <div
          className="absolute -bottom-40 -left-40 w-[35rem] h-[35rem] rounded-full opacity-15 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 70% 70%, rgba(52, 211, 153, 0.6), transparent 60%)',
          }}
        />
      </div>

      <div className="relative h-full flex flex-col">
        <header className="flex items-center justify-between px-6 md:px-10 py-5">
          <button
            onClick={handleBackHome}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition"
          >
            <Home size={16} />
            <span className="text-sm">回首页</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-full bg-calm-500/15 text-calm-500 font-medium border border-calm-500/25 text-sm">
              🌿 休息中
            </span>
            <CurrentTaskBadge variant="break" />
          </div>

          <button
            onClick={() => setShowStats((s) => !s)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition"
          >
            <BarChart3 size={16} />
            <span className="text-sm hidden sm:inline">统计</span>
            <span className="text-xs font-semibold text-white/80">
              {stats.completedPomodoros}🍅
            </span>
          </button>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 -mt-10">
          <div className="flex items-center gap-2 text-white/40 text-sm tracking-widest uppercase mb-4">
            <Sprout size={14} className="text-calm-500" />
            Take a Break
          </div>

          <ProgressRing size={300} strokeWidth={10} progress={progress} color="#4A9D7C">
            <div className="text-center">
              <div className="timer-mono text-[4.5rem] md:text-[5.5rem] font-bold text-white leading-none">
                {formatMMSS(remainingSeconds)}
              </div>
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-white/50">
                <Coffee size={14} className="text-calm-500" />
                <span>充电中 · 已完成 {stats.completedPomodoros} 枚番茄</span>
              </div>
            </div>
          </ProgressRing>

          <div className="mt-10 max-w-md mx-auto text-center">
            <p className="text-white/70 text-sm leading-relaxed px-6 py-4 rounded-2xl bg-white/[0.04] border border-white/5">
              💡 {tip}
            </p>
          </div>
        </main>

        <footer className="px-6 md:px-10 pb-10">
          <div className="max-w-xl mx-auto flex items-center justify-center gap-3 md:gap-4">
            <button
              onClick={() => (isPaused ? resume() : pause())}
              disabled={!isRunning && !isPaused}
              className="flex items-center justify-center gap-2 flex-1 max-w-[180px] py-4 rounded-2xl text-sm font-semibold text-white/80 bg-white/5 hover:bg-white/10 border border-white/10 transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isPaused ? '▶ 继续' : '⏸ 暂停'}
            </button>

            <button
              onClick={handleSkipAndNext}
              className="flex items-center justify-center gap-2 flex-1 max-w-[240px] py-4 rounded-2xl text-sm font-semibold text-white bg-gradient-to-r from-calm-500 to-calm-600 hover:from-calm-600 hover:to-calm-700 shadow-xl shadow-calm-500/20 transition hover:-translate-y-0.5 active:translate-y-0"
            >
              <SkipForward size={16} /> 跳过休息 · 下一枚番茄
            </button>
          </div>
        </footer>
      </div>

      {showStats && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="min-h-full flex items-start md:items-center justify-center p-4 md:p-8">
            <div className="w-full max-w-4xl">
              <div className="flex justify-end mb-3">
                <button
                  onClick={() => setShowStats(false)}
                  className="px-3 py-1.5 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/10 transition"
                >
                  关闭
                </button>
              </div>
              <StatsPanel />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
