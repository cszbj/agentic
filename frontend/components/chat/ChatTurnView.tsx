"use client"
import { useState } from "react"
import { ChatTurn } from "@/types"
import { StepTimeline } from "./StepTimeline"
import { Bot, ChevronDown, ChevronRight, Copy, Check, Zap, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

function CopyBtn({text}:{text:string}) {
  const [ok,setOk]=useState(false)
  return <button onClick={async()=>{await navigator.clipboard.writeText(text);setOk(true);setTimeout(()=>setOk(false),2000)}}
    className="p-1.5 rounded hover:bg-[#252525] text-[#606060] hover:text-[#9a9a9a]">
    {ok?<Check size={13} className="text-green-500"/>:<Copy size={13}/>}
  </button>
}

function Logs({logs}:{logs:string[]}) {
  const [open,setOpen]=useState(false)
  if(!logs.length) return null
  return <div className="mb-3">
    <button onClick={()=>setOpen(!open)} className="flex items-center gap-1.5 text-[12px] text-[#606060] hover:text-[#9a9a9a]">
      {open?<ChevronDown size={12}/>:<ChevronRight size={12}/>}
      <span>执行日志</span><span className="text-[#444]">({logs.length}条)</span>
    </button>
    {open&&<div className="mt-2 space-y-1 pl-3 border-l border-[#2a2a2a]">
      {logs.map((l,i)=><div key={i} className="text-[12px] text-[#606060]">
        <span className="text-[#444] mr-2">{String(i+1).padStart(2,"0")}</span>{l}
      </div>)}
    </div>}
  </div>
}

function EvalBadge({score,feedback}:{score:number;feedback?:string}) {
  const pct=Math.round(score*100)
  const cls=score>=0.8?"text-green-400 bg-green-500/10 border-green-500/20":
            score>=0.6?"text-amber-400 bg-amber-500/10 border-amber-500/20":
                       "text-red-400 bg-red-500/10 border-red-500/20"
  return <div className={cn("inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[12px]",cls)}>
    <BarChart3 size={11}/><span>质量评分 {pct}分</span>
    {feedback&&<span className="opacity-60 ml-1">{feedback}</span>}
  </div>
}

export function ChatTurnView({turn}:{turn:ChatTurn}) {
  const text=turn.answerTokens.join("")||turn.finalAnswer
  const streaming=turn.status==="streaming"
  return <div className="mb-8">
    <div className="flex justify-end mb-5">
      <div className="max-w-[75%] bg-[#1e1e1e] border border-[#2a2a2a] rounded-2xl rounded-tr-sm px-4 py-3 text-[14px] text-[#e8e8e8] leading-relaxed">
        {turn.query}
      </div>
    </div>
    <div className="flex gap-3">
      <div className="shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center mt-0.5">
        <Bot size={15} className="text-white"/>
      </div>
      <div className="flex-1 min-w-0">
        {turn.route&&<div className="mb-3">
          <span className={cn("inline-flex items-center gap-1.5 text-[11px] px-2 py-0.5 rounded-full border",
            turn.route==="plan_execute"?"text-purple-400 border-purple-500/30 bg-purple-500/5":
                                        "text-blue-400 border-blue-500/30 bg-blue-500/5")}>
            <Zap size={10}/>{turn.route==="plan_execute"?"深度分析模式":"快速响应模式"}
          </span>
        </div>}
        {turn.plan&&turn.plan.length>0&&<div className="mb-4 p-4 rounded-xl border border-[#2a2a2a] bg-[#111]">
          <StepTimeline steps={turn.plan} stepResults={turn.stepResults||{}}/>
        </div>}
        {!turn.plan?.length&&turn.thinkingLog.length>0&&<div className="mb-4 p-3 rounded-xl border border-[#2a2a2a] bg-[#111]">
          <Logs logs={turn.thinkingLog}/>
        </div>}
        {(turn.plan?.length||0)>0&&text&&<div className="flex items-center gap-2 mb-3">
          <div className="h-px flex-1 bg-[#2a2a2a]"/>
          <span className="text-[11px] text-[#606060] uppercase tracking-wider px-2">最终答案</span>
          <div className="h-px flex-1 bg-[#2a2a2a]"/>
        </div>}
        {(text||streaming)&&<div>
          <div className="prose-agent">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
            {streaming&&!text&&<span className="inline-flex items-center gap-1 text-[#606060]">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0ms]"/>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:150ms]"/>
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]"/>
            </span>}
            {streaming&&text&&<span className="inline-block w-0.5 h-4 bg-blue-400 cursor-blink ml-0.5 align-text-bottom"/>}
          </div>
          {turn.status==="done"&&<div className="flex items-center justify-between mt-4 pt-3 border-t border-[#1e1e1e]">
            <div className="flex items-center gap-3">
              {turn.evalScore!=null&&<EvalBadge score={turn.evalScore} feedback={turn.evalFeedback}/>}
              {turn.reflection&&<span className="text-[11px] text-[#606060] italic">↻ 经过优化</span>}
            </div>
            <div className="flex items-center gap-2">
              {turn.tokenUsage&&<span className="text-[11px] text-[#444]">
                {(turn.tokenUsage.input+turn.tokenUsage.output).toLocaleString()} tokens
                {turn.costUsd?` · $${turn.costUsd.toFixed(4)}`:""}
                {turn.endTime&&turn.startTime?` · ${((turn.endTime-turn.startTime)/1000).toFixed(1)}s`:""}
              </span>}
              <CopyBtn text={text}/>
            </div>
          </div>}
        </div>}
      </div>
    </div>
  </div>
}
