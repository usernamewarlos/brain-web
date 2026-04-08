"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Brain, Network, MessageCircle, Clock, Settings, LogOut } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase-browser"

const navItems = [
  { href: "/dashboard", icon: Network, label: "Graph" },
  { href: "/dashboard/chat", icon: MessageCircle, label: "Chat" },
  { href: "/dashboard/history", icon: Clock, label: "History" },
  { href: "/dashboard/settings", icon: Settings, label: "Settings" },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push("/")
  }

  return (
    <div className="h-screen flex bg-background overflow-hidden">
      {/* Slim sidebar */}
      <aside className="w-16 shrink-0 border-r border-border/30 flex flex-col items-center py-4 bg-card/30">
        {/* Logo */}
        <Link href="/dashboard" className="mb-8">
          <div className="w-10 h-10 rounded-2xl bg-primary/15 border border-primary/15 flex items-center justify-center">
            <Brain size={18} className="text-primary" />
          </div>
        </Link>

        {/* Nav */}
        <nav className="flex-1 flex flex-col items-center gap-2">
          {navItems.map((item) => {
            const isActive = item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href)

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "w-10 h-10 flex items-center justify-center rounded-2xl transition-all relative group",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground/40 hover:text-muted-foreground hover:bg-muted/30"
                )}
              >
                {isActive && <div className="absolute left-0 w-[2px] h-4 rounded-r-full bg-primary" />}
                <item.icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                {/* Tooltip */}
                <span className="absolute left-14 bg-card border border-border rounded-xl px-3 py-1.5 text-[11px] font-[family-name:var(--font-display)] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
                  {item.label}
                </span>
              </Link>
            )
          })}
        </nav>

        {/* Logout */}
        <button onClick={handleLogout} className="w-10 h-10 flex items-center justify-center rounded-2xl text-muted-foreground/30 hover:text-muted-foreground/60 transition-colors group relative">
          <LogOut size={16} />
          <span className="absolute left-14 bg-card border border-border rounded-xl px-3 py-1.5 text-[11px] font-[family-name:var(--font-display)] whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 shadow-xl">
            Logout
          </span>
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">{children}</main>
    </div>
  )
}
