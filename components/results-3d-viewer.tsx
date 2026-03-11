"use client"

import dynamic from "next/dynamic"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"
import { Eye } from "lucide-react"
import type { MutationInfo } from "@/lib/sequence-alignment"

const DNAHelix3D = dynamic(() => import("@/components/dna-helix-3d"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="animate-pulse text-muted-foreground">Loading 3D DNA...</div>
    </div>
  ),
})

interface Results3DViewerProps {
  sequence: string
  mutations: MutationInfo[]
  onMutationFocus?: (position: number) => void
}

export default function Results3DViewer({ sequence, mutations, onMutationFocus }: Results3DViewerProps) {
  const [viewMode, setViewMode] = useState<"all" | "mutations">("all")
  const [highlightedMutation, setHighlightedMutation] = useState<number | null>(null)

  const mutationPositions = mutations.map((m) => m.position)

  const handleMutationClick = (position: number) => {
    setHighlightedMutation(position === highlightedMutation ? null : position)
    onMutationFocus?.(position)
  }

  return (
    <Card className="bg-card/50 backdrop-blur border-border">
      <CardHeader className="pb-2 px-3 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <CardTitle className="text-base sm:text-lg flex items-center gap-2">
            <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            3D DNA Visualization
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("all")}
              className="text-xs sm:text-sm"
            >
              Full View
            </Button>
            <Button
              variant={viewMode === "mutations" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("mutations")}
              className="text-xs sm:text-sm"
            >
              Mutations
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-3 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          {/* 3D Viewer - responsive height */}
          <div className="lg:col-span-3 h-[250px] sm:h-[350px] lg:h-[400px] rounded-lg overflow-hidden bg-background/50 border border-border">
            <DNAHelix3D
              sequence={sequence.slice(0, 30)}
              mutations={
                viewMode === "mutations"
                  ? mutationPositions.filter((p) => p < 30)
                  : mutationPositions.filter((p) => p < 30)
              }
              className="w-full h-full"
            />
          </div>

          {/* Mutation Navigator - horizontal scroll on mobile */}
          <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-y-auto lg:max-h-[400px] pb-2 lg:pb-0">
            <div className="text-xs sm:text-sm font-medium text-muted-foreground mb-1 hidden lg:block">
              Mutations ({mutations.length})
            </div>
            {mutations.slice(0, 15).map((mutation, i) => (
              <button
                key={i}
                onClick={() => handleMutationClick(mutation.position)}
                className={`
                  min-w-[120px] lg:w-full p-2 rounded-lg border text-left text-xs sm:text-sm transition-all flex-shrink-0
                  ${
                    highlightedMutation === mutation.position
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                  }
                `}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono">Pos {mutation.refPosition + 1}</span>
                  <Badge variant="outline" className="text-[10px]">
                    {mutation.type}
                  </Badge>
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">
                  {mutation.refBase} → {mutation.userBase}
                </div>
              </button>
            ))}
            {mutations.length > 15 && (
              <div className="text-[10px] sm:text-xs text-center text-muted-foreground pt-2 min-w-[100px] flex items-center justify-center">
                +{mutations.length - 15} more
              </div>
            )}
          </div>
        </div>

        {/* Legend - responsive flex wrap */}
        <div className="flex flex-wrap gap-3 sm:gap-4 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[hsl(165,80%,50%)]" />
            <span className="text-muted-foreground">A</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[hsl(280,80%,60%)]" />
            <span className="text-muted-foreground">T</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[hsl(45,90%,55%)]" />
            <span className="text-muted-foreground">G</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[hsl(200,80%,55%)]" />
            <span className="text-muted-foreground">C</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm">
            <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-destructive" />
            <span className="text-muted-foreground">Mutation</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
