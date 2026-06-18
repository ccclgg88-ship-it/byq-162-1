import type { Settings, PomodoroRecord, InterruptionRecord, Task } from '@/types'

const SETTINGS_KEY = 'pomodoro-settings'
const RECORDS_KEY = 'pomodoro-records'
const INTERRUPTIONS_KEY = 'pomodoro-interruptions'
const TASKS_KEY = 'pomodoro-tasks'
const CURRENT_TASK_ID_KEY = 'pomodoro-current-task-id'

const DEFAULT_SETTINGS: Settings = {
  focusMinutes: 25,
  breakMinutes: 5,
}

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
}

export function loadRecords(): PomodoroRecord[] {
  try {
    const raw = localStorage.getItem(RECORDS_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveRecords(records: PomodoroRecord[]): void {
  localStorage.setItem(RECORDS_KEY, JSON.stringify(records))
}

export function appendRecord(record: PomodoroRecord): PomodoroRecord[] {
  const records = loadRecords()
  records.push(record)
  saveRecords(records)
  return records
}

export function loadInterruptions(): InterruptionRecord[] {
  try {
    const raw = localStorage.getItem(INTERRUPTIONS_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveInterruptions(interruptions: InterruptionRecord[]): void {
  localStorage.setItem(INTERRUPTIONS_KEY, JSON.stringify(interruptions))
}

export function appendInterruption(interruption: InterruptionRecord): InterruptionRecord[] {
  const list = loadInterruptions()
  list.push(interruption)
  saveInterruptions(list)
  return list
}

export function isSameDay(dateStr1: string, dateStr2: string): boolean {
  const d1 = new Date(dateStr1)
  const d2 = new Date(dateStr2)
  return (
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate()
  )
}

export function genId(): string {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).slice(2, 10)
  )
}

export function formatMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export function formatClock(dateStr: string): string {
  const d = new Date(dateStr)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function loadTasks(): Task[] {
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
}

export function appendTask(task: Task): Task[] {
  const tasks = loadTasks()
  tasks.push(task)
  saveTasks(tasks)
  return tasks
}

export function updateTask(task: Task): Task[] {
  const tasks = loadTasks()
  const idx = tasks.findIndex((t) => t.id === task.id)
  if (idx >= 0) {
    tasks[idx] = task
    saveTasks(tasks)
  }
  return tasks
}

export function deleteTask(taskId: string): Task[] {
  const tasks = loadTasks().filter((t) => t.id !== taskId)
  saveTasks(tasks)
  return tasks
}

export function loadCurrentTaskId(): string | null {
  try {
    return localStorage.getItem(CURRENT_TASK_ID_KEY)
  } catch {
    return null
  }
}

export function saveCurrentTaskId(id: string | null): void {
  if (id) {
    localStorage.setItem(CURRENT_TASK_ID_KEY, id)
  } else {
    localStorage.removeItem(CURRENT_TASK_ID_KEY)
  }
}
