"use client"

import { useState } from "react"
import AppShell from "@/components/app-shell"
import SequenceInput from "@/components/sequence-input"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function AnalyzePage() {
  const [analysisResult, setAnalysisResult] = useState<{
    userSeq: string
    refSeq: string
    refName: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleSequenceSubmit = async (userSeq: string, refSeq: string, refName: string) => {
    setIsLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setAnalysisResult({ userSeq, refSeq, refName })
    setIsLoading(false)
  }

  return (
    <AppShell>
      <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-4 sm:mb-6 lg:mb-8">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2">
              DNA <span className="text-primary">Analysis</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Upload your sequence and compare against reference genes.
            </p>
          </div>

          <SequenceInput onSequenceSubmit={handleSequenceSubmit} isLoading={isLoading} />

          {analysisResult && (
            <div className="mt-4 sm:mt-6 p-4 sm:p-6 rounded-xl bg-card/50 backdrop-blur border border-primary">
              <h3 className="text-base sm:text-lg font-semibold mb-2 sm:mb-4 text-primary">Analysis Ready</h3>
              <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4">
                Comparing your sequence ({analysisResult.userSeq.length} bp) against {analysisResult.refName}
              </p>
              <Link
                href={`/results?user=${encodeURIComponent(analysisResult.userSeq.slice(0, 500))}&ref=${encodeURIComponent(analysisResult.refSeq.slice(0, 500))}&name=${encodeURIComponent(analysisResult.refName)}`}
              >
                <Button className="w-full sm:w-auto bg-primary text-primary-foreground hover:bg-primary/90 haptic-press">
                  View Results
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
