import { create } from "zustand"
import { ChatTurn, SSEEvent } from "@/types"

interface Store {
  turns: Record<string, ChatTurn[]>
  isStreaming: boolean
  abortController: AbortController | null
  startTurn: (sid: string, query: string) => string
  handleSSE: (sid: string, tid: string, e: SSEEvent) => void
  stop: () => void
}

export const useStore = create<Store>((set, get) => ({
  turns: {}, isStreaming: false, abortController: null,
  startTurn: (sid, query) => {
    const id = `turn-${Date.now()}`
    const t: ChatTurn = { id, query, thinkingLog: [],
      answerTokens: [], finalAnswer: "", status: "streaming", startTime: Date.now() }
    set(s => ({ turns: { ...s.turns, [sid]: [...(s.turns[sid]||[]), t] },
                isStreaming: true }))
    return id
  },
  handleSSE: (sid, tid, e) => set(s => {
    const arr = [...(s.turns[sid]||[])]
    const i = arr.findIndex(t => t.id === tid)
    if (i === -1) return s
    const t = { ...arr[i] }
    switch (e.type) {
      case "thinking": if (e.content) t.thinkingLog = [...t.thinkingLog, e.content]; break
      case "route": t.route = e.mode; break
      case "plan": if (e.steps) t.plan = e.steps.map(s=>({...s,status:"pending" as const})); break
      case "step_update":
        if (t.plan && e.step_id)
          t.plan = t.plan.map(s => s.id===e.step_id ? {...s,status:e.status||"done"} : s)
        break
      case "answer_token": if (e.token) t.answerTokens = [...t.answerTokens, e.token]; break
      case "eval": t.evalScore=e.score; t.evalFeedback=e.feedback; break
      case "reflection": t.reflection=e.content; break
      case "done":
        t.finalAnswer=t.answerTokens.join("")
        t.status="done"; t.tokenUsage=e.token_usage
        t.costUsd=e.cost_usd; t.endTime=Date.now(); break
      case "error": t.status="error"; t.finalAnswer=`错误：${e.message}`; t.endTime=Date.now(); break
      case "cancelled": t.status="cancelled"; t.endTime=Date.now(); break
    }
    arr[i] = t
    const done = ["done","error","cancelled"].includes(e.type)
    return { turns: { ...s.turns, [sid]: arr }, isStreaming: !done }
  }),
  stop: () => { get().abortController?.abort(); set({ isStreaming: false, abortController: null }) },
}))
