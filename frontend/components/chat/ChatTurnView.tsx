"use client"
import { useState } from "react"
import { ChatTurn } from "@/types"
import { StepTimeline } from "./StepTimeline"
import { HitlModal } from "./HitlModal"
import { Bot, ChevronDown, ChevronRight, Copy, Check, Zap, BarChart3, Clock, Coins, MessageSquare } from "lucide-react"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

function CopyBtn({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button
      onClick={async () => {
        await navigator.clipboard.writeText(text)
        setOk(true)
        setTimeout(() => setOk(false), 2000)
      }}
      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-[var(--elevated)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-all duration-200"
    >
      {ok ? (
        <>
          <Check size={13} className="text-[var(--success)]" />
          <span className="text-[11px] text-[var(--success)]">已复制</span>
        </>
      ) : (
        <>
          <Copy size={13} />
          <span className="text-[11px]">复制</span>
        </>
      )}
    </button>
  )
}

function Logs({ logs }: { logs: string[] }) {
  const [open, setOpen] = useState(false)
  if (!logs.length) return null
  return (
    <div className="mb-3">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-[12px] text-[var(--text-muted)] hover:text-[var(--primary)] transition-colors"
      >
        {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        <MessageSquare size={11} />
        <span>执行日志</span>
        <span className="px-1.5 py-0.5 rounded-full bg-[var(--elevated)] text-[10px]">{logs.length}条</span>
      </button>
      {open && (
        <div className="mt-2 space-y-1.5 pl-4 border-l-2 border-[var(--primary)]/20">
          {logs.map((l, i) => (
            <div key={i} className="text-[12px] text-[var(--text-muted)] animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
              <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--elevated)] text-[10px] text-[var(--text-muted)] mr-2">{String(i + 1).padStart(2, "0")}</span>
              {l}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EvalBadge({ score, feedback }: { score: number; feedback?: string }) {
  const pct = Math.round(score * 100)
  const cls = score >= 0.8
    ? "text-[var(--success)] bg-[var(--success)]/10 border-[var(--success)]/20"
    : score >= 0.6
    ? "text-[var(--warning)] bg-[var(--warning)]/10 border-[var(--warning)]/20"
    : "text-[var(--error)] bg-[var(--error)]/10 border-[var(--error)]/20"
  return (
    <div className={cn("inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-[12px] animate-fade-in", cls)}>
      <BarChart3 size={11} />
      <span>质量评分 {pct}分</span>
      {feedback && <span className="opacity-70 ml-1">{feedback}</span>}
    </div>
  )
}

function ModeTag({ mode }: { mode: string }) {
  const isPlan = mode === "plan_execute"
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full border animate-fade-in",
      isPlan
        ? "text-[var(--accent)] border-[var(--accent)]/30 bg-[var(--accent)]/5"
        : "text-[var(--primary)] border-[var(--primary)]/30 bg-[var(--primary)]/5"
    )}>
      <Zap size={10} />
      {isPlan ? "深度分析模式" : "快速响应模式"}
    </span>
  )
}

export function ChatTurnView({ turn, sessionId }: { turn: ChatTurn; sessionId: string }) {
  const [showHitl, setShowHitl] = useState(false)
  const text = turn.answerTokens.join("") || turn.finalAnswer
  const streaming = turn.status === "streaming"

  return (
    <div className="mb-10 animate-slide-up">
      {showHitl && turn.plan && (
        <HitlModal
          steps={turn.plan}
          sessionId={sessionId}
          onApprove={(steps) => setShowHitl(false)}
          onCancel={() => setShowHitl(false)}
        />
      )}

      {/* 用户消息 */}
      <div className="flex justify-end mb-6">
        <div className="max-w-[75%] bg-gradient-to-br from-[var(--primary)]/20 to-[var(--accent)]/10 border border-[var(--primary)]/20 rounded-2xl rounded-tr-sm px-5 py-3.5 text-[14px] text-[var(--text)] leading-relaxed shadow-lg shadow-[var(--primary)]/5">
          {turn.query}
        </div>
      </div>

      {/* AI 响应 */}
      <div className="flex gap-4">
        {/* AI 头像 */}
        <div className="shrink-0 w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] flex items-center justify-center mt-0.5 shadow-lg shadow-[var(--primary)]/20 animate-pulse-glow">
          <Bot size={18} className="text-white" />
        </div>

        <div className="flex-1 min-w-0">
          {/* 模式标签 */}
          {turn.route && (
            <div className="mb-4 flex items-center gap-2">
              <ModeTag mode={turn.route} />
              {streaming && (
                <span className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                  <span className="flex gap-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "300ms" }} />
                  </span>
                  生成中...
                </span>
              )}
            </div>
          )}

          {/* 计划时间线 */}
          {turn.plan && turn.plan.length > 0 && (
            <div className="mb-5 p-5 rounded-2xl border border-[var(--border)] bg-gradient-to-br from-[var(--surface)] to-[var(--elevated)] shadow-lg">
              <StepTimeline steps={turn.plan} stepResults={turn.stepResults || {}} />
            </div>
          )}

          {/* ReAct 执行日志 */}
          {!turn.plan?.length && turn.thinkingLog.length > 0 && (
            <div className="mb-5 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
              <Logs logs={turn.thinkingLog} />
            </div>
          )}

          {/* 流式过程中的评估/反思进度，避免长时间只显示「思考中」 */}
          {streaming && (turn.evalScore != null || turn.reflection) && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {turn.evalScore != null && <EvalBadge score={turn.evalScore} feedback={turn.evalFeedback} />}
              {turn.reflection && (
                <span className="text-[11px] text-[var(--text-muted)] italic flex items-center gap-1">
                  <span className="text-[var(--accent)]">↻</span> 正在根据反馈优化答案...
                </span>
              )}
            </div>
          )}

          {/* 分隔线 */}
          {(turn.plan?.length || 0) > 0 && text && (
            <div className="flex items-center gap-3 my-5">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
              <span className="text-[11px] text-[var(--text-muted)] uppercase tracking-widest px-3 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)]">
                最终答案
              </span>
              <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[var(--border)] to-transparent" />
            </div>
          )}

          {/* 答案内容 */}
          {(text || streaming || (turn.status === "done" && (turn.evalScore != null || turn.evalFeedback))) && (
            <div>
              <div className="prose-agent">
                {text ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
                ) : turn.status === "done" ? (
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)]/80 px-4 py-4 text-[13px] text-[var(--text-muted)]">
                    <p className="mb-2">未生成最终答案（可能因评估未通过或已达重试上限）。</p>
                    {turn.evalFeedback && (
                      <p className="text-[12px] opacity-90">最后评估反馈：{turn.evalFeedback}</p>
                    )}
                  </div>
                ) : null}
                {streaming && !text && (
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                    <span className="flex gap-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "0ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "150ms" }} />
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--primary)] animate-dot-bounce" style={{ animationDelay: "300ms" }} />
                    </span>
                    思考中...
                  </span>
                )}
                {streaming && text && <span className="streaming-cursor" />}
              </div>

              {/* 完成后的底部信息 */}
              {turn.status === "done" && (
                <div className="flex items-center justify-between mt-5 pt-4 border-t border-[var(--border)] bg-[var(--surface)]/50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    {turn.evalScore != null && <EvalBadge score={turn.evalScore} feedback={turn.evalFeedback} />}
                    {turn.reflection && (
                      <span className="text-[11px] text-[var(--text-muted)] italic flex items-center gap-1">
                        <span className="text-[var(--accent)]">↻</span> 经过优化
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* 统计信息 */}
                    {turn.tokenUsage && (
                      <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                        {turn.costUsd && (
                          <span className="flex items-center gap-1">
                            <Coins size={10} />
                            ${turn.costUsd.toFixed(4)}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <MessageSquare size={10} />
                          {(turn.tokenUsage.input + turn.tokenUsage.output).toLocaleString()} tokens
                        </span>
                        {turn.endTime && turn.startTime && (
                          <span className="flex items-center gap-1">
                            <Clock size={10} />
                            {((turn.endTime - turn.startTime) / 1000).toFixed(1)}s
                          </span>
                        )}
                      </div>
                    )}
                    {text ? <CopyBtn text={text} /> : null}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
