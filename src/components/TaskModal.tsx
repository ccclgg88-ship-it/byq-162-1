import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { TASK_COLORS, TASK_EMOJIS } from '@/types'
import type { Task } from '@/types'

interface TaskModalProps {
  open: boolean
  task: Task | null
  onClose: () => void
  onSave: (name: string, color: string, emoji: string) => void
}

export function TaskModal({ open, task, onClose, onSave }: TaskModalProps) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(TASK_COLORS[0])
  const [emoji, setEmoji] = useState(TASK_EMOJIS[0])

  useEffect(() => {
    if (open) {
      if (task) {
        setName(task.name)
        setColor(task.color)
        setEmoji(task.emoji)
      } else {
        setName('')
        setColor(TASK_COLORS[Math.floor(Math.random() * TASK_COLORS.length)])
        setEmoji(TASK_EMOJIS[Math.floor(Math.random() * TASK_EMOJIS.length)])
      }
    }
  }, [open, task])

  const handleSave = () => {
    if (!name.trim()) return
    onSave(name.trim(), color, emoji)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-3xl bg-ink-800 shadow-2xl border border-white/5">
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h3 className="text-lg font-semibold text-white">
            {task ? '编辑任务' : '新建任务'}
          </h3>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pb-5 space-y-5">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 shadow-lg"
              style={{ background: `${color}20`, border: `2px solid ${color}50` }}
            >
              {emoji}
            </div>
            <div className="flex-1">
              <label className="text-xs text-white/50 mb-1.5 block">任务名称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：写论文"
                className="w-full px-4 py-3 rounded-xl bg-ink-900 border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-tomato-500 transition"
                autoFocus
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-2.5 block">选择图标</label>
            <div className="grid grid-cols-10 gap-2">
              {TASK_EMOJIS.map((e) => (
                <button
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`aspect-square rounded-xl flex items-center justify-center text-xl transition-all ${
                    emoji === e
                      ? 'bg-white/15 scale-110 shadow-md'
                      : 'bg-white/[0.03] hover:bg-white/[0.08]'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-white/50 mb-2.5 block">选择颜色</label>
            <div className="grid grid-cols-8 gap-2">
              {TASK_COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`aspect-square rounded-xl transition-all ${
                    color === c ? 'scale-125 ring-2 ring-white/40 shadow-lg' : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`颜色 ${c}`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl text-sm font-medium text-white/70 bg-white/5 hover:bg-white/10 transition"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white bg-tomato-500 hover:bg-tomato-600 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-tomato-500/20"
          >
            {task ? '保存修改' : '创建任务'}
          </button>
        </div>
      </div>
    </div>
  )
}
