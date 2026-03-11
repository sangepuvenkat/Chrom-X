"use client"

import { useState, useCallback, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  gameLevels,
  applyAction,
  checkSequenceMatch,
  calculateMoveScore,
  type GameState,
  type GameAction,
  type Nucleotide,
} from "@/lib/game-engine"
import { translateToProtein } from "@/lib/dna-utils"
import {
  Dna,
  RotateCcw,
  Lightbulb,
  Trophy,
  Zap,
  Target,
  Sparkles,
  CheckCircle2,
  XCircle,
  ArrowRight,
} from "lucide-react"

interface DNAEditorGameProps {
  initialLevel?: number
}

const baseColors: Record<Nucleotide, string> = {
  A: "bg-[hsl(165,80%,50%)] text-[hsl(220,20%,4%)]",
  T: "bg-[hsl(280,80%,60%)] text-white",
  G: "bg-[hsl(45,90%,55%)] text-[hsl(220,20%,4%)]",
  C: "bg-[hsl(200,80%,55%)] text-white",
}

const baseBorderColors: Record<Nucleotide, string> = {
  A: "border-[hsl(165,80%,50%)]",
  T: "border-[hsl(280,80%,60%)]",
  G: "border-[hsl(45,90%,55%)]",
  C: "border-[hsl(200,80%,55%)]",
}

