"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { AlignmentResult, MutationInfo } from "@/lib/sequence-alignment"
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react"

interface AlignmentViewerProps {
  alignment: AlignmentResult
  mutations: MutationInfo[]
  refName: string
}

export default function AlignmentViewer({ alignment, mutations, refName }: AlignmentViewerProps) {
  const [viewStart, setViewStart] = useState(0)
  const [chunkSize, setChunkSize] = useState(60)

  const mutationPositions = useMemo(() => {
    return new Set(mutations.map((m) => m.position))
  }, [mutations])

  const mutationTypes = useMemo(() => {
    const types = new Map<number, MutationInfo>()
    mutations.forEach((m) => types.set(m.position, m))
    return types
  }, [mutations])

  const totalLength = alignment.alignedSeq1.length
  const maxStart = Math.max(0, totalLength - chunkSize)

  const visibleSeq1 = alignment.alignedSeq1.slice(viewStart, viewStart + chunkSize)
  const visibleSeq2 = alignment.alignedSeq2.slice(viewStart, viewStart + chunkSize)
  const visibleAlignment = alignment.alignmentString.slice(viewStart, viewStart + chunkSize)

  const getMutationColor = (type: string) => {
    switch (type) {
      case "snp":
        return "text-[hsl(var(--dna-guanine))] bg-[hsl(var(--dna-guanine))]/20"
      case "insertion":
        return "text-[hsl(var(--dna-cytosine))] bg-[hsl(var(--dna-cytosine))]/20"
      case "deletion":
        return "text-destructive bg-destructive/20"
      case "frameshift":
        return "text-accent bg-accent/20"
      default:
        return ""
    }
  }

  const getBaseColor = (base: string) => {
    switch (base.toUpperCase()) {
      case "A":
        return "text-[hsl(165,80%,50%)]"
      case "T":
        return "text-[hsl(280,80%,60%)]"
      case "G":
        return "text-[hsl(45,90%,55%)]"
      case "C":
        return "text-[hsl(200,80%,55%)]"
      default:
        return "text-muted-foreground"
    }
  }

  return (
    <Card className="bg-card/50 backdrop-blur border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Sequence Alignment</CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setChunkSize(Math.max(30, chunkSize - 15))}
              disabled={chunkSize <= 30}
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setChunkSize(Math.min(120, chunkSize + 15))}
              disabled={chunkSize >= 120}
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            Position: {viewStart + 1} - {Math.min(viewStart + chunkSize, totalLength)}
          </span>
          <span>of {totalLength}</span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewStart(Math.max(0, viewStart - chunkSize))}
            disabled={viewStart === 0}
          >
            <ChevronLeft className="h-4 w-4 mr-1" />
            Previous
          </Button>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={maxStart}
              value={viewStart}
              onChange={(e) => setViewStart(Number.parseInt(e.target.value))}
              className="w-48 accent-primary"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setViewStart(Math.min(maxStart, viewStart + chunkSize))}
            disabled={viewStart >= maxStart}
          >
            Next
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        {/* Alignment Display */}
        <div className="font-mono text-sm overflow-x-auto bg-background/50 rounded-lg p-4 border border-border">
          {/* Reference sequence */}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-20 text-xs text-muted-foreground truncate">{refName}</span>
            <div className="flex">
              {visibleSeq1.split("").map((base, i) => {
                const absolutePos = viewStart + i
                const isMutation = mutationPositions.has(absolutePos)
                const mutation = mutationTypes.get(absolutePos)
                return (
                  <span
                    key={i}
                    className={`w-4 text-center ${
                      isMutation && mutation ? getMutationColor(mutation.type) : getBaseColor(base)
                    }`}
                    title={mutation ? `${mutation.type}: ${mutation.refBase} → ${mutation.userBase}` : undefined}
                  >
                    {base}
                  </span>
                )
              })}
            </div>
          </div>

          {/* Alignment markers */}
          <div className="flex items-center gap-2 mb-1">
            <span className="w-20"></span>
            <div className="flex">
              {visibleAlignment.split("").map((char, i) => (
                <span key={i} className="w-4 text-center text-muted-foreground">
                  {char}
                </span>
              ))}
            </div>
          </div>

          {/* User sequence */}
          <div className="flex items-center gap-2">
            <span className="w-20 text-xs text-muted-foreground">Your DNA</span>
            <div className="flex">
              {visibleSeq2.split("").map((base, i) => {
                const absolutePos = viewStart + i
                const isMutation = mutationPositions.has(absolutePos)
                const mutation = mutationTypes.get(absolutePos)
                return (
                  <span
                    key={i}
                    className={`w-4 text-center ${
                      isMutation && mutation ? getMutationColor(mutation.type) : getBaseColor(base)
                    }`}
                  >
                    {base}
                  </span>
                )
              })}
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 pt-2">
          <Badge variant="outline" className="text-[hsl(var(--dna-guanine))] border-[hsl(var(--dna-guanine))]/30">
            SNP
          </Badge>
          <Badge variant="outline" className="text-[hsl(var(--dna-cytosine))] border-[hsl(var(--dna-cytosine))]/30">
            Insertion
          </Badge>
          <Badge variant="outline" className="text-destructive border-destructive/30">
            Deletion
          </Badge>
          <Badge variant="outline" className="text-accent border-accent/30">
            Frameshift
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
