"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import type { ComparisonResult } from "@/lib/sequence-alignment"
import { BarChart3, Dna, AlertTriangle, CheckCircle2 } from "lucide-react"

interface StatisticsPanelProps {
  result: ComparisonResult
}

export default function StatisticsPanel({ result }: StatisticsPanelProps) {
  const { statistics } = result

  const stats = [
    {
      label: "Sequence Identity",
      value: statistics.identity.toFixed(1),
      suffix: "%",
      progress: statistics.identity,
      color:
        statistics.identity > 95
          ? "bg-primary"
          : statistics.identity > 85
            ? "bg-[hsl(var(--dna-guanine))]"
            : "bg-destructive",
    },
    {
      label: "Coverage",
      value: statistics.coverage.toFixed(1),
      suffix: "%",
      progress: statistics.coverage,
      color: "bg-accent",
    },
    {
      label: "GC Content (Ref)",
      value: statistics.gcContentRef.toFixed(1),
      suffix: "%",
      progress: statistics.gcContentRef,
      color: "bg-[hsl(var(--dna-cytosine))]",
    },
    {
      label: "GC Content (User)",
      value: statistics.gcContentUser.toFixed(1),
      suffix: "%",
      progress: statistics.gcContentUser,
      color: "bg-[hsl(var(--dna-guanine))]",
    },
  ]

  const mutationStats = [
    { label: "SNPs", value: statistics.snpCount, icon: Dna, color: "text-[hsl(var(--dna-guanine))]" },
    {
      label: "Insertions",
      value: statistics.insertionCount,
      icon: CheckCircle2,
      color: "text-[hsl(var(--dna-cytosine))]",
    },
    { label: "Deletions", value: statistics.deletionCount, icon: AlertTriangle, color: "text-destructive" },
    { label: "Frameshifts", value: statistics.frameshiftCount, icon: AlertTriangle, color: "text-accent" },
  ]

  const effectStats = [
    {
      label: "Silent",
      value: statistics.silentMutations,
      desc: "No amino acid change",
      color: "bg-primary/20 text-primary",
    },
    {
      label: "Missense",
      value: statistics.missenseMutations,
      desc: "Different amino acid",
      color: "bg-[hsl(var(--dna-guanine))]/20 text-[hsl(var(--dna-guanine))]",
    },
    {
      label: "Nonsense",
      value: statistics.nonsenseMutations,
      desc: "Premature stop",
      color: "bg-destructive/20 text-destructive",
    },
  ]

  return (
    <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {/* Alignment Statistics */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2 px-3 sm:px-6">
          <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
            <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 text-primary" />
            Alignment Statistics
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 sm:space-y-4 px-3 sm:px-6">
          {stats.map((stat) => (
            <div key={stat.label} className="space-y-1">
              <div className="flex justify-between text-xs sm:text-sm">
                <span className="text-muted-foreground">{stat.label}</span>
                <span className="font-medium">
                  {stat.value}
                  {stat.suffix}
                </span>
              </div>
              <Progress value={stat.progress} className="h-1.5 sm:h-2" />
            </div>
          ))}
          <div className="pt-2 border-t border-border space-y-1">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-muted-foreground">Aligned Length</span>
              <span className="font-medium">{statistics.alignedLength} bp</span>
            </div>
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-muted-foreground">Reference Length</span>
              <span className="font-medium">{statistics.totalLength} bp</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mutation Counts */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="pb-2 px-3 sm:px-6">
          <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
            <Dna className="h-3 w-3 sm:h-4 sm:w-4 text-accent" />
            Mutation Types
          </CardTitle>
        </CardHeader>
        <CardContent className="px-3 sm:px-6">
          <div className="grid grid-cols-2 gap-2 sm:gap-4">
            {mutationStats.map((stat) => (
              <div key={stat.label} className="p-2 sm:p-3 rounded-lg bg-background/50 border border-border">
                <div className="flex items-center gap-1.5 sm:gap-2 mb-1">
                  <stat.icon className={`h-3 w-3 sm:h-4 sm:w-4 ${stat.color}`} />
                  <span className="text-[10px] sm:text-xs text-muted-foreground">{stat.label}</span>
                </div>
                <div className={`text-lg sm:text-2xl font-bold ${stat.color}`}>{stat.value}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-border">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-muted-foreground">Total Mutations</span>
              <span className="font-bold text-foreground">
                {statistics.snpCount +
                  statistics.insertionCount +
                  statistics.deletionCount +
                  statistics.frameshiftCount}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Mutation Effects */}
      <Card className="bg-card/50 backdrop-blur border-border md:col-span-2 lg:col-span-1">
        <CardHeader className="pb-2 px-3 sm:px-6">
          <CardTitle className="text-xs sm:text-sm flex items-center gap-2">
            <AlertTriangle className="h-3 w-3 sm:h-4 sm:w-4 text-[hsl(var(--dna-guanine))]" />
            Mutation Effects (SNPs)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 sm:space-y-3 px-3 sm:px-6">
          {effectStats.map((stat) => (
            <div key={stat.label} className={`p-2 sm:p-3 rounded-lg ${stat.color}`}>
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-xs sm:text-sm">{stat.label}</div>
                  <div className="text-[10px] sm:text-xs opacity-80">{stat.desc}</div>
                </div>
                <div className="text-xl sm:text-2xl font-bold">{stat.value}</div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
