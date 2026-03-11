"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { ComparisonResult } from "@/lib/sequence-alignment"
import type { RiskSummary } from "@/lib/risk-analysis"
import { Download, FileText, FileJson, Copy, Check, Printer } from "lucide-react"

interface ExportPanelProps {
  result: ComparisonResult
  riskSummary: RiskSummary
  userSequence: string
  refSequence: string
  refName: string
}

export default function ExportPanel({ result, riskSummary, userSequence, refSequence, refName }: ExportPanelProps) {
  const [copied, setCopied] = useState(false)

  const generateTextReport = () => {
    const report = `
CHROM-X DNA ANALYSIS REPORT
============================
Generated: ${new Date().toLocaleString()}

REFERENCE GENE: ${refName}
Reference Length: ${refSequence.length} bp
User Sequence Length: ${userSequence.length} bp

ALIGNMENT STATISTICS
--------------------
Sequence Identity: ${result.statistics.identity.toFixed(2)}%
Coverage: ${result.statistics.coverage.toFixed(2)}%
GC Content (Reference): ${result.statistics.gcContentRef.toFixed(2)}%
GC Content (User): ${result.statistics.gcContentUser.toFixed(2)}%

MUTATION SUMMARY
----------------
Total Mutations: ${result.mutations.length}
- SNPs: ${result.statistics.snpCount}
- Insertions: ${result.statistics.insertionCount}
- Deletions: ${result.statistics.deletionCount}
- Frameshifts: ${result.statistics.frameshiftCount}

SNP EFFECTS
-----------
- Silent Mutations: ${result.statistics.silentMutations}
- Missense Mutations: ${result.statistics.missenseMutations}
- Nonsense Mutations: ${result.statistics.nonsenseMutations}

RISK ASSESSMENT
---------------
Overall Risk Score: ${riskSummary.overallRiskScore.toFixed(1)}
Highest Risk Level: ${riskSummary.highestRisk.toUpperCase()}

Risk Distribution:
- Benign: ${riskSummary.byRiskLevel.benign}
- Low: ${riskSummary.byRiskLevel.low}
- Moderate: ${riskSummary.byRiskLevel.moderate}
- High: ${riskSummary.byRiskLevel.high}
- Pathogenic: ${riskSummary.byRiskLevel.pathogenic}

MUTATION DETAILS
----------------
${result.mutations
  .map(
    (m, i) => `
${i + 1}. Position ${m.refPosition + 1}
   Type: ${m.type.toUpperCase()}
   Change: ${m.refBase} → ${m.userBase}
   Context: ${m.context}
   ${m.aminoAcidChange ? `Amino Acid: ${m.aminoAcidChange.original} → ${m.aminoAcidChange.mutated} (${m.aminoAcidChange.isSilent ? "Silent" : "Non-silent"})` : ""}
`,
  )
  .join("")}

RECOMMENDATIONS
---------------
${riskSummary.recommendations.map((r, i) => `${i + 1}. ${r}`).join("\n")}

DISCLAIMER
----------
This report is for educational purposes only.
Not intended for medical diagnosis or clinical use.
Consult a qualified healthcare professional for medical advice.

============================
End of Report
    `.trim()

    return report
  }

  const generateJSONReport = () => {
    return JSON.stringify(
      {
        metadata: {
          generated: new Date().toISOString(),
          platform: "Chrom-X",
          version: "1.0.0",
        },
        reference: {
          name: refName,
          length: refSequence.length,
          gcContent: result.statistics.gcContentRef,
        },
        userSequence: {
          length: userSequence.length,
          gcContent: result.statistics.gcContentUser,
        },
        alignment: {
          identity: result.statistics.identity,
          coverage: result.statistics.coverage,
          alignedLength: result.statistics.alignedLength,
        },
        mutations: {
          total: result.mutations.length,
          snps: result.statistics.snpCount,
          insertions: result.statistics.insertionCount,
          deletions: result.statistics.deletionCount,
          frameshifts: result.statistics.frameshiftCount,
          effects: {
            silent: result.statistics.silentMutations,
            missense: result.statistics.missenseMutations,
            nonsense: result.statistics.nonsenseMutations,
          },
          details: result.mutations.map((m) => ({
            position: m.refPosition + 1,
            type: m.type,
            refBase: m.refBase,
            userBase: m.userBase,
            context: m.context,
            aminoAcidChange: m.aminoAcidChange,
          })),
        },
        riskAssessment: {
          overallScore: riskSummary.overallRiskScore,
          highestRisk: riskSummary.highestRisk,
          distribution: riskSummary.byRiskLevel,
          criticalCount: riskSummary.criticalMutations.length,
        },
        recommendations: riskSummary.recommendations,
      },
      null,
      2,
    )
  }

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExportText = () => {
    const report = generateTextReport()
    downloadFile(report, `chromx-report-${Date.now()}.txt`, "text/plain")
  }

  const handleExportJSON = () => {
    const report = generateJSONReport()
    downloadFile(report, `chromx-report-${Date.now()}.json`, "application/json")
  }

  const handleCopyReport = async () => {
    const report = generateTextReport()
    await navigator.clipboard.writeText(report)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <Card className="bg-card/50 backdrop-blur border-border">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Download className="h-5 w-5 text-primary" />
          Export Results
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">
          Download your analysis results in various formats for sharing or record keeping.
        </p>

        <div className="grid grid-cols-2 gap-3">
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExportText}>
            <FileText className="h-4 w-4" />
            Export as TXT
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handleExportJSON}>
            <FileJson className="h-4 w-4" />
            Export as JSON
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handleCopyReport}>
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Report
              </>
            )}
          </Button>
          <Button variant="outline" className="gap-2 bg-transparent" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>

        <div className="p-3 rounded-lg bg-[hsl(var(--dna-guanine))]/10 border border-[hsl(var(--dna-guanine))]/20">
          <div className="flex items-start gap-2">
            <Badge
              variant="outline"
              className="mt-0.5 text-[hsl(var(--dna-guanine))] border-[hsl(var(--dna-guanine))]/30"
            >
              Note
            </Badge>
            <p className="text-xs text-muted-foreground">
              Reports are for educational purposes only. This analysis should not be used for medical diagnosis. Always
              consult healthcare professionals for medical advice.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
