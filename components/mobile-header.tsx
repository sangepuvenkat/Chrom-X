"use client"

import { Dna } from "lucide-react"
import Link from "next/link"

interface MobileHeaderProps {
  title?: string
  showLogo?: boolean
}

export default function MobileHeader({ title, showLogo = true }: MobileHeaderProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border h-14 flex items-center px-4 pt-[var(--safe-area-inset-top)]">
      {showLogo ? (
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-primary/20">
            <Dna className="h-4 w-4 text-primary" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Chrom<span className="text-primary">-X</span>
          </span>
        </Link>
      ) : (
        <h1 className="text-lg font-semibold">{title}</h1>
      )}
    </header>
  )
}
