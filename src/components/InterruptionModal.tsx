import { useCallback, useState } from 'react'
import { X } from 'lucide-react'
import { INTERRUPTION_REASONS } from '@/types'
import type { InterruptionReasonKey } from '@/types'

interface InterruptionModalProps {
  open: boolean
  onClose: () => void
  onConfirm: (reason: InterruptionReasonKey | string, isCustom: boolean, customLabel?: string) => void
}

export function InterruptionModal({ open, onClose, onConfirm }: InterruptionModalProps) {
  const [selected, setSelected] = useState<InterruptionReasonKey | null>(null)
  const [customMode, setCustomMode] = useState(false)
  const [customText, setCustomText] = useState('')

  const handleConfirm = useCallback(() => {
    if (customMode && customText.trim()) {
      onConfirm(customText.trim(), true, customText.trim())
      reset()
    } else if (selected) {
      onConfirm(selected, false)
      reset()
    }
  }, [customMode, customText, selected, onConfirm])

  const reset = () => {
    setSelected(null)
    setCustomMode(false)
    setCustomText('')
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="w-full max-w-md rounded-3xl bg-ink-800 shadow-2xl border border-white/5 animate-breathe">
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <div>
            <h3 className="text-lg font-semibold text-white">标记打断原因</h3>
            <p className="text-sm text-white/50 mt-0.5">记录当下的干扰，让数据帮你复盘</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 rounded-xl hover:bg-white/5 text-white/60 hover:text-white transition"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 pb-4">
          <div className="grid grid-cols-3 gap-3">
            {INTERRUPTION_REASONS.map((r) => (
              <button
                key={r.key}
                onClick={() => {
                  setSelected(r.key)
                  setCustomMode(false)
                }}
                className={`group flex flex-col items-center justify-center gap-1.5 py-4 rounded-2xl border transition-all ${
                  selected === r.key && !customMode
                    ? 'border-tomato-500 bg-tomato-500/10 scale-[1.02]'
                    : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.07] hover:border-white/10'
                }`}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{r.emoji}</span>
                <span className="text-xs text-white/80">{r.label}</span>
              </button>
            ))}
          </div>

          <div className="mt-5">
            <button
              onClick={() => {
                setCustomMode(!customMode)
                setSelected(null)
              }}
              className={`w-full text-left px-4 py-3 rounded-2xl border transition ${
                customMode
                  ? 'border-tomato-500 bg-tomato-500/10'
                  : 'border-white/5 bg-white/[0.03] hover:bg-white/[0.06]'
              }`}
            >
              <span className="text-sm text-white/70">✏️ 自定义原因…</span>
            </button>
            {customMode && (
              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="例如：被同事叫去帮忙"
                className="mt-2 w-full px-4 py-3 rounded-xl bg-ink-900 border border-white/10 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-tomato-500 transition"
                autoFocus
              />
            )}
          </div>
        </div>

        <div className="flex gap-3 px-6 pb-6">
          <button
            onClick={handleClose}
            className="flex-1 py-3 rounded-2xl text-sm font-medium text-white/70 bg-white/5 hover:bg-white/10 transition"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={(!selected && !customMode) || (customMode && !customText.trim())}
            className="flex-1 py-3 rounded-2xl text-sm font-semibold text-white bg-tomato-500 hover:bg-tomato-600 transition disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-tomato-500/20"
          >
            确认打断
          </button>
        </div>
      </div>
    </div>
  )
}