export default function DNAEditorGame({ initialLevel = 0 }: DNAEditorGameProps) {
  const [gameState, setGameState] = useState<GameState>({
    currentLevel: initialLevel,
    currentSequence: gameLevels[initialLevel].mutatedSequence,
    score: 0,
    moves: 0,
    timeElapsed: 0,
    isComplete: false,
    fixedMutations: 0,
    totalMutations: gameLevels[initialLevel].mutations.length,
    streak: 0,
    achievements: [],
  })

  const [selectedPosition, setSelectedPosition] = useState<number | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [hintIndex, setHintIndex] = useState(0)
  const [lastMoveResult, setLastMoveResult] = useState<{
    success: boolean
    message: string
    proteinImproved?: boolean
  } | null>(null)
  const [showLevelComplete, setShowLevelComplete] = useState(false)

  const currentLevel = gameLevels[gameState.currentLevel]
  const sequenceMatch = checkSequenceMatch(gameState.currentSequence, currentLevel.targetSequence)

  useEffect(() => {
    if (!gameState.isComplete) {
      const timer = setInterval(() => {
        setGameState((prev) => ({ ...prev, timeElapsed: prev.timeElapsed + 1 }))
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [gameState.isComplete])

  useEffect(() => {
    if (sequenceMatch.matches && !gameState.isComplete) {
      setGameState((prev) => ({ ...prev, isComplete: true }))
      setShowLevelComplete(true)
    }
  }, [sequenceMatch.matches, gameState.isComplete])

  const handleBaseClick = useCallback(
    (position: number) => {
      setSelectedPosition(position === selectedPosition ? null : position)
      setLastMoveResult(null)
    },
    [selectedPosition],
  )

  const handleBaseSelect = useCallback(
    (newBase: Nucleotide) => {
      if (selectedPosition === null) return

      const action: GameAction = {
        type: "replace",
        position: selectedPosition,
        newBase,
      }

      const { newSequence, result } = applyAction(gameState.currentSequence, action, currentLevel.targetSequence)

      const mutation = currentLevel.mutations.find((m) => m.position === selectedPosition)
      const points = calculateMoveScore(action, mutation, result.success, gameState.streak)

      setGameState((prev) => ({
        ...prev,
        currentSequence: newSequence,
        score: Math.max(0, prev.score + points),
        moves: prev.moves + 1,
        streak: result.success ? prev.streak + 1 : 0,
        fixedMutations:
          checkSequenceMatch(newSequence, currentLevel.targetSequence).differences.length === 0
            ? currentLevel.mutations.length
            : currentLevel.mutations.length -
              checkSequenceMatch(newSequence, currentLevel.targetSequence).differences.length,
      }))

      setLastMoveResult({
        success: result.success,
        message: result.message,
        proteinImproved: result.proteinChange?.improved,
      })

      if (result.success) {
        const nextDiff = sequenceMatch.differences.find((d) => d !== selectedPosition)
        setSelectedPosition(nextDiff ?? null)
      }
    },
    [selectedPosition, gameState.currentSequence, currentLevel, gameState.streak, sequenceMatch.differences],
  )

  const handleReset = useCallback(() => {
    setGameState((prev) => ({
      ...prev,
      currentSequence: currentLevel.mutatedSequence,
      moves: 0,
      timeElapsed: 0,
      isComplete: false,
      fixedMutations: 0,
      streak: 0,
    }))
    setSelectedPosition(null)
    setLastMoveResult(null)
    setShowLevelComplete(false)
    setShowHint(false)
    setHintIndex(0)
  }, [currentLevel])

  const handleNextLevel = useCallback(() => {
    const nextLevel = gameState.currentLevel + 1
    if (nextLevel < gameLevels.length) {
      setGameState((prev) => ({
        ...prev,
        currentLevel: nextLevel,
        currentSequence: gameLevels[nextLevel].mutatedSequence,
        moves: 0,
        timeElapsed: 0,
        isComplete: false,
        fixedMutations: 0,
        totalMutations: gameLevels[nextLevel].mutations.length,
        streak: 0,
      }))
      setSelectedPosition(null)
      setLastMoveResult(null)
      setShowLevelComplete(false)
      setShowHint(false)
      setHintIndex(0)
    }
  }, [gameState.currentLevel])

  const showNextHint = () => {
    setShowHint(true)
    setHintIndex((prev) => Math.min(prev + 1, currentLevel.hints.length - 1))
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const currentProtein = translateToProtein(gameState.currentSequence)
  const targetProtein = translateToProtein(currentLevel.targetSequence)

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Level Info Header - Compact on mobile */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2 px-3 sm:px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <Badge variant="outline" className="text-[10px] sm:text-xs">
                  Lv.{currentLevel.id}
                </Badge>
                <Badge variant="outline" className="text-[10px] sm:text-xs capitalize">
                  {currentLevel.difficulty}
                </Badge>
              </div>
              <CardTitle className="text-sm sm:text-base flex items-center gap-1.5 truncate">
                <Dna className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate">{currentLevel.name}</span>
              </CardTitle>
            </div>

            {/* Stats Row */}
            <div className="flex gap-3 text-center shrink-0">
              <div>
                <div className="text-base sm:text-lg font-bold text-primary">{gameState.score}</div>
                <div className="text-[9px] sm:text-[10px] text-muted-foreground">Score</div>
              </div>
              <div>
                <div className="text-base sm:text-lg font-bold">{formatTime(gameState.timeElapsed)}</div>
                <div className="text-[9px] sm:text-[10px] text-muted-foreground">Time</div>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="px-3 sm:px-4 pb-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex-1">
              <Progress value={sequenceMatch.matchPercentage} className="h-1.5 sm:h-2" />
            </div>
            <span className="text-xs font-medium w-10 text-right">{sequenceMatch.matchPercentage.toFixed(0)}%</span>
            {gameState.streak > 1 && (
              <Badge className="bg-orange-500/20 text-orange-500 border-orange-500/30 text-[10px] sm:text-xs">
                <Zap className="h-2.5 w-2.5 sm:h-3 sm:w-3 mr-0.5" />
                {gameState.streak}x
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* DNA Sequence Editor */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2 px-3 sm:px-4 py-3">
          <CardTitle className="text-xs sm:text-sm flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-accent" />
            Tap mutations to fix them
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-4 pb-4">
          {/* Target Sequence */}
          <div>
            <div className="text-[10px] sm:text-xs text-muted-foreground mb-1.5">Target (Reference)</div>
            <div className="flex flex-wrap gap-[2px] sm:gap-1 font-mono overflow-x-auto no-scrollbar">
              {currentLevel.targetSequence.split("").map((base, i) => (
                <div
                  key={`target-${i}`}
                  className={`w-5 h-5 sm:w-7 sm:h-7 flex items-center justify-center rounded text-[10px] sm:text-xs font-bold opacity-60 shrink-0 ${
                    baseColors[base as Nucleotide]
                  }`}
                >
                  {base}
                </div>
              ))}
            </div>
          </div>

          {/* Current Sequence (Editable) */}
          <div>
            <div className="text-[10px] sm:text-xs text-muted-foreground mb-1.5">Your Sequence</div>
            <div className="flex flex-wrap gap-[2px] sm:gap-1 font-mono">
              {gameState.currentSequence.split("").map((base, i) => {
                const isCorrect = base === currentLevel.targetSequence[i]
                const isSelected = selectedPosition === i

                return (
                  <button
                    key={`current-${i}`}
                    onClick={() => handleBaseClick(i)}
                    className={`
                      w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center rounded text-[11px] sm:text-sm font-bold
                      transition-all duration-150 border-2 relative shrink-0 touch-manipulation
                      ${baseColors[base as Nucleotide]}
                      ${isSelected ? "ring-2 ring-white ring-offset-1 ring-offset-background scale-110 z-10" : ""}
                      ${!isCorrect ? "mutation-pulse" : ""}
                      ${isSelected ? baseBorderColors[base as Nucleotide] : "border-transparent"}
                      active:scale-95
                    `}
                    disabled={gameState.isComplete}
                  >
                    {base}
                    {!isCorrect && (
                      <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-destructive rounded-full" />
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Base Selection Palette - Larger on mobile for touch */}
          {selectedPosition !== null && !gameState.isComplete && (
            <div className="p-3 rounded-lg bg-background/50 border border-primary/50">
              <div className="text-xs text-center text-muted-foreground mb-2">Position {selectedPosition + 1}</div>
              <div className="flex gap-2 justify-center">
                {(["A", "T", "G", "C"] as Nucleotide[]).map((base) => (
                  <button
                    key={base}
                    onClick={() => handleBaseSelect(base)}
                    className={`
                      w-14 h-14 sm:w-16 sm:h-16 rounded-xl text-xl sm:text-2xl font-bold
                      transition-all duration-150 touch-manipulation shadow-lg
                      ${baseColors[base]}
                      active:scale-90
                    `}
                  >
                    {base}
                  </button>
                ))}
              </div>
              {lastMoveResult && (
                <div
                  className={`mt-2.5 p-2 rounded text-xs flex items-center gap-1.5 ${
                    lastMoveResult.success ? "bg-primary/20 text-primary" : "bg-destructive/20 text-destructive"
                  }`}
                >
                  {lastMoveResult.success ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : (
                    <XCircle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span className="truncate">{lastMoveResult.message}</span>
                </div>
              )}
            </div>
          )}

          {/* Protein Translation - Compact */}
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded-lg bg-background/50 border border-border">
              <div className="text-[10px] text-muted-foreground mb-0.5">Current Protein</div>
              <div className="font-mono text-[10px] sm:text-xs truncate">{currentProtein.slice(0, 12)}...</div>
            </div>
            <div className="p-2 rounded-lg bg-primary/10 border border-primary/20">
              <div className="text-[10px] text-muted-foreground mb-0.5">Target Protein</div>
              <div className="font-mono text-[10px] sm:text-xs truncate">{targetProtein.slice(0, 12)}...</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Controls - Inline on mobile */}
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1 bg-transparent h-10 text-xs sm:text-sm" onClick={handleReset}>
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Reset
        </Button>
        <Button
          variant="outline"
          className="flex-1 bg-transparent h-10 text-xs sm:text-sm"
          onClick={showNextHint}
          disabled={hintIndex >= currentLevel.hints.length - 1 && showHint}
        >
          <Lightbulb className="h-3.5 w-3.5 mr-1.5" />
          Hint ({currentLevel.hints.length - (showHint ? hintIndex + 1 : 0)})
        </Button>
      </div>

      {showHint && (
        <div className="p-3 rounded-lg bg-[hsl(var(--dna-guanine))]/10 border border-[hsl(var(--dna-guanine))]/20 text-xs">
          <Lightbulb className="h-3.5 w-3.5 inline mr-1.5 text-[hsl(var(--dna-guanine))]" />
          {currentLevel.hints[hintIndex]}
        </div>
      )}

      {/* Educational Info - Collapsible card */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardContent className="p-3 sm:p-4">
          <div className="flex items-start gap-2">
            <Sparkles className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-medium mb-1">{currentLevel.proteinName}</div>
              <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed line-clamp-3">
                {currentLevel.educationalInfo}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Level Complete Modal */}
      {showLevelComplete && (
        <div className="fixed inset-0 bg-background/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-sm bg-card border-primary animate-in zoom-in-95">
            <CardHeader className="text-center pb-2">
              <Trophy className="h-12 w-12 mx-auto text-[hsl(var(--dna-guanine))] mb-2" />
              <CardTitle className="text-xl">Level Complete!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <div className="text-2xl font-bold text-primary">{gameState.score}</div>
                  <div className="text-[10px] text-muted-foreground">Score</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{gameState.moves}</div>
                  <div className="text-[10px] text-muted-foreground">Moves</div>
                </div>
                <div>
                  <div className="text-2xl font-bold">{formatTime(gameState.timeElapsed)}</div>
                  <div className="text-[10px] text-muted-foreground">Time</div>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={handleReset}>
                  <RotateCcw className="h-4 w-4 mr-1.5" />
                  Replay
                </Button>
                {gameState.currentLevel < gameLevels.length - 1 && (
                  <Button className="flex-1 bg-primary text-primary-foreground" onClick={handleNextLevel}>
                    Next
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
