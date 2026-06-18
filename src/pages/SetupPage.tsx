import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Timer, Coffee, Sparkles, BarChart3 } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { StatsPanel } from '@/components/StatsPanel'

const PRESETS = [
  { label: '经典', focus: 25, brk: 5, desc: '25 / 5' },
  { label: '深度', focus: 50, brk: 10, desc: '50 / 10' },
  { label: '马拉松', focus: 90, brk: 20, desc: '90 / 20' },
]

export default function SetupPage() {
  const nav = useNavigate()
  const { settings, setSettings, startFocus, getTodayStats } = usePomodoroStore()

  const focusPct = useMemo(
    () => ((settings.focusMinutes - 1) / (120 - 1)) * 100,
    [settings.focusMinutes],
  )
  const breakPct = useMemo(
    () => ((settings.breakMinutes - 1) / (30 - 1)) * 100,
    [settings.breakMinutes],
  )
  const stats = getTodayStats()

  const handleStart = () => {
    startFocus()
    nav('/focus')
  }

  return (
    <div className="min-h-full bg-ink-900 text-white">
      <div className="max-w-4xl mx-auto px-6 py-10 md:py-16">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-tomato-500 to-tomato-700 flex items-center justify-center shadow-lg shadow-tomato-500/30">
              <span className="text-xl">🍅</span>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">番茄专注舱</h1>
              <p className="text-xs text-white/50">把每一枚番茄钟，用到刀刃上</p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-white/50">
            <BarChart3 size={14} />
            <span>今日已完成</span>
            <span className="font-semibold text-tomato-500">{stats.completedPomodoros}</span>
            <span>🍅</span>
            <span className="mx-1">·</span>
            <span className="font-semibold text-white/80">{stats.totalFocusMinutes}</span>
            <span>分钟</span>
          </div>
        </header>

        <div className="grid md:grid-cols-5 gap-6">
          <div className="md:col-span-3 rounded-3xl bg-gradient-to-br from-ink-800 to-ink-800/50 border border-white/5 p-7 md:p-8 shadow-2xl">
            <h2 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-6 flex items-center gap-2">
              <Sparkles size={14} className="text-amber-500" />
              时长配置
            </h2>

            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-white/80">
                  <Timer size={16} className="text-tomato-500" />
                  <span className="text-sm font-medium">专注时长</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="timer-mono text-3xl font-bold text-tomato-500">
                    {settings.focusMinutes}
                  </span>
                  <span className="text-sm text-white/50">分钟</span>
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={120}
                step={1}
                value={settings.focusMinutes}
                onChange={(e) => setSettings({ focusMinutes: Number(e.target.value) })}
                className="slider-focus accent-tomato-500 text-tomato-500"
                style={{ ['--val' as any]: `${focusPct}%` }}
              />
              <div className="flex justify-between mt-2 text-[11px] text-white/30">
                <span>1 分钟</span>
                <span>120 分钟</span>
              </div>
            </div>

            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-white/80">
                  <Coffee size={16} className="text-calm-500" />
                  <span className="text-sm font-medium">休息时长</span>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="timer-mono text-3xl font-bold text-calm-500">
                    {settings.breakMinutes}
                  </span>
                  <span className="text-sm text-white/50">分钟</span>
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                step={1}
                value={settings.breakMinutes}
                onChange={(e) => setSettings({ breakMinutes: Number(e.target.value) })}
                className="slider-break accent-calm-500 text-calm-500"
                style={{ ['--val' as any]: `${breakPct}%` }}
              />
              <div className="flex justify-between mt-2 text-[11px] text-white/30">
                <span>1 分钟</span>
                <span>30 分钟</span>
              </div>
            </div>

            <div className="mb-8">
              <p className="text-xs text-white/40 mb-3">快速预设</p>
              <div className="grid grid-cols-3 gap-2">
                {PRESETS.map((p) => {
                  const active =
                    settings.focusMinutes === p.focus && settings.breakMinutes === p.brk
                  return (
                    <button
                      key={p.label}
                      onClick={() => setSettings({ focusMinutes: p.focus, breakMinutes: p.brk })}
                      className={`py-3 rounded-2xl border transition-all ${
                        active
                          ? 'border-tomato-500 bg-tomato-500/10 shadow-md shadow-tomato-500/10'
                          : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="text-[11px] text-white/50 mb-0.5">{p.label}</div>
                      <div className={`font-semibold ${active ? 'text-tomato-500' : 'text-white/80'}`}>
                        {p.desc}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            <button
              onClick={handleStart}
              className="w-full py-4 rounded-2xl text-base font-semibold text-white bg-gradient-to-r from-tomato-500 to-tomato-600 hover:from-tomato-600 hover:to-tomato-700 shadow-xl shadow-tomato-500/30 hover:shadow-tomato-500/50 transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              🍅 开始专注
            </button>
          </div>

          <div className="md:col-span-2 space-y-4">
            <div className="rounded-3xl bg-gradient-to-br from-ink-800 to-ink-800/40 border border-white/5 p-6">
              <h3 className="text-sm font-medium text-white/50 uppercase tracking-wider mb-4">
                今日概览
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-2xl bg-tomato-500/10 border border-tomato-500/20">
                  <div className="text-[11px] text-tomato-500/80 mb-1">完成番茄</div>
                  <div className="timer-mono text-3xl font-bold text-tomato-500">
                    {stats.completedPomodoros}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-calm-500/10 border border-calm-500/20">
                  <div className="text-[11px] text-calm-500/80 mb-1">专注分钟</div>
                  <div className="timer-mono text-3xl font-bold text-calm-500">
                    {stats.totalFocusMinutes}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20">
                  <div className="text-[11px] text-amber-500/80 mb-1">打断次数</div>
                  <div className="timer-mono text-3xl font-bold text-amber-500">
                    {stats.interruptionCount}
                  </div>
                </div>
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="text-[11px] text-white/50 mb-1">平均时长</div>
                  <div className="timer-mono text-3xl font-bold text-white/90">
                    {stats.averageFocusMinutes}
                    <span className="text-xs font-normal text-white/40 ml-1">分</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl p-5 bg-gradient-to-br from-tomato-500/5 via-transparent to-calm-500/5 border border-white/5">
              <p className="text-xs text-white/60 leading-relaxed">
                💡 <span className="text-white/80 font-medium">小提示：</span>
                专注过程中如被干扰，可一键打断并标记原因。每晚回顾打断分布，找出注意力的薄弱时段与诱因，才是真正的时间管理大师。
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10">
          <StatsPanel compact />
        </div>
      </div>
    </div>
  )
}
