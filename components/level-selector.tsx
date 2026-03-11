"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { gameLevels } from "@/lib/game-engine"
import { Dna, Lock, CheckCircle2, Star } from "lucide-react"

interface LevelSelectorProps {
  onSelectLevel: (levelIndex: number) => void
  completedLevels?: number[]
  currentLevel?: number
}

const difficultyColors: Record<string, string> = {
  easy: "bg-primary/20 text-primary border-primary/30",
  medium: "bg-[hsl(var(--dna-cytosine))]/20 text-[hsl(var(--dna-cytosine))] border-[hsl(var(--dna-cytosine))]/30",
  hard: "bg-[hsl(var(--dna-guanine))]/20 text-[hsl(var(--dna-guanine))] border-[hsl(var(--dna-guanine))]/30",
  expert: "bg-destructive/20 text-destructive border-destructive/30",
}

export default function LevelSelector({ onSelectLevel, completedLevels = [], currentLevel = 0 }: LevelSelectorProps) {
  return (
    <Card className="bg-card/50 backdrop-blur border-border">
      <CardHeader className="px-4 sm:px-6 py-4">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Dna className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
          Select Level
        </CardTitle>
      </CardHeader>
      <CardContent className="px-4 sm:px-6 pb-4">
        <div className="grid gap-2 sm:gap-3">
          {gameLevels.map((level, index) => {
            const isCompleted = completedLevels.includes(index)
            const isUnlocked = index === 0 || completedLevels.includes(index - 1)
            const isCurrent = currentLevel === index

            return (
              <button
                key={level.id}
                onClick={() => isUnlocked && onSelectLevel(index)}
                disabled={!isUnlocked}
                className={`
                  p-3 sm:p-4 rounded-lg border text-left transition-all haptic-press
                  ${isCurrent ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}
                  ${!isUnlocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-[0.98]"}
                `}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-medium text-sm">Level {level.id}</span>
                      <Badge
                        variant="outline"
                        className={`${difficultyColors[level.difficulty]} text-[10px] sm:text-xs`}
                      >
                        {level.difficulty}
                      </Badge>
                      {isCompleted && <CheckCircle2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />}
                    </div>
                    <div className="text-sm sm:text-base font-semibold truncate">{level.name}</div>
                    <div className="text-xs sm:text-sm text-muted-foreground mt-1 line-clamp-2">
                      {level.description}
                    </div>
                    <div className="flex items-center gap-3 sm:gap-4 mt-2 text-[10px] sm:text-xs text-muted-foreground">
                      <span>{level.mutations.length} mutations</span>
                      <span>{level.targetSequence.length} bp</span>
                    </div>
                  </div>
                  <div className="shrink-0">
                    {!isUnlocked ? (
                      <Lock className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground" />
                    ) : isCompleted ? (
                      <div className="flex">
                        {[1, 2, 3].map((star) => (
                          <Star
                            key={star}
                            className="h-3 w-3 sm:h-4 sm:w-4 text-[hsl(var(--dna-guanine))] fill-current"
                          />
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
