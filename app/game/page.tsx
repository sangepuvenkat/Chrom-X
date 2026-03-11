"use client"

import { useState } from "react"
import AppShell from "@/components/app-shell"
import DNAEditorGame from "@/components/dna-editor-game"
import LevelSelector from "@/components/level-selector"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Gamepad2 } from "lucide-react"

export default function GamePage() {
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null)
  const [completedLevels, setCompletedLevels] = useState<number[]>([])

  const handleSelectLevel = (levelIndex: number) => {
    setSelectedLevel(levelIndex)
  }

  const handleBackToLevels = () => {
    setSelectedLevel(null)
  }

  return (
    <AppShell hideNav={selectedLevel !== null}>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-6">
            {selectedLevel !== null && (
              <Button variant="ghost" size="sm" className="gap-2 mb-2 haptic-press -ml-2" onClick={handleBackToLevels}>
                <ArrowLeft className="h-4 w-4" />
                Back
              </Button>
            )}
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 flex items-center gap-2">
              <Gamepad2 className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-primary" />
              DNA <span className="text-primary">Game</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              {selectedLevel !== null
                ? "Repair mutations by selecting correct nucleotides."
                : "Select a level to start learning genetics."}
            </p>
          </div>

          {selectedLevel !== null ? (
            <DNAEditorGame initialLevel={selectedLevel} />
          ) : (
            <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
              <div className="lg:col-span-2">
                <LevelSelector onSelectLevel={handleSelectLevel} completedLevels={completedLevels} currentLevel={0} />
              </div>

              {/* Instructions - Collapsible on mobile */}
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
                  <h3 className="font-semibold mb-2 text-sm sm:text-base">How to Play</h3>
                  <ol className="space-y-1.5 text-xs sm:text-sm text-muted-foreground">
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-primary shrink-0">1.</span>
                      <span>Compare your sequence to the target</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-primary shrink-0">2.</span>
                      <span>Tap on incorrect nucleotides</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-primary shrink-0">3.</span>
                      <span>Select the correct replacement</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-primary shrink-0">4.</span>
                      <span>Match the target to win</span>
                    </li>
                  </ol>
                </div>

                {/* Base Pair Guide */}
                <div className="p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
                  <h3 className="font-semibold mb-2 text-sm sm:text-base">Base Pairing</h3>
                  <div className="space-y-2 text-xs sm:text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[hsl(165,80%,50%)] flex items-center justify-center text-[hsl(220,20%,4%)] font-bold text-[10px] sm:text-xs">
                        A
                      </div>
                      <span className="text-muted-foreground">=</span>
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[hsl(280,80%,60%)] flex items-center justify-center text-white font-bold text-[10px] sm:text-xs">
                        T
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[hsl(45,90%,55%)] flex items-center justify-center text-[hsl(220,20%,4%)] font-bold text-[10px] sm:text-xs">
                        G
                      </div>
                      <span className="text-muted-foreground">=</span>
                      <div className="w-5 h-5 sm:w-6 sm:h-6 rounded bg-[hsl(200,80%,55%)] flex items-center justify-center text-white font-bold text-[10px] sm:text-xs">
                        C
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
