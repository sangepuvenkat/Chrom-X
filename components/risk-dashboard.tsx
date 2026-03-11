"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { generateRiskSummary, getRiskLevelColor, type RiskLevel } from "@/lib/risk-analysis"
import type { MutationInfo } from "@/lib/sequence-alignment"
import { Shield, AlertTriangle, CheckCircle2, Info, Activity } from "lucide-react"

interface RiskDashboardProps {
  mutations: MutationInfo[]
}

export default function RiskDashboard({ mutations }: RiskDashboardProps) {
  const summary = useMemo(() => generateRiskSummary(mutations), [mutations])

  const riskLevelOrder: RiskLevel[] = ["benign", "low", "moderate", "high", "pathogenic"]

  const getRiskBarColor = (level: RiskLevel) => {
    switch (level) {
      case "benign":
        return "bg-primary"
      case "low":
        return "bg-[hsl(var(--dna-cytosine))]"
      case "moderate":
        return "bg-[hsl(var(--dna-guanine))]"
      case "high":
        return "bg-orange-500"
      case "pathogenic":
        return "bg-destructive"
      default:
        return "bg-muted"
    }
  }

  return (
    <div className="space-y-6">
      {/* Overall Risk Score */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            Overall Risk Assessment
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted/20"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={`${summary.overallRiskScore * 2.51} 251`}
                  className={`${
                    summary.overallRiskScore < 30
                      ? "text-primary"
                      : summary.overallRiskScore < 60
                        ? "text-[hsl(var(--dna-guanine))]"
                        : "text-destructive"
                  }`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold">{Math.round(summary.overallRiskScore)}</span>
                <span className="text-xs text-muted-foreground">Risk Score</span>
              </div>
            </div>
            <div className="flex-1 space-y-4">
              <div>
                <div className="text-sm text-muted-foreground mb-1">Highest Risk Level</div>
                <Badge className={`${getRiskLevelColor(summary.highestRisk)} text-sm px-3 py-1`}>
                  {summary.highestRisk.toUpperCase()}
                </Badge>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-1">Total Mutations Analyzed</div>
                <div className="text-2xl font-bold">{summary.totalMutations}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Risk Distribution */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Activity className="h-4 w-4 text-accent" />
            Risk Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {riskLevelOrder.map((level) => {
            const count = summary.byRiskLevel[level]
            const percentage = summary.totalMutations > 0 ? (count / summary.totalMutations) * 100 : 0

            return (
              <div key={level} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="capitalize">{level}</span>
                  <span className="text-muted-foreground">
                    {count} ({percentage.toFixed(0)}%)
                  </span>
                </div>
                <div className="h-2 bg-muted/20 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${getRiskBarColor(level)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>

      {/* Critical Mutations Alert */}
      {summary.criticalMutations.length > 0 && (
        <Card className="bg-destructive/10 backdrop-blur border-destructive/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Critical Mutations Detected ({summary.criticalMutations.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {summary.criticalMutations.slice(0, 5).map((assessment, i) => (
              <div key={i} className="p-2 rounded bg-background/50 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Position {assessment.mutation.refPosition + 1}</span>
                  <Badge variant="outline" className="text-destructive border-destructive/30">
                    {assessment.mutation.type}
                  </Badge>
                </div>
                <div className="text-muted-foreground text-xs mt-1">{assessment.category}</div>
              </div>
            ))}
            {summary.criticalMutations.length > 5 && (
              <div className="text-xs text-muted-foreground text-center pt-2">
                +{summary.criticalMutations.length - 5} more critical mutations
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Info className="h-4 w-4 text-[hsl(var(--dna-cytosine))]" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {summary.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                <span className="text-muted-foreground">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
