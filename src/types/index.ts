export type PomodoroStatus =
  | 'IDLE'
  | 'FOCUS_RUNNING'
  | 'FOCUS_PAUSED'
  | 'FOCUS_INTERRUPTED'
  | 'BREAK_RUNNING'
  | 'BREAK_PAUSED'

export type PomodoroType = 'focus' | 'break'

export type RecordStatus = 'completed' | 'interrupted' | 'skipped'

export const INTERRUPTION_REASONS = [
  { key: 'message', label: '消息通知', emoji: '💬', color: '#60A5FA' },
  { key: 'meeting', label: '临时会议', emoji: '📞', color: '#A78BFA' },
  { key: 'distraction', label: '走神分心', emoji: '😶‍🌫️', color: '#F472B6' },
  { key: 'water', label: '喝水', emoji: '💧', color: '#34D399' },
  { key: 'washroom', label: '如厕', emoji: '🚻', color: '#FBBF24' },
  { key: 'other', label: '其他', emoji: '🎲', color: '#94A3B8' },
] as const

export type InterruptionReasonKey = typeof INTERRUPTION_REASONS[number]['key']

export interface Settings {
  focusMinutes: number
  breakMinutes: number
}

export interface PomodoroRecord {
  id: string
  type: PomodoroType
  durationSeconds: number
  totalSeconds: number
  status: RecordStatus
  startedAt: string
  endedAt: string
  interruptionId?: string
  taskId?: string
}

export interface Task {
  id: string
  name: string
  color: string
  emoji: string
  archived: boolean
  createdAt: string
  sortOrder: number
}

export interface InterruptionRecord {
  id: string
  pomodoroId: string
  reason: InterruptionReasonKey | string
  reasonLabel?: string
  isCustom: boolean
  timestamp: string
  elapsedSeconds: number
}

export interface TodayStats {
  completedPomodoros: number
  totalFocusMinutes: number
  interruptionCount: number
  averageFocusMinutes: number
  interruptionDistribution: Record<string, { label: string; count: number; color: string; emoji: string }>
}

export interface TaskStats {
  taskId: string | null
  taskName: string
  taskEmoji: string
  taskColor: string
  completedPomodoros: number
  totalFocusMinutes: number
  interruptionCount: number
}

export const TASK_COLORS = [
  '#D94848',
  '#F5A623',
  '#4A9D7C',
  '#60A5FA',
  '#A78BFA',
  '#F472B6',
  '#22D3EE',
  '#F87171',
]

export const TASK_EMOJIS = ['📚', '📝', '🎯', '💡', '💻', '🎨', '🏃', '🧘', '🎵', '📖']
