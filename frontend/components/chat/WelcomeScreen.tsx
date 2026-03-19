"use client"
import { Cpu, Zap, Search, FileText, Code, Sparkles, TrendingUp, Bot as BotIcon } from "lucide-react"

const FEATS = [
  { icon: <Search size={18} />, t: "深度搜索", d: "多角度网络调研，智能信息整合", color: "from-blue-500 to-cyan-500" },
  { icon: <FileText size={18} />, t: "报告生成", d: "自动整合成结构化文档报告", color: "from-purple-500 to-pink-500" },
  { icon: <Code size={18} />, t: "代码执行", d: "Python沙箱安全运行代码", color: "from-green-500 to-emerald-500" },
  { icon: <Sparkles size={18} />, t: "智能路由", d: "自动选择最优Agent模式", color: "from-orange-500 to-amber-500" },
]

const MODES = [
  { name: "ReAct", desc: "快速响应模式", icon: Zap },
  { name: "Plan & Execute", desc: "深度规划执行", icon: TrendingUp },
  { name: "Reflexion", desc: "自我反思优化", icon: BotIcon },
]

export function WelcomeScreen() {
  return (
    <div className="flex-1 flex flex-col items-center px-6 pt-12 pb-8 select-none overflow-y-auto">
      {/* 紧凑头部：Logo + 标题 + 模式 一行内或两行 */}
      <div className="flex flex-col items-center mb-8 animate-fade-in w-full max-w-lg">
        <div className="flex items-center gap-4 mb-4">
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--primary)] via-[var(--accent)] to-[var(--primary)] flex items-center justify-center shadow-lg shadow-[var(--primary-glow)]/50">
              <Cpu size={28} className="text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text)] tracking-tight">JoyAgent-LG</h1>
            <p className="text-[13px] text-[var(--text-muted)] mt-0.5">基于 LangGraph 的智能多 Agent 系统</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-center">
          {MODES.map((m, i) => {
            const Icon = m.icon
            return (
              <div key={i} className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[11px] shadow-sm">
                <Icon size={10} className="text-[var(--primary)]" />
                <span className="text-[var(--text-secondary)]">{m.name}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* 功能卡片：圆角 + 阴影 */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-lg animate-fade-in" style={{ animationDelay: "150ms" }}>
        {FEATS.map((f, i) => (
          <div
            key={i}
            className="group flex items-start gap-3 p-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--elevated)] hover:border-[var(--border-light)] transition-all duration-200 shadow-sm hover:shadow-md"
          >
            <div className={`shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center text-white shadow-md`}>
              {f.icon}
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-[var(--text)] mb-0.5 group-hover:text-[var(--primary)] transition-colors">{f.t}</div>
              <div className="text-[11px] text-[var(--text-muted)] leading-snug">{f.d}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
