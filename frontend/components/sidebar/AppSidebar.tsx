"use client"
import { useState } from "react"
import { useStore } from "@/lib/store"
import { PlusIcon, MessageSquare, ChevronLeft, ChevronRight, Cpu, Trash2, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

export function AppSidebar({ onNew, onSelect, current }: {
  onNew: () => void
  onSelect: (id: string) => void
  current: string | null
}) {
  const [col, setCol] = useState(false)
  const { turns } = useStore()

  const sessions = Object.entries(turns)
    .map(([id, ts]) => ({
      id,
      title: ts[0]?.query?.slice(0, 30) || "新对话",
      count: ts.length,
      time: ts[ts.length - 1]?.startTime || 0
    }))
    .sort((a, b) => b.time - a.time)

  const formatTime = (ts: number) => {
    const diff = Date.now() - ts
    const m = Math.floor(diff / 60000)
    if (m < 1) return "刚刚"
    if (m < 60) return `${m}分钟前`
    const h = Math.floor(m / 60)
    if (h < 24) return `${h}小时前`
    return `${Math.floor(h / 24)}天前`
  }

  return (
    <div className={cn(
      "flex flex-col h-full border-r border-[var(--border)] bg-[var(--surface)] transition-all duration-300 ease-out shrink-0 shadow-[2px_0_12px_rgba(0,0,0,0.15)]",
      col ? "w-16" : "w-[280px]"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-[var(--border)]">
        {!col && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center shadow-lg shadow-[var(--primary-glow)]">
              <Cpu size={16} className="text-white" />
            </div>
            <div>
              <div className="text-[14px] font-bold text-[var(--text)]">JoyAgent-LG</div>
              <div className="text-[10px] text-[var(--text-muted)]">LangGraph Agent</div>
            </div>
          </div>
        )}
        {col && (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] mx-auto flex items-center justify-center shadow-lg shadow-[var(--primary-glow)]">
            <Cpu size={16} className="text-white" />
          </div>
        )}
        <button
          onClick={() => setCol(!col)}
          className="p-2 rounded-lg hover:bg-[var(--elevated)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-all duration-200"
        >
          {col ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* New Chat Button */}
      <div className="px-3 py-4">
        <button
          onClick={onNew}
          className={cn(
            "flex items-center gap-3 w-full rounded-xl px-4 py-3 transition-all duration-200",
            "bg-gradient-to-r from-[var(--primary)] to-[var(--accent)] text-white shadow-lg shadow-[var(--primary-glow)]",
            "hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]",
            col && "justify-center px-0"
          )}
        >
          <PlusIcon size={18} />
          {!col && <span className="text-[13px] font-medium">新建对话</span>}
        </button>
      </div>

      {/* Session List */}
      <div className="flex-1 overflow-y-auto px-3 space-y-1">
        {!col && sessions.length > 0 && (
          <div className="px-2 py-2 text-[11px] text-[var(--text-muted)] uppercase tracking-wider flex items-center gap-2">
            <MessageSquare size={11} />
            历史对话
          </div>
        )}

        {sessions.map((s, i) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-3 rounded-xl text-[13px] text-left group transition-all duration-200",
              current === s.id
                ? "bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/20"
                : "text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text)] border border-transparent",
              col && "justify-center px-0"
            )}
            style={{ animationDelay: `${i * 30}ms` }}
          >
            <MessageSquare size={15} className={cn("shrink-0", current === s.id ? "text-[var(--primary)]" : "text-[var(--text-muted)]")} />
            {!col && (
              <>
                <div className="flex-1 min-w-0">
                  <div className="truncate text-[13px] font-medium">{s.title}</div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[10px] text-[var(--text-muted)]">{s.count}条</span>
                    <span className="text-[10px] text-[var(--text-muted)]">·</span>
                    <span className="text-[10px] text-[var(--text-muted)]">{formatTime(s.time)}</span>
                  </div>
                </div>
              </>
            )}
          </button>
        ))}

        {sessions.length === 0 && !col && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-[var(--elevated)] flex items-center justify-center mb-3">
              <Sparkles size={20} className="text-[var(--text-muted)]" />
            </div>
            <div className="text-[12px] text-[var(--text-muted)]">开始你的第一次对话</div>
          </div>
        )}
      </div>

      {/* Footer */}
      {!col && (
        <div className="px-4 py-4 border-t border-[var(--border)]">
          <div className="text-[11px] text-[var(--text-muted)] text-center">
            基于 LangGraph · GLM-4
          </div>
        </div>
      )}
    </div>
  )
}
