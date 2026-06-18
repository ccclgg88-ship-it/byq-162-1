import { useMemo, useState } from 'react'
import { Clock, AlertTriangle, Timer, Target, Filter } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { formatClock, formatMMSS } from '@/utils/storage'
import { INTERRUPTION_REASONS } from '@/types'
import type { Task } from '@/types'

interface StatsPanelProps {
  compact?: boolean
}

export function StatsPanel({ compact = false }: StatsPanelProps) {
  const { getTodayStats, getTodayRecords, getTodayInterruptions, getActiveTasks, tasks } = usePomodoroStore()
  const [filterTaskId, setFilterTaskId] = useState<string | 'all' | 'none'>('all')

  const stats = getTodayStats()
  const records = getTodayRecords()
  const interruptions = getTodayInterruptions()
  const activeTasks = getActiveTasks()

  const taskStats = useMemo(() => {
    const { getTodayTaskStats } = usePomodoroStore.getState()
    return getTodayTaskStats()
  }, [records, interruptions, tasks])

  const filteredRecords = useMemo(() => {
    if (filterTaskId === 'all') return records
    if (filterTaskId === 'none') return records.filter((r) => !r.taskId)
    return records.filter((r) => r.taskId === filterTaskId)
  }, [records, filterTaskId])

  const recordsWithInterruption = useMemo(() => {
    const map = new Map<string, typeof interruptions[number]>()
    for (const it of interruptions) map.set(it.pomodoroId, it)
    const taskMap = new Map<string, Task>()
    for (const t of tasks) taskMap.set(t.id, t)
    return filteredRecords
      .slice()
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, compact ? 6 : 30)
      .map((r) => ({
        record: r,
        interruption: map.get(r.id),
        task: r.taskId ? taskMap.get(r.taskId) || null : null,
      }))
  }, [filteredRecords, interruptions, tasks, compact])

  const distribution = useMemo(() => {
    const list = Object.values(stats.interruptionDistribution)
    const total = list.reduce((acc, x) => acc + x.count, 0)
    return list
      .map((x) => ({ ...x, pct: total > 0 ? Math.round((x.count / total) * 100) : 0 }))
      .sort((a, b) => b.count - a.count)
  }, [stats.interruptionDistribution])

  const maxDist = Math.max(1, ...distribution.map((d) => d.count))
  const maxTaskPomodoros = Math.max(1, ...taskStats.map((s) => s.completedPomodoros + s.interruptionCount))

  const today = new Date()
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`

  const focusCount = filteredRecords.filter((r) => r.type === 'focus').length

  return (
    <div className={`rounded-3xl bg-gradient-to-br from-ink-800 to-ink-800/60 border border-white/5 ${compact ? 'p-5 md:p-6' : 'p-6 md:p-8'}`}>
      <div className="flex items-center justify-between mb-5 md:mb-7">
        <div>
          <h2 className="text-lg md:text-xl font-bold text-white flex items-center gap-2">
            <Target size={20} className="text-amber-500" />
            今日统计
          </h2>
          <p className="text-xs text-white/40 mt-1">{dateStr}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-4 mb-6 md:mb-8">
        <StatCard
          icon="🍅"
          iconColor="#D94848"
          label="完成番茄"
          value={stats.completedPomodoros}
          unit="枚"
        />
        <StatCard
          icon={<Timer size={16} />}
          iconColor="#4A9D7C"
          label="专注分钟"
          value={stats.totalFocusMinutes}
          unit="分钟"
        />
        <StatCard
          icon={<AlertTriangle size={16} />}
          iconColor="#F5A623"
          label="打断次数"
          value={stats.interruptionCount}
          unit="次"
        />
        <StatCard
          icon={<Clock size={16} />}
          iconColor="#A78BFA"
          label="平均时长"
          value={stats.averageFocusMinutes}
          unit="分钟"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 md:gap-8 mb-6 md:mb-8">
        <div>
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <Target size={14} className="text-tomato-500" />
            任务汇总
          </h3>
          {taskStats.length === 0 || (taskStats.length === 1 && taskStats[0].taskId === null && taskStats[0].completedPomodoros === 0 && taskStats[0].interruptionCount === 0) ? (
            <div className="py-8 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
              <div className="text-3xl mb-2">📋</div>
              <p className="text-sm text-white/50">今日还没有任务统计</p>
              <p className="text-xs text-white/30 mt-1">先创建任务，再开始番茄吧</p>
            </div>
          ) : (
            <div className="space-y-3">
              {taskStats.map((s) => (
                <div
                  key={s.taskId || 'none'}
                  className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition"
                >
                  <div className="flex items-center gap-2.5 mb-2.5">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-sm shrink-0"
                      style={{
                        backgroundColor: `${s.taskColor}20`,
                        border: `1.5px solid ${s.taskColor}50`,
                      }}
                    >
                      {s.taskEmoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white/90 truncate">{s.taskName}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold text-tomato-500 timer-mono">
                        {s.completedPomodoros}
                        <span className="text-xs text-white/40 font-normal ml-0.5">🍅</span>
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/5 overflow-hidden mb-2.5">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${((s.completedPomodoros + s.interruptionCount) / maxTaskPomodoros) * 100}%`,
                        background: `linear-gradient(90deg, ${s.taskColor}ee, ${s.taskColor}88)`,
                      }}
                    />
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-white/40">
                    <span>
                      <span className="text-calm-500 font-medium">{s.totalFocusMinutes}</span> 分钟
                    </span>
                    <span className="text-white/15">·</span>
                    <span>
                      <span className="text-amber-500 font-medium">{s.interruptionCount}</span> 打断
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
            <AlertTriangle size={14} className="text-amber-500" />
            打断原因分布
          </h3>
          {stats.interruptionCount === 0 ? (
            <div className="py-8 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
              <div className="text-3xl mb-2">🎉</div>
              <p className="text-sm text-white/50">今日尚未被打断，状态极佳！</p>
            </div>
          ) : (
            <div className="space-y-3">
              {distribution.map((d) => (
                <div key={d.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{d.emoji}</span>
                      <span className="text-sm text-white/80">{d.label}</span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="timer-mono text-sm font-semibold text-white">
                        {d.count}
                      </span>
                      <span className="text-[11px] text-white/40">
                        {d.pct}%
                      </span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${(d.count / maxDist) * 100}%`,
                        background: `linear-gradient(90deg, ${d.color}ee, ${d.color}99)`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h3 className="text-sm font-semibold text-white/70 flex items-center gap-2">
            <Clock size={14} className="text-calm-500" />
            番茄历史
            <span className="text-[11px] text-white/40 font-normal ml-1">
              （共 {focusCount} 枚）
            </span>
          </h3>

          <div className="flex items-center gap-1.5 flex-wrap">
            <Filter size={12} className="text-white/30" />
            <button
              onClick={() => setFilterTaskId('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] transition ${
                filterTaskId === 'all'
                  ? 'bg-white/15 text-white font-medium'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              全部
            </button>
            {activeTasks.length > 0 && activeTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => setFilterTaskId(task.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] transition flex items-center gap-1 ${
                  filterTaskId === task.id
                    ? 'bg-white/15 text-white font-medium'
                    : 'text-white/50 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <span className="text-xs">{task.emoji}</span>
                <span className="max-w-[80px] truncate">{task.name}</span>
              </button>
            ))}
            <button
              onClick={() => setFilterTaskId('none')}
              className={`px-2.5 py-1 rounded-lg text-[11px] transition ${
                filterTaskId === 'none'
                  ? 'bg-white/15 text-white font-medium'
                  : 'text-white/50 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              未分类
            </button>
          </div>
        </div>

        {recordsWithInterruption.length === 0 ? (
          <div className="py-8 rounded-2xl bg-white/[0.03] border border-white/5 text-center">
            <div className="text-3xl mb-2">🚀</div>
            <p className="text-sm text-white/50">开始第一枚番茄吧！</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
            {recordsWithInterruption.map(({ record, interruption, task }, idx) => {
              if (record.type !== 'focus') {
                return (
                  <div
                    key={`${record.id}-${idx}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-calm-500/[0.04] border border-white/5"
                  >
                    <span className="text-lg">☕</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs text-white/50">
                        <span>休息</span>
                        <span className="text-white/20">·</span>
                        <span>{formatClock(record.startedAt)}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-calm-500/80">
                        {formatMMSS(record.durationSeconds)}
                      </div>
                      <div className="text-[10px] text-white/30 mt-0.5">
                        {record.status === 'skipped' ? '已跳过' : '完成'}
                      </div>
                    </div>
                  </div>
                )
              }
              const interrupted = record.status === 'interrupted'
              const reasonInfo = interrupted && interruption
                ? (INTERRUPTION_REASONS.find((r) => r.key === interruption.reason) || {
                    emoji: '🎲',
                    label: interruption.reasonLabel || String(interruption.reason),
                  })
                : null

              return (
                <div
                  key={`${record.id}-${idx}`}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    interrupted
                      ? 'bg-amber-500/[0.04] border-amber-500/10'
                      : 'bg-tomato-500/[0.04] border-white/5'
                  }`}
                >
                  <span className="text-lg">{interrupted ? '⚠️' : '🍅'}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={interrupted ? 'text-amber-500/90' : 'text-white/70'}>
                        {interrupted ? '被打断' : '已完成'}
                      </span>
                      <span className="text-white/20">·</span>
                      <span className="text-white/40">{formatClock(record.startedAt)}</span>
                    </div>
                    {task && (
                      <div className="mt-0.5 flex items-center gap-1 text-xs text-white/60">
                        <span
                          className="w-4 h-4 rounded-md flex items-center justify-center text-[10px]"
                          style={{
                            backgroundColor: `${task.color}25`,
                            border: `1px solid ${task.color}50`,
                          }}
                        >
                          {task.emoji}
                        </span>
                        <span className="truncate">{task.name}</span>
                      </div>
                    )}
                    {reasonInfo && (
                      <div className="mt-0.5 text-xs text-white/50 truncate">
                        {reasonInfo.emoji} {reasonInfo.label}
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <div
                      className={`text-xs font-semibold timer-mono ${
                        interrupted ? 'text-amber-500/90' : 'text-white/90'
                      }`}
                    >
                      {formatMMSS(record.durationSeconds)}
                    </div>
                    <div className="text-[10px] text-white/30 mt-0.5">
                      / {formatMMSS(record.totalSeconds)}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  iconColor: string
  label: string
  value: number
  unit: string
}

function StatCard({ icon, iconColor, label, value, unit }: StatCardProps) {
  return (
    <div className="p-3.5 md:p-5 rounded-2xl bg-white/[0.03] border border-white/5">
      <div className="flex items-center gap-2 mb-1.5 md:mb-2 text-xs text-white/40">
        <span style={{ color: iconColor }}>{icon}</span>
        <span>{label}</span>
      </div>
      <div className="flex items-baseline gap-1 md:gap-1.5">
        <span className="timer-mono text-xl md:text-3xl font-bold text-white">
          {value}
        </span>
        <span className="text-[11px] md:text-xs text-white/40">{unit}</span>
      </div>
    </div>
  )
}
