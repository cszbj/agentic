"use client"
import { useState } from "react"
import { CheckCircle2, Circle, Loader2, Clock, ChevronRight, ChevronDown, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface Step {
  id: string
  desc: string
  tool: string
  deps: string[]
  status?: "pending" | "running" | "done" | "error"
}

interface StepTimelineProps {
  steps: Step[]
  stepResults: Record<string, string>
}

const TOOL_ICONS: Record<string, string> = {
  search_web: "🔍",
  deep_search: "🔬",
  generate_report: "📝",
  code: "💻",
  fetch: "🌐",
  default: "⚙️",
}

function StepItem({ step, index, isDone, hasError, result }: {
  step: Step
  index: number
  isDone: boolean
  hasError: boolean
  result?: string
}) {
  const [expanded, setExpanded] = useState(false)
  const icon = TOOL_ICONS[step.tool] || TOOL_ICONS.default

  return (
    <div className="relative animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
      {/* 连接线 */}
      {index < 999 && (
        <div className="absolute left-[17px] top-10 w-0.5 h-6 bg-gradient-to-b from-[var(--border)] to-[var(--border)]" />
      )}

      <div className="flex gap-3">
        {/* 状态图标 */}
        <div className={cn(
          "shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-[14px] transition-all duration-300",
          hasError
            ? "bg-[var(--error)]/10 text-[var(--error)]"
            : isDone
            ? "bg-[var(--success)]/10 text-[var(--success)]"
            : "bg-[var(--primary)]/10 text-[var(--primary)]"
        )}>
          {hasError ? (
            <AlertCircle size={14} />
          ) : isDone ? (
            <CheckCircle2 size={14} />
          ) : (
            <Loader2 size={14} className="animate-spin" />
          )}
        </div>

        {/* 内容 */}
        <div className="flex-1 min-w-0 pb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">{step.id}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--elevated)] text-[var(--text-muted)]">{icon} {step.tool}</span>
          </div>
          <div className={cn(
            "text-[13px] leading-relaxed transition-colors",
            isDone ? "text-[var(--text-secondary)]" : "text-[var(--text)]"
          )}>
            {step.desc}
          </div>

          {/* 结果预览 */}
          {result && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 flex items-center gap-1.5 text-[11px] text-[var(--primary)] hover:text-[var(--primary-hover)] transition-colors"
            >
              {expanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              {expanded ? "收起结果" : "查看结果"}
            </button>
          )}
          {result && expanded && (
            <div className="mt-2 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[12px] text-[var(--text-secondary)] max-h-48 overflow-y-auto">
              <pre className="whitespace-pre-wrap font-mono leading-relaxed">{result.slice(0, 500)}{result.length > 500 ? "..." : ""}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function StepTimeline({ steps, stepResults }: StepTimelineProps) {
  if (!steps || steps.length === 0) return null

  return (
    <div>
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[var(--border)]">
        <Clock size={13} className="text-[var(--primary)]" />
        <span className="text-[12px] font-medium text-[var(--text)]">执行计划</span>
        <span className="text-[11px] text-[var(--text-muted)]">({steps.length} 步)</span>
      </div>

      <div className="space-y-1">
        {steps.map((step, i) => (
          <StepItem
            key={step.id}
            step={step}
            index={i}
            isDone={step.status === "done"}
            hasError={step.status === "error"}
            result={stepResults[step.id]}
          />
        ))}
      </div>
    </div>
  )
}
