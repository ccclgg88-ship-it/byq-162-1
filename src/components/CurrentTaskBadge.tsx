import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Plus, X } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { TaskModal } from '@/components/TaskModal'

interface CurrentTaskBadgeProps {
  variant?: 'focus' | 'break'
}

export function CurrentTaskBadge({ variant = 'focus' }: CurrentTaskBadgeProps) {
  const { getCurrentTask, getActiveTasks, currentTaskId, setCurrentTaskId, addTask } =
    usePomodoroStore()

  const [open, setOpen] = useState(false)
  const [showNewTask, setShowNewTask] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const currentTask = getCurrentTask()
  const activeTasks = getActiveTasks()

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const borderColor = variant === 'focus' ? 'border-tomato-500/30' : 'border-calm-500/30'
  const bgColor = variant === 'focus' ? 'bg-tomato-500/10' : 'bg-calm-500/10'

  const handleAddTask = (name: string, color: string, emoji: string) => {
    addTask(name, color, emoji)
    setShowNewTask(false)
  }

  if (!currentTask) {
    return (
      <div className="flex items-center gap-2" ref={ref}>
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${borderColor} ${bgColor} text-sm text-white/70 hover:text-white transition`}
        >
          <span className="text-white/40">未选择任务</span>
          <ChevronDown size={14} className={open ? 'rotate-180' : ''} />
        </button>
        {open && (
          <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 rounded-2xl bg-ink-800 border border-white/10 shadow-2xl py-2 z-50">
            {activeTasks.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm text-white/40 mb-3">还没有任务</p>
                <button
                  onClick={() => setShowNewTask(true)}
                  className="text-sm text-tomato-500 hover:text-tomato-400 font-medium"
                >
                  + 新建任务
                </button>
              </div>
            ) : (
              <>
                {activeTasks.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => {
                      setCurrentTaskId(task.id)
                      setOpen(false)
                    }}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-white/5 transition ${
                      currentTaskId === task.id ? 'bg-white/[0.07]' : ''
                    }`}
                  >
                    <span
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                      style={{
                        backgroundColor: `${task.color}20`,
                        border: `1.5px solid ${task.color}50`,
                      }}
                    >
                      {task.emoji}
                    </span>
                    <span className="text-white/80 flex-1 truncate">{task.name}</span>
                  </button>
                ))}
                <div className="border-t border-white/5 mt-2 pt-2">
                  <button
                    onClick={() => setShowNewTask(true)}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm text-tomato-500 hover:bg-tomato-500/5 transition"
                  >
                    <Plus size={14} />
                    新建任务
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        <TaskModal
          open={showNewTask}
          task={null}
          onClose={() => setShowNewTask(false)}
          onSave={handleAddTask}
        />
      </div>
    )
  }

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-full border ${borderColor} ${bgColor} hover:bg-white/5 transition group`}
      >
        <div
          className="w-6 h-6 rounded-lg flex items-center justify-center text-sm"
          style={{
            backgroundColor: `${currentTask.color}30`,
            border: `1.5px solid ${currentTask.color}60`,
          }}
        >
          {currentTask.emoji}
        </div>
        <span className="text-sm font-medium text-white/90 max-w-[160px] truncate">
          {currentTask.name}
        </span>
        <ChevronDown
          size={14}
          className={`text-white/40 group-hover:text-white/60 transition ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-64 rounded-2xl bg-ink-800 border border-white/10 shadow-2xl py-2 z-50">
          <div className="px-4 py-2 border-b border-white/5">
            <p className="text-[11px] text-white/40 uppercase tracking-wider">切换任务</p>
          </div>
          {activeTasks.map((task) => (
            <button
              key={task.id}
              onClick={() => {
                setCurrentTaskId(task.id)
                setOpen(false)
              }}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm hover:bg-white/5 transition ${
                currentTaskId === task.id ? 'bg-white/[0.07]' : ''
              }`}
            >
              <span
                className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
                style={{
                  backgroundColor: `${task.color}20`,
                  border: `1.5px solid ${task.color}50`,
                }}
              >
                {task.emoji}
              </span>
              <span className="text-white/80 flex-1 truncate">{task.name}</span>
              {currentTaskId === task.id && (
                <span className="text-tomato-500 text-xs">✓</span>
              )}
            </button>
          ))}
          <button
            onClick={() => {
              setCurrentTaskId(null)
              setOpen(false)
            }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-white/50 hover:bg-white/5 transition border-t border-white/5 mt-1 pt-3"
          >
            <X size={14} />
            不选择任务
          </button>
        </div>
      )}
    </div>
  )
}
