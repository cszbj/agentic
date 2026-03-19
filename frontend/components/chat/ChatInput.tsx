"use client"
import { useState, useRef, KeyboardEvent } from "react"
import { Send, Square, ChevronDown, Sparkles, Zap, Brain, Paperclip } from "lucide-react"
import { cn } from "@/lib/utils"

const MODES = [
  { v: "auto", l: "智能模式", d: "系统自动判断最优模式", icon: Sparkles },
  { v: "react", l: "快速响应", d: "单轮问答，快速响应", icon: Zap },
  { v: "plan_execute", l: "深度研究", d: "多步骤深度分析与规划", icon: Brain },
]

const SUGS = [
  "对比分析 LangGraph 和 CrewAI 的架构差异，生成报告",
  "搜索 2025 年 AI Agent 发展趋势并总结",
  "帮我写一段 Python 代码计算斐波那契数列",
  "深入研究大模型 RAG 技术的最新进展",
]

export function ChatInput({ onSend, onStop, streaming, showSugs = false }: {
  onSend: (q: string, m: string) => void
  onStop: () => void
  streaming: boolean
  showSugs?: boolean
}) {
  const [q, setQ] = useState("")
  const [mode, setMode] = useState("auto")
  const [mo, setMo] = useState(false)
  const ref = useRef<HTMLTextAreaElement>(null)
  const sel = MODES.find(m => m.v === mode) || MODES[0]
  const Icon = sel.icon

  const send = () => {
    if (!q.trim() || streaming) return
    onSend(q.trim(), mode)
    setQ("")
    if (ref.current) ref.current.style.height = "auto"
  }

  const kd = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  const inp = () => {
    const el = ref.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = Math.min(el.scrollHeight, 200) + "px"
  }

  return (
    <div className="px-4 pb-4 pt-3">
      {showSugs && (
        <div className="grid grid-cols-2 gap-3 mb-4 max-w-[720px] mx-auto">
          {SUGS.map((s, i) => (
            <button
              key={i}
              onClick={() => setQ(s)}
              className="group text-left px-4 py-3.5 rounded-2xl border border-[var(--border)] bg-[var(--elevated)] hover:bg-[var(--elevated)] hover:border-[var(--primary)]/40 hover:shadow-md hover:shadow-black/20 transition-all duration-200 text-[13px] text-[var(--text-secondary)] hover:text-[var(--text)] leading-relaxed shadow-sm"
            >
              <span className="block group-hover:text-[var(--primary)] transition-colors">{s}</span>
            </button>
          ))}
        </div>
      )}

      <div className="max-w-[720px] mx-auto">
        <div className="relative rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-light)] focus-within:border-[var(--primary)]/60 focus-within:shadow-md focus-within:shadow-[var(--primary-glow)]/10 transition-all duration-200 shadow-md">
          {/* 顶部装饰条 */}
          <div className="h-0.5 rounded-t-2xl bg-gradient-to-r from-[var(--primary)] via-[var(--accent)] to-[var(--primary)] opacity-50" />
          
          <div className="flex flex-col">
            <textarea
              ref={ref}
              value={q}
              onChange={e => { setQ(e.target.value); inp() }}
              onKeyDown={kd}
              placeholder="输入问题或任务，按 Enter 发送..."
              disabled={streaming}
              rows={1}
              className="w-full bg-transparent resize-none outline-none px-4 pt-4 pb-2 text-[14px] text-[var(--text)] placeholder:text-[var(--text-muted)] disabled:opacity-50 min-h-[56px] max-h-[200px] transition-all"
            />

            <div className="flex items-center justify-between px-4 pb-3 pt-1 border-t border-[var(--border)]">
              <div className="flex items-center gap-2">
                {/* 模式选择器 */}
                <div className="relative">
                  <button
                    onClick={() => setMo(!mo)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-[12px] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--elevated)] border border-transparent hover:border-[var(--border)] transition-all duration-200"
                  >
                    <Icon size={13} className="text-[var(--primary)]" />
                    <span>{sel.l}</span>
                    <ChevronDown size={11} className={cn("transition-transform duration-200", mo && "rotate-180")} />
                  </button>
                  
                  {mo && (
                    <div className="absolute bottom-full left-0 mb-2 w-56 rounded-xl border border-[var(--border)] bg-[var(--elevated)] shadow-xl shadow-black/40 overflow-hidden z-50 animate-scale-in">
                      <div className="p-1">
                        {MODES.map(m => {
                          const MIcon = m.icon
                          return (
                            <button
                              key={m.v}
                              onClick={() => { setMode(m.v); setMo(false) }}
                              className={cn(
                                "w-full flex items-start gap-3 px-3 py-2.5 rounded-lg transition-all duration-150",
                                mode === m.v ? "bg-[var(--primary)]/10 text-[var(--primary)]" : "hover:bg-[var(--surface)]"
                              )}
                            >
                              <MIcon size={14} className="mt-0.5 shrink-0" />
                              <div className="text-left">
                                <span className={cn("block text-[13px] font-medium", mode === m.v ? "text-[var(--primary)]" : "text-[var(--text)]")}>
                                  {m.l}
                                </span>
                                <span className="block text-[11px] text-[var(--text-muted)]">{m.d}</span>
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* 文件上传按钮 */}
                <button
                  className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--elevated)] border border-transparent hover:border-[var(--border)] transition-all duration-200"
                  title="上传文件"
                >
                  <Paperclip size={14} />
                </button>
              </div>

              <div className="flex items-center gap-3">
                {/* 字符计数 */}
                {q.length > 0 && (
                  <span className="text-[11px] text-[var(--text-muted)] tabular-nums">{q.length}</span>
                )}

                {/* 发送/停止按钮 */}
                {streaming ? (
                  <button
                    onClick={onStop}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--error)]/10 hover:bg-[var(--error)]/20 text-[var(--error)] text-[12px] border border-[var(--error)]/20 hover:border-[var(--error)]/40 transition-all duration-200 btn-glow"
                  >
                    <Square size={11} />
                    <span>停止生成</span>
                  </button>
                ) : (
                  <button
                    onClick={send}
                    disabled={!q.trim()}
                    className={cn(
                      "flex items-center justify-center w-9 h-9 rounded-xl transition-all duration-200",
                      q.trim()
                        ? "bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white shadow-lg shadow-[var(--primary-glow)] hover:shadow-xl hover:scale-105 btn-glow"
                        : "bg-[var(--elevated)] text-[var(--text-muted)] cursor-not-allowed"
                    )}
                  >
                    <Send size={14} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-[var(--text-muted)] mt-2.5">
          <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--elevated)] border border-[var(--border)] text-[10px] text-[var(--text-secondary)]">Enter</kbd>
          {' '}发送 · {' '}
          <kbd className="px-1.5 py-0.5 rounded-md bg-[var(--elevated)] border border-[var(--border)] text-[10px] text-[var(--text-secondary)]">Shift+Enter</kbd>
          {' '}换行
        </p>
      </div>
    </div>
  )
}
