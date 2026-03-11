"use client"

import { useSearchParams } from "next/navigation"
import { useMemo, useState, Suspense } from "react"
import AppShell from "@/components/app-shell"
import AlignmentViewer from "@/components/alignment-viewer"
import StatisticsPanel from "@/components/statistics-panel"
import MutationList from "@/components/mutation-list"
import RiskDashboard from "@/components/risk-dashboard"
import Results3DViewer from "@/components/results-3d-viewer"
import ExportPanel from "@/components/export-panel"
import { compareSequences } from "@/lib/sequence-alignment"
import { generateRiskSummary } from "@/lib/risk-analysis"
import { sampleReferenceSequences } from "@/lib/dna-utils"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dna, BarChart3, List, AlertTriangle, Eye, Download } from "lucide-react"

function ResultsContent() {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState("overview")

  const userSeq =
    searchParams.get("user") ||
    sampleReferenceSequences.HBB.sequence
      .split("")
      .map((b, i) => {
        if ([20, 45, 78, 120, 189].includes(i)) {
          const bases = ["A", "T", "G", "C"]
          return bases.filter((x) => x !== b)[Math.floor(Math.random() * 3)]
        }
        return b
      })
      .join("")

  const refSeq = searchParams.get("ref") || sampleReferenceSequences.HBB.sequence
  const refName = searchParams.get("name") || "HBB Gene Fragment"

  const result = useMemo(() => compareSequences(userSeq, refSeq), [userSeq, refSeq])
  const riskSummary = useMemo(() => generateRiskSummary(result.mutations), [result.mutations])

  const handleMutationSelect = (mutation: { position: number }) => {
    console.log("Selected mutation at position:", mutation.position)
  }

  return (
    <AppShell>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-6">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 flex items-center gap-2">
              <Dna className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-primary" />
              Analysis <span className="text-primary">Results</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Comparing: <span className="text-foreground font-medium">{refName}</span>
            </p>

            {/* Quick Stats */}
            <div className="flex items-center gap-4 sm:gap-6 mt-3">
              <div>
                <div className="text-lg sm:text-xl lg:text-2xl font-bold text-primary">
                  {result.statistics.identity.toFixed(1)}%
                </div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">Identity</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl lg:text-2xl font-bold">{result.mutations.length}</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">Mutations</div>
              </div>
              <div>
                <div className="text-lg sm:text-xl lg:text-2xl font-bold">{result.statistics.alignmentScore}</div>
                <div className="text-[10px] sm:text-xs text-muted-foreground">Score</div>
              </div>
            </div>
          </div>

          {/* Tabs Navigation - Horizontal scroll on mobile */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
              <TabsList className="w-max sm:w-full h-auto p-1 inline-flex sm:flex">
                <TabsTrigger value="overview" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Overview
                </TabsTrigger>
                <TabsTrigger value="alignment" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <Dna className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Alignment
                </TabsTrigger>
                <TabsTrigger value="mutations" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <List className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Mutations
                </TabsTrigger>
                <TabsTrigger value="risk" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <AlertTriangle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Risk
                </TabsTrigger>
                <TabsTrigger value="3d" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  3D
                </TabsTrigger>
                <TabsTrigger value="export" className="gap-1.5 py-2 px-3 text-xs sm:text-sm">
                  <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  Export
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              <StatisticsPanel result={result} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <RiskDashboard mutations={result.mutations} />
                <Results3DViewer
                  sequence={userSeq}
                  mutations={result.mutations}
                  onMutationFocus={handleMutationSelect}
                />
              </div>
            </TabsContent>

            {/* Alignment Tab */}
            <TabsContent value="alignment">
              <AlignmentViewer alignment={result.alignment} mutations={result.mutations} refName={refName} />
            </TabsContent>

            {/* Mutations Tab */}
            <TabsContent value="mutations">
              <MutationList mutations={result.mutations} onMutationSelect={handleMutationSelect} />
            </TabsContent>

            {/* Risk Tab */}
            <TabsContent value="risk" className="space-y-4">
              <RiskDashboard mutations={result.mutations} />
              <MutationList mutations={result.mutations} onMutationSelect={handleMutationSelect} />
            </TabsContent>

            {/* 3D View Tab */}
            <TabsContent value="3d">
              <Results3DViewer sequence={userSeq} mutations={result.mutations} onMutationFocus={handleMutationSelect} />
            </TabsContent>

            {/* Export Tab */}
            <TabsContent value="export" className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ExportPanel
                result={result}
                riskSummary={riskSummary}
                userSequence={userSeq}
                refSequence={refSeq}
                refName={refName}
              />
              <StatisticsPanel result={result} />
            </TabsContent>
          </Tabs>

          {/* Disclaimer */}
          <div className="mt-6 p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
            <h3 className="font-semibold mb-1.5 text-xs sm:text-sm text-[hsl(var(--dna-guanine))]">
              Educational Disclaimer
            </h3>
            <p className="text-[10px] sm:text-xs text-muted-foreground leading-relaxed">
              Chrom-X is for educational purposes only. Not intended for medical diagnosis or clinical decision-making.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  )
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background flex items-center justify-center">
          <div className="animate-pulse text-muted-foreground text-sm">Loading results...</div>
        </main>
      }
    >
      <ResultsContent />
    </Suspense>
  )
}
