"use client"
import { useState } from "react"
import { useStore } from "@/lib/store"
import { PlusIcon, MessageSquare, ChevronLeft, ChevronRight, Cpu } from "lucide-react"
import { cn } from "@/lib/utils"
export function AppSidebar({ onNew, onSelect, current }:
  { onNew:()=>void; onSelect:(id:string)=>void; current:string|null }) {
  const [col, setCol] = useState(false)
  const { turns } = useStore()
  const sessions = Object.entries(turns)
    .map(([id,ts]) => ({ id, title:ts[0]?.query?.slice(0,28)||"新对话",
      count:ts.length, time:ts[ts.length-1]?.startTime||0 }))
    .sort((a,b)=>b.time-a.time)
  return (
    <div className={cn("flex flex-col h-full border-r border-[#2a2a2a] bg-[#111] transition-all duration-200 shrink-0",
        col?"w-14":"w-[260px]")}>
      <div className="flex items-center justify-between px-3 py-4 border-b border-[#2a2a2a]">
        {!col && <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center">
            <Cpu size={14} className="text-white"/>
          </div>
          <span className="text-[13px] font-semibold text-[#e8e8e8]">JoyAgent-LG</span>
        </div>}
        {col && <div className="w-7 h-7 rounded-lg bg-blue-600 mx-auto flex items-center justify-center">
          <Cpu size={14} className="text-white"/>
        </div>}
        <button onClick={()=>setCol(!col)}
          className="p-1 rounded hover:bg-[#252525] text-[#606060] hover:text-[#9a9a9a]">
          {col?<ChevronRight size={14}/>:<ChevronLeft size={14}/>}
        </button>
      </div>
      <div className="px-2 py-3">
        <button onClick={onNew} className={cn(
          "flex items-center gap-2 w-full rounded-lg px-3 py-2.5",
          "bg-blue-600/10 hover:bg-blue-600/20 border border-blue-600/20",
          "text-blue-400 hover:text-blue-300 text-[13px]",
          col&&"justify-center px-0")}>
          <PlusIcon size={15}/>{!col&&<span>新建对话</span>}
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {!col&&sessions.length>0&&<div className="px-1 py-1 text-[11px] text-[#606060] uppercase tracking-wider">历史对话</div>}
        {sessions.map(s=>(
          <button key={s.id} onClick={()=>onSelect(s.id)}
            className={cn("w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] text-left group",
              current===s.id?"bg-[#252525] text-[#e8e8e8]":"text-[#9a9a9a] hover:bg-[#1e1e1e] hover:text-[#e8e8e8]",
              col&&"justify-center px-0")}>
            <MessageSquare size={14} className="shrink-0 opacity-60"/>
            {!col&&<><span className="flex-1 truncate">{s.title}</span>
              <span className="text-[11px] text-[#606060] opacity-0 group-hover:opacity-100">{s.count}轮</span></>}
          </button>))}
      </div>
      {!col&&<div className="px-3 py-3 border-t border-[#2a2a2a] text-[11px] text-[#606060]">
        基于 LangGraph · GLM</div>}
    </div>
  )
}
