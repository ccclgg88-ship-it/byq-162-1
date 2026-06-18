import { useState } from 'react'
import { Plus, Pencil, Trash2, Archive, ArchiveRestore } from 'lucide-react'
import { usePomodoroStore } from '@/store/pomodoro'
import { TaskModal } from '@/components/TaskModal'
import type { Task } from '@/types'

interface TaskPanelProps {
  compact?: boolean
}

export function TaskPanel({ compact = false }: TaskPanelProps) {
  const {
    getActiveTasks,
    getArchivedTasks,
    currentTaskId,
    setCurrentTaskId,
    addTask,
    editTask,
    removeTask,
    toggleArchiveTask,
    getTodayTaskStats,
  } = usePomodoroStore()

  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [showArchived, setShowArchived] = useState(false)

  const activeTasks = getActiveTasks()
  const archivedTasks = getArchivedTasks()
  const taskStats = getTodayTaskStats()

  const handleAdd = () => {
    setEditingTask(null)
    setShowModal(true)
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setShowModal(true)
  }

  const handleSave = (name: string, color: string, emoji: string) => {
    if (editingTask) {
      editTask(editingTask.id, name, color, emoji)
    } else {
      addTask(name, color, emoji)
    }
    setShowModal(false)
    setEditingTask(null)
  }

  const statsById = new Map(taskStats.map((s) => [s.taskId, s]))

  const TaskItem = ({ task }: { task: Task }) => {
    const stats = statsById.get(task.id)
    const isSelected = currentTaskId === task.id

    return (
      <div
        onClick={() => setCurrentTaskId(isSelected ? null : task.id)}
        className={`group flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all border ${
          isSelected
            ? 'bg-white/[0.08] border-white/15 shadow-md'
            : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/10'
        }`}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
          style={{ backgroundColor: `${task.color}20`, border: `1.5px solid ${task.color}50` }}
        >
          {task.emoji}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-white/90 truncate">{task.name}</div>
          {stats && (stats.completedPomodoros > 0 || stats.interruptionCount > 0) ? (
            <div className="text-[11px] text-white/40 mt-0.5">
              <span className="text-tomato-500 font-medium">{stats.completedPomodoros}</span> 🍅
              <span className="mx-1">·</span>
              {stats.totalFocusMinutes} 分钟
              {stats.interruptionCount > 0 && (
                <>
                  <span className="mx-1">·</span>
                  <span className="text-amber-500">{stats.interruptionCount} 打断</span>
                </>
              )}
            </div>
          ) : (
            <div className="text-[11px] text-white/30 mt-0.5">今日暂无记录</div>
          )}
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleEdit(task)
            }}
            className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition"
            title="编辑"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleArchiveTask(task.id)
            }}
            className="p-2 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition"
            title={task.archived ? '取消归档' : '归档'}
          >
            {task.archived ? <ArchiveRestore size={14} /> : <Archive size={14} />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              if (confirm(`确定删除任务「${task.name}」吗？历史记录将保留但不再关联。`)) {
                removeTask(task.id)
              }
            }}
            className="p-2 rounded-lg hover:bg-tomato-500/20 text-white/50 hover:text-tomato-500 transition"
            title="删除"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className={`rounded-3xl bg-gradient-to-br from-ink-800 to-ink-800/60 border border-white/5 ${compact ? 'p-5 md:p-6' : 'p-6 md:p-8'}`}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base md:text-lg font-bold text-white flex items-center gap-2">
            📋 专注任务
          </h2>
          <p className="text-xs text-white/40 mt-0.5">选择一个任务，开始你的番茄</p>
        </div>
        <button
          onClick={handleAdd}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium text-white bg-tomato-500 hover:bg-tomato-600 transition shadow-lg shadow-tomato-500/20 hover:-translate-y-0.5"
        >
          <Plus size={15} />
          新建
        </button>
      </div>

      {activeTasks.length === 0 ? (
        <div className="py-6 text-center rounded-2xl bg-white/[0.02] border border-dashed border-white/10">
          <div className="text-3xl mb-2">🎯</div>
          <p className="text-sm text-white/50 mb-3">还没有任务，创建第一个吧！</p>
          <button
            onClick={handleAdd}
            className="text-sm text-tomato-500 hover:text-tomato-600 font-medium"
          >
            + 新建任务
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {activeTasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </div>
      )}

      {archivedTasks.length > 0 && (
        <div className="mt-5">
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="text-xs text-white/40 hover:text-white/60 flex items-center gap-1.5"
          >
            <Archive size={12} />
            已归档 ({archivedTasks.length})
            <span className="transition-transform" style={{ transform: showArchived ? 'rotate(180deg)' : '' }}>
              ▾
            </span>
          </button>
          {showArchived && (
            <div className="mt-3 space-y-2 opacity-70">
              {archivedTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      )}

      <TaskModal
        open={showModal}
        task={editingTask}
        onClose={() => {
          setShowModal(false)
          setEditingTask(null)
        }}
        onSave={handleSave}
      />
    </div>
  )
}
