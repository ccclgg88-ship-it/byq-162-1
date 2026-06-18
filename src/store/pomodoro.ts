import { create } from 'zustand'
import type {
  PomodoroStatus,
  Settings,
  PomodoroRecord,
  InterruptionRecord,
  InterruptionReasonKey,
  TodayStats,
  RecordStatus,
  Task,
  TaskStats,
} from '@/types'
import { INTERRUPTION_REASONS } from '@/types'
import {
  loadSettings,
  saveSettings,
  loadRecords,
  loadInterruptions,
  appendRecord,
  appendInterruption,
  isSameDay,
  genId,
  loadTasks,
  appendTask,
  updateTask,
  deleteTask,
  loadCurrentTaskId,
  saveCurrentTaskId,
} from '@/utils/storage'

interface PomodoroState {
  status: PomodoroStatus
  settings: Settings
  totalSeconds: number
  remainingSeconds: number
  startedAt: string | null
  currentPomodoroId: string | null
  records: PomodoroRecord[]
  interruptions: InterruptionRecord[]
  tasks: Task[]
  currentTaskId: string | null

  setSettings: (s: Partial<Settings>) => void
  startFocus: () => void
  startBreak: () => void
  pause: () => void
  resume: () => void
  tick: () => void
  markInterruption: (reason: InterruptionReasonKey | string, isCustom: boolean, customLabel?: string) => void
  finishCurrent: () => void
  skipBreak: () => void
  resetAll: () => void
  getTodayStats: () => TodayStats
  getTodayRecords: () => PomodoroRecord[]
  getTodayInterruptions: () => InterruptionRecord[]

  addTask: (name: string, color: string, emoji: string) => void
  editTask: (id: string, name: string, color: string, emoji: string) => void
  removeTask: (id: string) => void
  toggleArchiveTask: (id: string) => void
  setCurrentTaskId: (id: string | null) => void
  getCurrentTask: () => Task | null
  getActiveTasks: () => Task[]
  getArchivedTasks: () => Task[]
  getTodayTaskStats: () => TaskStats[]
}

function createPomodoroRecord(
  type: 'focus' | 'break',
  totalSeconds: number,
  durationSeconds: number,
  status: RecordStatus,
  startedAt: string,
  opts?: { interruptionId?: string; taskId?: string },
): PomodoroRecord {
  return {
    id: genId(),
    type,
    totalSeconds,
    durationSeconds,
    status,
    startedAt,
    endedAt: new Date().toISOString(),
    interruptionId: opts?.interruptionId,
    taskId: opts?.taskId,
  }
}

