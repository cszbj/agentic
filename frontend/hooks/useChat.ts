import { useStore } from "@/lib/store"

export function useChat(sessionId: string) {
  const { startTurn, handleSSE, stop, isStreaming, turns } = useStore()
  const send = async (query: string, mode = "auto") => {
    const tid = startTurn(sessionId, query)
    const ctrl = new AbortController()
    useStore.setState({ abortController: ctrl })
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL||"http://localhost:8001"}/api/chat`,
        { method:"POST",
          headers:{"Content-Type":"application/json"},
          body: JSON.stringify({query, session_id: sessionId, mode}),
          signal: ctrl.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const reader = res.body!.getReader()
      const dec = new TextDecoder()
      let buf = ""
      while (true) {
        const { done, value } = await reader.read()
        if (done) {
          // 流结束前处理缓冲区中最后一行，避免漏掉 done 等事件
          if (buf.trim()) {
            const line = buf.trim()
            if (line.startsWith("data: ")) {
              try { handleSSE(sessionId, tid, JSON.parse(line.slice(6))) } catch {}
            }
          }
          break
        }
        buf += dec.decode(value, { stream: true })
        const lines = buf.split("\n")
        buf = lines.pop() || ""
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          try { handleSSE(sessionId, tid, JSON.parse(line.slice(6))) } catch {}
        }
      }
    } catch (err: any) {
      if (err.name !== "AbortError")
        handleSSE(sessionId, tid, { type:"error", message: err.message })
    }
  }
  return { turns: turns[sessionId]||[], isStreaming, send, stop }
}
