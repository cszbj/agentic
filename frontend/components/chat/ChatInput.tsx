"use client"
import { useState, useRef, KeyboardEvent } from "react"
import { Send, Square, Paperclip, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const MODES=[
  {v:"auto",l:"自动",d:"系统自动判断"},
  {v:"react",l:"快速",d:"快速响应模式"},
  {v:"plan_execute",l:"深度",d:"多步骤深度分析"},
]
const SUGS=[
  "对比分析 LangGraph 和 CrewAI 的架构差异，生成报告",
  "搜索 2025 年 AI Agent 发展趋势并总结",
  "帮我写一段 Python 代码计算斐波那契数列",
  "深入研究大模型 RAG 技术的最新进展",
]

export function ChatInput({onSend,onStop,streaming,showSugs=false}:
  {onSend:(q:string,m:string)=>void;onStop:()=>void;streaming:boolean;showSugs?:boolean}) {
  const [q,setQ]=useState(""); const [mode,setMode]=useState("auto"); const [mo,setMo]=useState(false)
  const ref=useRef<HTMLTextAreaElement>(null)
  const sel=MODES.find(m=>m.v===mode)||MODES[0]
  const send=()=>{ if(!q.trim()||streaming) return; onSend(q.trim(),mode); setQ(""); if(ref.current) ref.current.style.height="auto" }
  const kd=(e:KeyboardEvent<HTMLTextAreaElement>)=>{ if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()} }
  const inp=()=>{ const el=ref.current; if(!el) return; el.style.height="auto"; el.style.height=Math.min(el.scrollHeight,200)+"px" }
  return <div className="px-4 pb-4 pt-2">
    {showSugs&&<div className="grid grid-cols-2 gap-2 mb-4 max-w-[720px] mx-auto">
      {SUGS.map((s,i)=><button key={i} onClick={()=>setQ(s)}
        className="text-left px-3 py-2.5 rounded-xl border border-[#2a2a2a] bg-[#111] hover:bg-[#1a1a1a] hover:border-[#333] text-[13px] text-[#9a9a9a] hover:text-[#e8e8e8] leading-snug">
        {s}</button>)}
    </div>}
    <div className="max-w-[720px] mx-auto">
      <div className="flex flex-col rounded-2xl border border-[#2a2a2a] bg-[#161616] hover:border-[#333] focus-within:border-[#444]">
        <textarea ref={ref} value={q} onChange={e=>{setQ(e.target.value);inp()}} onKeyDown={kd}
          placeholder="输入问题或任务，Enter 发送，Shift+Enter 换行..." disabled={streaming} rows={1}
          className="w-full bg-transparent resize-none outline-none px-4 pt-4 pb-2 text-[14px] text-[#e8e8e8] placeholder:text-[#444] disabled:opacity-50 min-h-[52px] max-h-[200px]"/>
        <div className="flex items-center justify-between px-3 pb-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <button onClick={()=>setMo(!mo)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[12px] text-[#9a9a9a] hover:text-[#e8e8e8] hover:bg-[#252525] border border-[#2a2a2a]">
                <span>{sel.l}</span><ChevronDown size={11} className={cn("transition-transform",mo&&"rotate-180")}/>
              </button>
              {mo&&<div className="absolute bottom-full left-0 mb-1 w-44 rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] shadow-xl overflow-hidden z-50">
                {MODES.map(m=><button key={m.v} onClick={()=>{setMode(m.v);setMo(false)}}
                  className={cn("w-full flex flex-col px-3 py-2.5 text-left hover:bg-[#252525]",mode===m.v&&"bg-[#252525]")}>
                  <span className={cn("text-[13px]",mode===m.v?"text-blue-400":"text-[#e8e8e8]")}>{m.l}</span>
                  <span className="text-[11px] text-[#606060]">{m.d}</span>
                </button>)}
              </div>}
            </div>
            <button className="p-1.5 rounded-lg text-[#444] hover:text-[#9a9a9a] hover:bg-[#252525]" title="上传文件">
              <Paperclip size={14}/>
            </button>
          </div>
          <div className="flex items-center gap-2">
            {q.length>0&&<span className="text-[11px] text-[#444]">{q.length}</span>}
            {streaming
              ?<button onClick={onStop} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#252525] hover:bg-[#333] text-[#9a9a9a] text-[12px] border border-[#333]">
                <Square size={11}/>停止</button>
              :<button onClick={send} disabled={!q.trim()}
                className={cn("flex items-center justify-center w-8 h-8 rounded-lg",
                  q.trim()?"bg-blue-600 hover:bg-blue-500 text-white":"bg-[#252525] text-[#444] cursor-not-allowed")}>
                <Send size={14}/></button>}
          </div>
        </div>
      </div>
      <p className="text-center text-[11px] text-[#444] mt-2">Enter 发送 · Shift+Enter 换行</p>
    </div>
  </div>
}
