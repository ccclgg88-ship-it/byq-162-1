import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Pause, Play, AlertTriangle, XCircle, Home, BarChart3 } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { useTimer } from '@/hooks/useTimer'
import { ProgressRing } from '@/components/ProgressRing'
import { InterruptionModal } from '@/components/InterruptionModal'
import { StatsPanel } from '@/components/StatsPanel'
import { CurrentTaskBadge } from '@/components/CurrentTaskBadge'
import { formatMMSS } from '@/utils/storage'
import type { InterruptionReasonKey } from '@/types'

export default function FocusPage() {
  const nav = useNavigate()
  useTimer()

  const {
    status,
    totalSeconds,
    remainingSeconds,
    getTodayStats,
    pause,
    resume,
    markInterruption,
    finishCurrent,
    resetAll,
    startBreak,
  } = usePomodoroStore()

  const [showInterruption, setShowInterruption] = useState(false)
  const [showStats, setShowStats] = useState(false)
  const stats = getTodayStats()

  useEffect(() => {
    if (status === 'IDLE' || status.startsWith('BREAK')) {
      nav('/break', { replace: true })
    }
  }, [status, nav])

  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0
  const isPaused = status === 'FOCUS_PAUSED'
  const isRunning = status === 'FOCUS_RUNNING'

  const handleMarkInterruption = (
    reason: InterruptionReasonKey | string,
    isCustom: boolean,
    customLabel?: string,
  ) => {
    markInterruption(reason, isCustom, customLabel)
    setShowInterruption(false)
    startBreak()
    setTimeout(() => nav('/break', { replace: true }), 50)
  }

  const handleFinish = () => {
    finishCurrent()
  }

  const handleExit = () => {
    resetAll()
    nav('/', { replace: true })
  }

  return (
    <div className="fixed inset-0 bg-ink-900 text-white overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[40rem] h-[40rem] rounded-full opacity-20 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(217, 72, 72, 0.6), transparent 60%)',
          }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[35rem] h-[35rem] rounded-full opacity-10 blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 70% 70%, rgba(245, 166, 35, 0.4), transparent 60%)',
          }}
        />
      </div>

      <div className="relative h-full flex flex-col">
        <header className="flex items-center justify-between px-6 md:px-10 py-5">
          <button
            onClick={handleExit}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition"
          >
            <Home size={16} />
            <span className="text-sm">退出</span>
          </button>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1.5 rounded-full bg-tomato-500/10 text-tomato-500 font-medium border border-tomato-500/20 text-sm">
              🔴 专注中
            </span>
            <CurrentTaskBadge variant="focus" />
          </div>

          <button
            onClick={() => setShowStats((s) => !s)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition"
          >
            <BarChart3 size={16} />
            <span className="text-sm hidden sm:inline">统计</span>
            <span className="text-xs font-semibold text-tomato-500">
              {stats.completedPomodoros}🍅
            </span>
          </button>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center px-6 -mt-10">
          <p className="text-sm text-white/40 mb-4 tracking-widest uppercase">Stay Focused</p>

          <ProgressRing size={340} strokeWidth={12} progress={progress} color="#D94848">
            <div className="text-center">
              <div className="timer-mono text-[5rem] md:text-[6rem] font-bold text-white leading-none">
                {formatMMSS(remainingSeconds)}
              </div>
              <div className="mt-4 text-sm text-white/40">
                第 <span className="text-tomato-500 font-semibold">{stats.completedPomodoros + 1}</span> 枚番茄
              </div>
            </div>
          </ProgressRing>

          {isPaused && (
            <div className="mt-6 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs font-medium animate-pulse-slow">
              ⏸ 已暂停
            </div>
          )}
        </main>

        <footer className="px-6 md:px-10 pb-8 md:pb-12">
          <div className="max-w-xl mx-auto">
            <div className="flex items-center justify-center gap-3 md:gap-4">
              <button
                onClick={() => (isPaused ? resume() : pause())}
                disabled={!isRunning && !isPaused}
                className="flex items-center justify-center gap-2 flex-1 max-w-[180px] py-4 rounded-2xl text-sm font-semibold text-ink-900 bg-amber-500 hover:bg-amber-500/90 transition shadow-xl shadow-amber-500/20 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {isPaused ? (
                  <>
                    <Play size={16} fill="currentColor" /> 继续
                  </>
                ) : (
                  <>
                    <Pause size={16} fill="currentColor" /> 暂停
                  </>
                )}
              </button>

              <button
                onClick={() => setShowInterruption(true)}
                disabled={!isRunning && !isPaused}
                className="flex items-center justify-center gap-2 flex-1 max-w-[180px] py-4 rounded-2xl text-sm font-semibold text-white bg-tomato-500 hover:bg-tomato-600 transition shadow-xl shadow-tomato-500/30 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <AlertTriangle size={16} /> 打断
              </button>

              <button
                onClick={handleFinish}
                disabled={!isRunning && !isPaused}
                className="flex items-center justify-center gap-2 px-4 py-4 rounded-2xl text-sm font-medium text-white/70 bg-white/5 hover:bg-white/10 border border-white/5 transition disabled:opacity-40 disabled:cursor-not-allowed"
                title="结束当前番茄"
              >
                <XCircle size={16} />
                <span className="hidden md:inline">结束</span>
              </button>
            </div>

            <p className="mt-6 text-center text-xs text-white/30">
              💡 被打扰了？点「打断」记录原因 — 今晚复盘，明天更专注。
            </p>
          </div>
        </footer>
      </div>

      <InterruptionModal
        open={showInterruption}
        onClose={() => setShowInterruption(false)}
        onConfirm={handleMarkInterruption}
      />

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