export const usePomodoroStore = create<PomodoroState>((set, get) => ({
  status: 'IDLE',
  settings: loadSettings(),
  totalSeconds: 0,
  remainingSeconds: 0,
  startedAt: null,
  currentPomodoroId: null,
  records: loadRecords(),
  interruptions: loadInterruptions(),
  tasks: loadTasks(),
  currentTaskId: loadCurrentTaskId(),

  setSettings: (partial) => {
    const next = { ...get().settings, ...partial }
    saveSettings(next)
    set({ settings: next })
  },

  startFocus: () => {
    const { settings, currentTaskId } = get()
    const total = settings.focusMinutes * 60
    const startedAt = new Date().toISOString()
    const recordId = genId()
    set({
      status: 'FOCUS_RUNNING',
      totalSeconds: total,
      remainingSeconds: total,
      startedAt,
      currentPomodoroId: recordId,
    })
    const preview: PomodoroRecord = {
      id: recordId,
      type: 'focus',
      totalSeconds: total,
      durationSeconds: 0,
      status: 'completed',
      startedAt,
      endedAt: '',
      taskId: currentTaskId ?? undefined,
    }
    void preview
  },

  startBreak: () => {
    const { settings } = get()
    const total = settings.breakMinutes * 60
    const startedAt = new Date().toISOString()
    set({
      status: 'BREAK_RUNNING',
      totalSeconds: total,
      remainingSeconds: total,
      startedAt,
      currentPomodoroId: genId(),
    })
  },

  pause: () => {
    const { status } = get()
    if (status === 'FOCUS_RUNNING') set({ status: 'FOCUS_PAUSED' })
    if (status === 'BREAK_RUNNING') set({ status: 'BREAK_PAUSED' })
  },

  resume: () => {
    const { status } = get()
    if (status === 'FOCUS_PAUSED') set({ status: 'FOCUS_RUNNING' })
    if (status === 'BREAK_PAUSED') set({ status: 'BREAK_RUNNING' })
  },

  tick: () => {
    const { status, remainingSeconds } = get()
    if (status !== 'FOCUS_RUNNING' && status !== 'BREAK_RUNNING') return
    const next = remainingSeconds - 1
    if (next <= 0) {
      get().finishCurrent()
    } else {
      set({ remainingSeconds: next })
    }
  },

  markInterruption: (reason, isCustom, customLabel) => {
    const {
      status,
      totalSeconds,
      remainingSeconds,
      startedAt,
      currentPomodoroId,
      records,
      interruptions,
      currentTaskId,
    } = get()
    if (status !== 'FOCUS_RUNNING' && status !== 'FOCUS_PAUSED') return
    if (!startedAt || !currentPomodoroId) return

    const elapsed = totalSeconds - remainingSeconds
    const interruption: InterruptionRecord = {
      id: genId(),
      pomodoroId: currentPomodoroId,
      reason,
      reasonLabel: isCustom ? customLabel : undefined,
      isCustom,
      timestamp: new Date().toISOString(),
      elapsedSeconds: elapsed,
    }
    const newInterruptions = appendInterruption(interruption)

    const focusRecord: PomodoroRecord = {
      id: currentPomodoroId,
      type: 'focus',
      totalSeconds,
      durationSeconds: elapsed,
      status: 'interrupted',
      startedAt,
      endedAt: new Date().toISOString(),
      interruptionId: interruption.id,
      taskId: currentTaskId ?? undefined,
    }
    const newRecords = appendRecord(focusRecord)

    set({
      status: 'FOCUS_INTERRUPTED',
      remainingSeconds: 0,
      records: newRecords,
      interruptions: newInterruptions,
    })
  },

  finishCurrent: () => {
    const {
      status,
      totalSeconds,
      remainingSeconds,
      startedAt,
      currentPomodoroId,
      records,
      currentTaskId,
    } = get()
    if (!startedAt || !currentPomodoroId) return

    if (status === 'FOCUS_RUNNING' || status === 'FOCUS_PAUSED') {
      const elapsed = totalSeconds - remainingSeconds
      const rec: PomodoroRecord = {
        id: currentPomodoroId,
        type: 'focus',
        totalSeconds,
        durationSeconds: elapsed,
        status: 'completed',
        startedAt,
        endedAt: new Date().toISOString(),
        taskId: currentTaskId ?? undefined,
      }
      const newRecords = appendRecord(rec)
      set({ status: 'FOCUS_INTERRUPTED', remainingSeconds: 0, records: newRecords })
      get().startBreak()
    } else if (status === 'BREAK_RUNNING' || status === 'BREAK_PAUSED') {
      const elapsed = totalSeconds - remainingSeconds
      const rec = createPomodoroRecord(
        'break',
        totalSeconds,
        elapsed,
        remainingSeconds <= 0 ? 'completed' : 'skipped',
        startedAt,
      )
      rec.id = currentPomodoroId
      const newRecords = [...records, rec]
      appendRecord(rec)
      set({
        status: 'IDLE',
        remainingSeconds: 0,
        startedAt: null,
        currentPomodoroId: null,
        records: newRecords,
      })
    }
  },

  skipBreak: () => {
    const { status, totalSeconds, remainingSeconds, startedAt, currentPomodoroId, records } = get()
    if (status !== 'BREAK_RUNNING' && status !== 'BREAK_PAUSED') return
    if (startedAt && currentPomodoroId) {
      const elapsed = totalSeconds - remainingSeconds
      const rec = createPomodoroRecord(
        'break',
        totalSeconds,
        elapsed,
        'skipped',
        startedAt,
      )
      rec.id = currentPomodoroId
      const newRecords = [...records, rec]
      appendRecord(rec)
      set({ records: newRecords })
    }
    set({
      status: 'IDLE',
      remainingSeconds: 0,
      startedAt: null,
      currentPomodoroId: null,
    })
  },

  resetAll: () => {
    set({
      status: 'IDLE',
      totalSeconds: 0,
      remainingSeconds: 0,
      startedAt: null,
      currentPomodoroId: null,
    })
  },

  getTodayStats: (): TodayStats => {
    const todayStr = new Date().toISOString()
    const { records, interruptions } = get()

    const todayFocusRecords = records.filter(
      (r) => r.type === 'focus' && r.status === 'completed' && isSameDay(r.startedAt, todayStr),
    )
    const todayInterruptions = interruptions.filter((i) => isSameDay(i.timestamp, todayStr))

    const totalFocusSeconds = todayFocusRecords.reduce((acc, r) => acc + r.durationSeconds, 0)
    const totalFocusMinutes = Math.round(totalFocusSeconds / 60)

    const distribution: TodayStats['interruptionDistribution'] = {}
    for (const def of INTERRUPTION_REASONS) {
      distribution[def.key] = {
        label: def.label,
        count: 0,
        color: def.color,
        emoji: def.emoji,
      }
    }

    for (const it of todayInterruptions) {
      const key = it.isCustom ? 'other' : (it.reason as InterruptionReasonKey)
      if (distribution[key]) {
        distribution[key].count += 1
      } else {
        distribution[it.reason] = {
          label: it.reasonLabel || String(it.reason),
          count: 1,
          color: '#94A3B8',
          emoji: '🎲',
        }
      }
    }

    const averageFocusMinutes =
      todayFocusRecords.length > 0
        ? Math.round(totalFocusMinutes / todayFocusRecords.length)
        : 0

    return {
      completedPomodoros: todayFocusRecords.length,
      totalFocusMinutes,
      interruptionCount: todayInterruptions.length,
      averageFocusMinutes,
      interruptionDistribution: distribution,
    }
  },

  getTodayRecords: () => {
    const todayStr = new Date().toISOString()
    return get().records.filter((r) => isSameDay(r.startedAt, todayStr))
  },

  getTodayInterruptions: () => {
    const todayStr = new Date().toISOString()
    return get().interruptions.filter((i) => isSameDay(i.timestamp, todayStr))
  },

  addTask: (name, color, emoji) => {
    const { tasks } = get()
    const task: Task = {
      id: genId(),
      name,
      color,
      emoji,
      archived: false,
      createdAt: new Date().toISOString(),
      sortOrder: tasks.length,
    }
    const newTasks = appendTask(task)
    set({ tasks: newTasks })
  },

  editTask: (id, name, color, emoji) => {
    const { tasks } = get()
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const updated: Task = { ...task, name, color, emoji }
    const newTasks = updateTask(updated)
    set({ tasks: newTasks })
  },

  removeTask: (id) => {
    const { currentTaskId } = get()
    const newTasks = deleteTask(id)
    const patch: Partial<PomodoroState> = { tasks: newTasks }
    if (currentTaskId === id) {
      patch.currentTaskId = null
      saveCurrentTaskId(null)
    }
    set(patch as PomodoroState)
  },

  toggleArchiveTask: (id) => {
    const { tasks, currentTaskId } = get()
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    const updated: Task = { ...task, archived: !task.archived }
    const newTasks = updateTask(updated)
    const patch: Partial<PomodoroState> = { tasks: newTasks }
    if (currentTaskId === id && updated.archived) {
      patch.currentTaskId = null
      saveCurrentTaskId(null)
    }
    set(patch as PomodoroState)
  },

  setCurrentTaskId: (id) => {
    saveCurrentTaskId(id)
    set({ currentTaskId: id })
  },

  getCurrentTask: () => {
    const { tasks, currentTaskId } = get()
    return tasks.find((t) => t.id === currentTaskId) || null
  },

  getActiveTasks: () => {
    return get()
      .tasks.filter((t) => !t.archived)
      .sort((a, b) => a.sortOrder - b.sortOrder)
  },

  getArchivedTasks: () => {
    return get()
      .tasks.filter((t) => t.archived)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  getTodayTaskStats: (): TaskStats[] => {
    const todayStr = new Date().toISOString()
    const { records, interruptions, tasks } = get()

    const todayRecords = records.filter(
      (r) => r.type === 'focus' && isSameDay(r.startedAt, todayStr),
    )
    const todayInterruptions = interruptions.filter((i) => isSameDay(i.timestamp, todayStr))

    const statsMap = new Map<string | null, TaskStats>()

    for (const rec of todayRecords) {
      const tid = rec.taskId || null
      if (!statsMap.has(tid)) {
        const task = tasks.find((t) => t.id === tid)
        statsMap.set(tid, {
          taskId: tid,
          taskName: task ? task.name : '未分类',
          taskEmoji: task ? task.emoji : '📌',
          taskColor: task ? task.color : '#94A3B8',
          completedPomodoros: 0,
          totalFocusMinutes: 0,
          interruptionCount: 0,
        })
      }
      const s = statsMap.get(tid)!
      if (rec.status === 'completed') {
        s.completedPomodoros += 1
        s.totalFocusMinutes += Math.round(rec.durationSeconds / 60)
      }
    }

    const interruptionByPomodoro = new Map<string, InterruptionRecord>()
    for (const it of todayInterruptions) {
      interruptionByPomodoro.set(it.pomodoroId, it)
    }

    for (const rec of todayRecords) {
      const tid = rec.taskId || null
      if (interruptionByPomodoro.has(rec.id)) {
        const s = statsMap.get(tid)
        if (s) s.interruptionCount += 1
      }
    }

    return Array.from(statsMap.values()).sort(
      (a, b) => b.completedPomodoros + b.interruptionCount - (a.completedPomodoros + a.interruptionCount),
    )
  },
}))
