"use client"
import { Cpu, Zap, Search, FileText, Code } from "lucide-react"
const FEATS=[
  {icon:<Search size={16}/>,t:"深度搜索",d:"多角度网络调研"},
  {icon:<FileText size={16}/>,t:"报告生成",d:"自动整合成文档"},
  {icon:<Code size={16}/>,t:"代码执行",d:"Python沙箱运行"},
  {icon:<Zap size={16}/>,t:"智能路由",d:"自动选择最优模式"},
]
export function WelcomeScreen() {
  return <div className="flex-1 flex flex-col items-center justify-center px-4 py-16 select-none">
    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center mb-6 shadow-lg shadow-blue-500/20">
      <Cpu size={30} className="text-white"/>
    </div>
    <h1 className="text-[22px] font-semibold text-[#e8e8e8] mb-2">JoyAgent-LG</h1>
    <p className="text-[14px] text-[#606060] mb-10 text-center max-w-xs leading-relaxed">
      基于 LangGraph 的多 Agent 系统<br/>支持 ReAct · Plan &amp; Execute · Reflexion
    </p>
    <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
      {FEATS.map((f,i)=><div key={i} className="flex items-start gap-3 p-3 rounded-xl border border-[#2a2a2a] bg-[#111]">
        <div className="text-blue-400 mt-0.5 shrink-0">{f.icon}</div>
        <div>
          <div className="text-[13px] font-medium text-[#e8e8e8]">{f.t}</div>
          <div className="text-[12px] text-[#606060]">{f.d}</div>
        </div>
      </div>)}
    </div>
  </div>
}
