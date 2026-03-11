"use client"

import type React from "react"

import MobileNav from "@/components/mobile-nav"
import Header from "@/components/header"
import InstallPWAPrompt from "@/components/install-pwa-prompt"
import { Dna } from "lucide-react"
import Link from "next/link"

interface AppShellProps {
  children: React.ReactNode
  hideNav?: boolean
}

export default function AppShell({ children, hideNav = false }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Header */}
      <div className="hidden md:block">
        <Header />
      </div>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border">
        <div className="h-14 flex items-center px-4 pt-[env(safe-area-inset-top)]">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
              <Dna className="h-4 w-4 text-primary" />
            </div>
            <span className="text-lg font-bold tracking-tight">
              Chrom<span className="text-primary">-X</span>
            </span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <main className={`pt-14 md:pt-16 ${!hideNav ? "pb-20 md:pb-0" : ""}`}>{children}</main>

      {/* Mobile Bottom Navigation */}
      {!hideNav && <MobileNav />}

      {/* PWA Install Prompt */}
      <InstallPWAPrompt />
    </div>
  )
}
