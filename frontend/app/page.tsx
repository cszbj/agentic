"use client"
import { useState, useRef, useEffect } from "react"
import { AppSidebar } from "@/components/sidebar/AppSidebar"
import { ChatTurnView } from "@/components/chat/ChatTurnView"
import { ChatInput } from "@/components/chat/ChatInput"
import { WelcomeScreen } from "@/components/chat/WelcomeScreen"
import { useStore } from "@/lib/store"
import { useChat } from "@/hooks/useChat"

const genId = () => `session-${Date.now()}-${Math.random().toString(36).slice(2,7)}`

export default function Home() {
  const [sid,setSid]=useState(genId)
  const { turns } = useStore()
  const { send, stop, isStreaming } = useChat(sid)
  const scrollRef = useRef<HTMLDivElement>(null)
  const cur = turns[sid]||[]

  useEffect(()=>{
    if(scrollRef.current) scrollRef.current.scrollTop=scrollRef.current.scrollHeight
  },[cur])

  return <div className="flex h-screen bg-[#0d0d0d] overflow-hidden">
    <AppSidebar onNew={()=>setSid(genId())} onSelect={setSid} current={sid}/>
    <div className="flex-1 flex flex-col min-w-0">
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {cur.length===0
          ?<WelcomeScreen/>
          :<div className="max-w-[800px] mx-auto px-6 py-8">
            {cur.map(t=><ChatTurnView key={t.id} turn={t}/>)}
          </div>}
      </div>
      <div className="border-t border-[#1e1e1e] bg-[#0d0d0d]">
        <ChatInput onSend={send} onStop={stop} streaming={isStreaming} showSugs={cur.length===0}/>
      </div>
    </div>
  </div>
}
