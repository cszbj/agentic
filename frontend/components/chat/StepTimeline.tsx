"use client"
import { useState } from "react"
import { ChevronDown, ChevronRight, Search, Code, FileText, Globe, Zap, CheckCircle2, XCircle, Loader2 } from "lucide-react"
import { PlanStep } from "@/types"
import { cn } from "@/lib/utils"

const TOOL_META: Record<string,{icon:React.ReactNode;label:string;color:string}> = {
  search_web:     {icon:<Search size={12}/>,    label:"网络搜索", color:"text-blue-400"},
  deep_search:    {icon:<Search size={12}/>,    label:"深度调研", color:"text-purple-400"},
  fetch_page:     {icon:<Globe size={12}/>,     label:"抓取页面", color:"text-cyan-400"},
  execute_python: {icon:<Code size={12}/>,      label:"执行代码", color:"text-green-400"},
  generate_report:{icon:<FileText size={12}/>,  label:"生成报告", color:"text-pink-400"},
  read_file:      {icon:<FileText size={12}/>,  label:"读取文件", color:"text-orange-400"},
}

function Node({step,isLast,result}:{step:PlanStep;isLast:boolean;result?:string}) {
  const [open,setOpen]=useState(false)
  const m=TOOL_META[step.tool]||{icon:<Zap size={12}/>,label:step.tool,color:"text-gray-400"}
  const Icon=()=>{
    if(step.status==="done") return <CheckCircle2 size={14} className="text-green-500 shrink-0"/>
    if(step.status==="failed") return <XCircle size={14} className="text-red-500 shrink-0"/>
    if(step.status==="running") return (
      <div className="w-3 h-3 rounded-full bg-blue-500 step-running shrink-0 flex items-center justify-center">
        <div className="w-1.5 h-1.5 rounded-full bg-blue-300 animate-pulse"/>
      </div>)
    return <div className="w-3 h-3 rounded-full border-2 border-[#444] shrink-0"/>
  }
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="mt-0.5"><Icon/></div>
        {!isLast&&<div className={cn("w-px flex-1 mt-1.5 min-h-[24px]",
          step.status==="done"?"bg-green-500/30":step.status==="running"?"bg-blue-500/30":"bg-[#2a2a2a]")}/>}
      </div>
      <div className={cn("flex-1 pb-4",isLast&&"pb-1")}>
        <button onClick={()=>step.status!=="pending"&&setOpen(!open)}
          className={cn("flex items-center gap-2 w-full text-left",
            step.status!=="pending"?"cursor-pointer hover:opacity-80":"cursor-default")}>
          <span className={cn("shrink-0",m.color)}>{m.icon}</span>
          <span className={cn("text-[13px] flex-1 leading-snug",
            step.status==="done"?"text-[#e8e8e8]":step.status==="running"?"text-blue-300":
            step.status==="failed"?"text-red-400":"text-[#606060]")}>{step.desc}</span>
          <span className={cn("text-[11px] px-1.5 py-0.5 rounded shrink-0",m.color,"opacity-60")}>{m.label}</span>
          {step.status!=="pending"&&result&&(open?<ChevronDown size={12} className="text-[#606060]"/>:<ChevronRight size={12} className="text-[#606060]"/>)}
        </button>
        {open&&result&&(
          <div className="mt-2 rounded-lg border border-[#2a2a2a] bg-[#111] p-3 text-[12px] text-[#9a9a9a] max-h-48 overflow-y-auto">
            <pre className="whitespace-pre-wrap font-sans break-words">
              {result.length>800?result.slice(0,800)+"\n...(已截断)":result}
            </pre>
          </div>)}
      </div>
    </div>)
}

export function StepTimeline({steps,stepResults}:{steps:PlanStep[];stepResults:Record<string,string>}) {
  if(!steps.length) return null
  const done=steps.filter(s=>s.status==="done").length
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[12px] text-[#606060] font-medium uppercase tracking-wider">执行计划</span>
        <span className="text-[11px] text-[#444]">{done}/{steps.length}</span>
        {done<steps.length&&<Loader2 size={11} className="text-blue-500 animate-spin"/>}
      </div>
      <div className="pl-1">
        {steps.map((s,i)=><Node key={s.id} step={s} isLast={i===steps.length-1} result={stepResults[s.id]}/>)}
      </div>
    </div>)
}
