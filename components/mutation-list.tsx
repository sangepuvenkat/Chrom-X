"use client"

import { useState, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { assessMutationRisk, getRiskLevelColor, type RiskLevel } from "@/lib/risk-analysis"
import type { MutationInfo } from "@/lib/sequence-alignment"
import {
  CheckCircle2,
  Info,
  AlertCircle,
  AlertTriangle,
  XCircle,
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Dna,
} from "lucide-react"

interface MutationListProps {
  mutations: MutationInfo[]
  onMutationSelect?: (mutation: MutationInfo) => void
}

const riskIcons: Record<RiskLevel, typeof CheckCircle2> = {
  benign: CheckCircle2,
  low: Info,
  moderate: AlertCircle,
  high: AlertTriangle,
  pathogenic: XCircle,
  unknown: HelpCircle,
}

export default function MutationList({ mutations, onMutationSelect }: MutationListProps) {
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState<string>("all")
  const [riskFilter, setRiskFilter] = useState<string>("all")
  const [expandedMutation, setExpandedMutation] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState<"position" | "risk">("position")

  const assessedMutations = useMemo(() => {
    return mutations.map((m) => ({
      mutation: m,
      assessment: assessMutationRisk(m),
    }))
  }, [mutations])

  const filteredMutations = useMemo(() => {
    return assessedMutations
      .filter((item) => {
        if (typeFilter !== "all" && item.mutation.type !== typeFilter) return false
        if (riskFilter !== "all" && item.assessment.riskLevel !== riskFilter) return false
        if (searchTerm) {
          const searchLower = searchTerm.toLowerCase()
          return (
            item.mutation.position.toString().includes(searchLower) ||
            item.mutation.type.includes(searchLower) ||
            item.assessment.category.toLowerCase().includes(searchLower)
          )
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === "risk") {
          return b.assessment.riskScore - a.assessment.riskScore
        }
        return a.mutation.position - b.mutation.position
      })
  }, [assessedMutations, typeFilter, riskFilter, searchTerm, sortBy])

  const toggleExpanded = (position: number) => {
    setExpandedMutation(expandedMutation === position ? null : position)
  }

  return (
    <Card className="bg-card/50 backdrop-blur border-border">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Dna className="h-5 w-5 text-primary" />
            Mutation Analysis
          </CardTitle>
          <Badge variant="outline">{mutations.length} mutations</Badge>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 pt-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search mutations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="snp">SNP</SelectItem>
              <SelectItem value="insertion">Insertion</SelectItem>
              <SelectItem value="deletion">Deletion</SelectItem>
              <SelectItem value="frameshift">Frameshift</SelectItem>
            </SelectContent>
          </Select>
          <Select value={riskFilter} onValueChange={setRiskFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Risk" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risk</SelectItem>
              <SelectItem value="pathogenic">Pathogenic</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="moderate">Moderate</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="benign">Benign</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as "position" | "risk")}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="position">By Position</SelectItem>
              <SelectItem value="risk">By Risk</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>

      <CardContent>
        <div className="space-y-2 max-h-[600px] overflow-y-auto pr-2">
          {filteredMutations.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No mutations match your filters</div>
          ) : (
            filteredMutations.map(({ mutation, assessment }) => {
              const RiskIcon = riskIcons[assessment.riskLevel]
              const isExpanded = expandedMutation === mutation.position

              return (
                <div
                  key={mutation.position}
                  className={`rounded-lg border transition-all ${getRiskLevelColor(assessment.riskLevel)}`}
                >
                  {/* Mutation Header */}
                  <button
                    className="w-full p-3 flex items-center justify-between text-left"
                    onClick={() => toggleExpanded(mutation.position)}
                  >
                    <div className="flex items-center gap-3">
                      <RiskIcon className="h-5 w-5" />
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          <span>Position {mutation.refPosition + 1}</span>
                          <Badge variant="outline" className="text-xs">
                            {mutation.type.toUpperCase()}
                          </Badge>
                        </div>
                        <div className="text-sm opacity-80">
                          {mutation.refBase} → {mutation.userBase}
                          {mutation.aminoAcidChange && (
                            <span className="ml-2">
                              ({mutation.aminoAcidChange.original} → {mutation.aminoAcidChange.mutated})
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getRiskLevelColor(assessment.riskLevel)}>{assessment.riskLevel}</Badge>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </div>
                  </button>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="px-3 pb-3 pt-1 border-t border-current/10 space-y-3">
                      <div>
                        <div className="text-xs font-medium mb-1">Category</div>
                        <div className="text-sm">{assessment.category}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium mb-1">Description</div>
                        <div className="text-sm opacity-90">{assessment.description}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <div className="text-xs font-medium mb-1">Risk Score</div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-current/20 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-current rounded-full"
                                style={{ width: `${assessment.riskScore}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{assessment.riskScore}</span>
                          </div>
                        </div>
                        <div>
                          <div className="text-xs font-medium mb-1">Confidence</div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-current/20 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-current rounded-full"
                                style={{ width: `${assessment.confidence}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{assessment.confidence}%</span>
                          </div>
                        </div>
                      </div>
                      {assessment.proteinEffect && (
                        <div>
                          <div className="text-xs font-medium mb-1">Protein Effect</div>
                          <div className="text-sm">{assessment.proteinEffect}</div>
                        </div>
                      )}
                      {assessment.biologicalImpact && (
                        <div>
                          <div className="text-xs font-medium mb-1">Biological Impact</div>
                          <div className="text-sm">{assessment.biologicalImpact}</div>
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-medium mb-1">Context</div>
                        <code className="text-xs bg-background/50 px-2 py-1 rounded">{mutation.context}</code>
                      </div>
                      {onMutationSelect && (
                        <Button size="sm" variant="outline" onClick={() => onMutationSelect(mutation)} className="mt-2">
                          View in 3D
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )
            })
          )}
        </div>
      </CardContent>
    </Card>
  )
}
