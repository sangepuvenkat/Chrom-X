"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Home, FlaskConical, Gamepad2, BarChart3 } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { name: "Home", href: "/", icon: Home },
  { name: "Analyze", href: "/analyze", icon: FlaskConical },
  { name: "Game", href: "/game", icon: Gamepad2 },
  { name: "Results", href: "/results", icon: BarChart3 },
]

export default function MobileNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background/95 backdrop-blur-xl border-t border-border pb-[var(--safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center flex-1 h-full haptic-press transition-colors",
                isActive ? "text-primary" : "text-muted-foreground",
              )}
            >
              <item.icon className={cn("h-5 w-5 mb-1", isActive && "scale-110")} />
              <span className="text-[10px] font-medium">{item.name}</span>
              {isActive && <div className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
