import type { Metadata } from "next"
import "./globals.css"
export const metadata: Metadata = { title:"JoyAgent-LG", description:"智能多Agent系统" }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark h-full">
      <body className="h-full overflow-hidden bg-[var(--bg)] text-[var(--text)]">{children}</body>
    </html>
  )
}
