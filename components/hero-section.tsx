"use client"

import { Button } from "@/components/ui/button"
import { ArrowRight, Upload, Sparkles, Shield } from "lucide-react"
import dynamic from "next/dynamic"
import Link from "next/link"

const DNAHelix3D = dynamic(() => import("@/components/dna-helix-3d"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground text-sm">Loading 3D DNA...</div>
    </div>
  ),
})

export default function HeroSection() {
  return (
    <section className="relative min-h-[calc(100vh-3.5rem)] flex items-center overflow-hidden">
      {/* Background gradient effects */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent" />
      <div className="absolute top-1/4 left-1/4 w-32 h-32 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-32 h-32 sm:w-64 sm:h-64 lg:w-96 lg:h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="relative w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-12 lg:py-20">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-6 lg:gap-12 items-center">
          {/* 3D DNA - Shows first on mobile for visual impact */}
          <div className="relative h-[250px] sm:h-[350px] lg:h-[500px] order-1 lg:order-2">
            <DNAHelix3D sequence="ATGCGATCGATCGATCGATCGATCGATCG" mutations={[5, 12, 19]} className="w-full h-full" />

            {/* Floating labels - hidden on mobile for cleaner look */}
            <div className="hidden lg:block absolute top-10 left-0 p-3 rounded-lg bg-card/80 backdrop-blur border border-border shadow-lg animate-float">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-[hsl(var(--dna-adenine))]" />
                <span className="text-xs font-medium">Adenine (A)</span>
              </div>
            </div>
            <div className="hidden lg:block absolute top-32 right-0 p-3 rounded-lg bg-card/80 backdrop-blur border border-border shadow-lg animate-float-delayed">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-[hsl(var(--dna-thymine))]" />
                <span className="text-xs font-medium">Thymine (T)</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-4 sm:space-y-6 order-2 lg:order-1 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs">
              <Sparkles className="h-3 w-3" />
              <span>Bioinformatics Platform</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-balance">
              Decode Your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Genetic Blueprint
              </span>
            </h1>

            <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Compare DNA with ideal gene models, detect mutations, and explore genetic variations through 3D
              visualizations.
            </p>

            {/* CTA Buttons - Full width on mobile */}
            <div className="flex flex-col sm:flex-row gap-3 sm:justify-center lg:justify-start">
              <Link href="/analyze" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 w-full sm:w-auto haptic-press h-12"
                >
                  <Upload className="h-4 w-4" />
                  Analyze DNA
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/game" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="gap-2 bg-transparent w-full sm:w-auto haptic-press h-12">
                  Try DNA Game
                </Button>
              </Link>
            </div>

            {/* Info badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="h-3.5 w-3.5 text-primary" />
                <span>Educational Only</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                <span>Real-time Analysis</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
