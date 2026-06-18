import { create } from 'zustand'
import type {
  PomodoroStatus,
  Settings,
  PomodoroRecord,
  InterruptionRecord,
  InterruptionReasonKey,
  TodayStats,
  RecordStatus,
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
}

function createPomodoroRecord(
  type: 'focus' | 'break',
  totalSeconds: number,
  durationSeconds: number,
  status: RecordStatus,
  startedAt: string,
  interruptionId?: string,
): PomodoroRecord {
  return {
    id: genId(),
    type,
    totalSeconds,
    durationSeconds,
    status,
    startedAt,
    endedAt: new Date().toISOString(),
    interruptionId,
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

  setSettings: (partial) => {
    const next = { ...get().settings, ...partial }
    saveSettings(next)
    set({ settings: next })
  },

  startFocus: () => {
    const { settings } = get()
    const total = settings.focusMinutes * 60
    const record: PomodoroRecord = {
      id: genId(),
      type: 'focus',
      totalSeconds: total,
      durationSeconds: 0,
      status: 'completed',
      startedAt: new Date().toISOString(),
      endedAt: '',
    }
    set({
      status: 'FOCUS_RUNNING',
      totalSeconds: total,
      remainingSeconds: total,
      startedAt: record.startedAt,
      currentPomodoroId: record.id,
    })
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
    } = get()
    if (!startedAt || !currentPomodoroId) return

    if (status === 'FOCUS_RUNNING' || status === 'FOCUS_PAUSED') {
      const elapsed = totalSeconds - remainingSeconds
      const rec: PomodoroRecord = {
        id: currentPomodoroId,
        type: 'focus',
        totalSeconds,
        durationSeconds: elapsed,
        status: remainingSeconds <= 0 ? 'completed' : 'completed',
        startedAt,
        endedAt: new Date().toISOString(),
      }
      const newRecords = appendRecord(rec)
      set({ status: 'FOCUS_INTERRUPTED', remainingSeconds: 0, records: newRecords })
      get().startBreak()
    } else if (status === 'BREAK_RUNNING' || status === 'BREAK_PAUSED') {
      const elapsed = totalSeconds - remainingSeconds
      const rec: PomodoroRecord = createPomodoroRecord(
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
      const rec: PomodoroRecord = createPomodoroRecord(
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
}))
