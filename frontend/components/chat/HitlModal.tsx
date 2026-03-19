"use client"
import { useState } from "react"
import { PlanStep } from "@/types"
import { cn } from "@/lib/utils"
import { CheckCircle2, XCircle, Edit2 } from "lucide-react"

export function HitlModal({
  steps,
  sessionId,
  onApprove,
  onCancel,
}: {
  steps: PlanStep[]
  sessionId: string
  onApprove: (steps: PlanStep[]) => void
  onCancel: () => void
}) {
  const [editedSteps, setEditedSteps] = useState(steps)
  const [loading, setLoading] = useState(false)

  const handleApprove = async () => {
    setLoading(true)
    try {
      await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/interrupt/${sessionId}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ approved: true }),
        }
      )
      onApprove(editedSteps)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center
                    justify-center z-50 p-4">
      <div className="bg-[#1a1a1a] border border-[#333] rounded-2xl
                      w-full max-w-lg shadow-2xl">
        <div className="px-5 py-4 border-b border-[#2a2a2a]">
          <h3 className="text-[15px] font-semibold text-[#e8e8e8]">
            确认执行计划
          </h3>
          <p className="text-[12px] text-[#606060] mt-1">
            以下步骤将被执行，你可以修改描述后再确认
          </p>
        </div>
        <div className="px-5 py-4 space-y-2 max-h-64 overflow-y-auto">
          {editedSteps.map((step, i) => (
            <div key={step.id}
                 className="flex items-start gap-3 p-3 rounded-lg
                            border border-[#2a2a2a] bg-[#111]">
              <span className="text-[11px] text-[#606060] mt-1 shrink-0">
                {step.id}
              </span>
              <input
                value={step.desc}
                onChange={(e) => {
                  const s = [...editedSteps]
                  s[i] = { ...s[i], desc: e.target.value }
                  setEditedSteps(s)
                }}
                className="flex-1 bg-transparent text-[13px]
                           text-[#e8e8e8] outline-none"
              />
              <span className="text-[11px] text-[#606060] shrink-0">
                {step.tool}
              </span>
            </div>
          ))}
        </div>
        <div className="px-5 py-4 border-t border-[#2a2a2a]
                        flex items-center justify-end gap-3">
          <button
            onClick={onCancel}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg
                       text-[13px] text-[#9a9a9a] hover:text-[#e8e8e8]
                       hover:bg-[#252525] border border-[#333]">
            <XCircle size={14}/> 取消任务
          </button>
          <button
            onClick={handleApprove}
            disabled={loading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg
                       text-[13px] bg-blue-600 hover:bg-blue-500
                       text-white disabled:opacity-50">
            <CheckCircle2 size={14}/>
            {loading ? "提交中..." : "确认执行"}
          </button>
        </div>
      </div>
    </div>
  )
}
