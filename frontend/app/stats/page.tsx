"use client"
import { useEffect, useState } from "react"

interface Stats {
  total_tasks: number
  success_rate: number
  avg_elapsed_ms: number
  total_cost_usd: number
  avg_cost_usd: number
  avg_eval_score: number
  mode_distribution: Record<string, number>
  tool_usage: Array<{tool:string;calls:number;avg_ms:number;errors:number}>
}

export default function StatsPage() {
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"}/api/stats`)
      .then(r => r.json()).then(setStats).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-screen bg-[#0d0d0d]">
      <div className="text-[#606060]">加载中...</div>
    </div>
  )

  if (!stats) return (
    <div className="flex items-center justify-center h-screen bg-[#0d0d0d]">
      <div className="text-red-400">获取统计数据失败</div>
    </div>
  )

  const cards = [
    { label:"总任务数",    value: stats.total_tasks,                    unit:"次" },
    { label:"成功率",      value: (stats.success_rate*100).toFixed(1),  unit:"%" },
    { label:"平均耗时",    value: (stats.avg_elapsed_ms/1000).toFixed(1),unit:"s" },
    { label:"总成本",      value: `$${stats.total_cost_usd.toFixed(4)}`, unit:"" },
    { label:"平均质量分",  value: (stats.avg_eval_score*100).toFixed(0), unit:"分" },
    { label:"平均单次成本",value: `$${stats.avg_cost_usd.toFixed(4)}`,   unit:"" },
  ]

  return (
    <div className="min-h-screen bg-[#0d0d0d] p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-[20px] font-semibold text-[#e8e8e8] mb-6">
          系统统计（近7天）
        </h1>

        {/* 指标卡片 */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {cards.map((c,i) => (
            <div key={i} className="bg-[#161616] border border-[#2a2a2a]
                                    rounded-xl p-4">
              <div className="text-[12px] text-[#606060] mb-2">{c.label}</div>
              <div className="text-[24px] font-semibold text-[#e8e8e8]">
                {c.value}<span className="text-[14px] text-[#606060] ml-1">{c.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* 模式分布 */}
        <div className="bg-[#161616] border border-[#2a2a2a] rounded-xl p-5 mb-4">
          <h2 className="text-[14px] font-medium text-[#e8e8e8] mb-4">
            模式分布
          </h2>
          <div className="flex gap-4">
            {Object.entries(stats.mode_distribution).map(([mode, cnt]) => (
              <div key={mode} className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  mode==="react"?"bg-blue-500":"bg-purple-500"}`}/>
                <span className="text-[13px] text-[#9a9a9a]">{mode}</span>
                <span className="text-[13px] font-medium text-[#e8e8e8]">{cnt}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 工具使用 */}
        <div className="bg-[#161616] border border-[#2a2a2a] rounded-xl p-5">
          <h2 className="text-[14px] font-medium text-[#e8e8e8] mb-4">
            工具调用统计
          </h2>
          <table className="w-full text-[13px]">
            <thead>
              <tr className="text-[#606060] border-b border-[#2a2a2a]">
                <th className="text-left pb-2">工具</th>
                <th className="text-right pb-2">调用次数</th>
                <th className="text-right pb-2">平均耗时</th>
                <th className="text-right pb-2">错误次数</th>
              </tr>
            </thead>
            <tbody>
              {stats.tool_usage.map(t => (
                <tr key={t.tool}
                    className="border-b border-[#1e1e1e] text-[#9a9a9a]">
                  <td className="py-2 text-[#e8e8e8]">{t.tool}</td>
                  <td className="py-2 text-right">{t.calls}</td>
                  <td className="py-2 text-right">{t.avg_ms}ms</td>
                  <td className={`py-2 text-right ${t.errors>0?"text-red-400":""}`}>
                    {t.errors}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-4 text-center">
          <a href="/" className="text-[13px] text-[#606060] hover:text-[#9a9a9a]">
            ← 返回对话
          </a>
        </div>
      </div>
    </div>
  )
}
