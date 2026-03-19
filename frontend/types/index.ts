export type SSEEventType =
  | "thinking" | "route" | "plan" | "step_update"
  | "answer_start" | "answer_token" | "eval"
  | "reflection" | "done" | "cancelled" | "error"

export interface SSEEvent {
  type: SSEEventType
  content?: string; token?: string; mode?: string
  steps?: PlanStep[]; step_id?: string
  status?: "pending" | "running" | "done" | "failed"
  score?: number; feedback?: string
  token_usage?: { input: number; output: number }
  cost_usd?: number; message?: string
}

export interface PlanStep {
  id: string; desc: string; tool: string
  deps: string[]; status: "pending" | "running" | "done" | "failed"
}

export interface ChatTurn {
  id: string; query: string; route?: string
  plan?: PlanStep[]; stepResults?: Record<string, string>
  thinkingLog: string[]
  answerTokens: string[]; finalAnswer: string
  evalScore?: number; evalFeedback?: string
  reflection?: string
  status: "streaming" | "done" | "error" | "cancelled"
  tokenUsage?: { input: number; output: number }
  costUsd?: number; startTime: number; endTime?: number
}
