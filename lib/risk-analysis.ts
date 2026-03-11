// Mutation risk analysis and prediction system

import type { MutationInfo } from "./sequence-alignment"
import { aminoAcidNames } from "./sequence-alignment"

export type RiskLevel = "benign" | "low" | "moderate" | "high" | "pathogenic" | "unknown"

export interface RiskAssessment {
  mutation: MutationInfo
  riskLevel: RiskLevel
  riskScore: number // 0-100
  confidence: number // 0-100
  category: string
  description: string
  biologicalImpact: string
  proteinEffect: string
  recommendations: string[]
  references: string[]
}

export interface RiskSummary {
  totalMutations: number
  byRiskLevel: Record<RiskLevel, number>
  overallRiskScore: number
  highestRisk: RiskLevel
  criticalMutations: RiskAssessment[]
  recommendations: string[]
}

// Amino acid properties for impact assessment
const aminoAcidProperties: Record<
  string,
  {
    hydrophobic: boolean
    charged: boolean
    polar: boolean
    size: "small" | "medium" | "large"
    aromatic: boolean
  }
> = {
  A: { hydrophobic: true, charged: false, polar: false, size: "small", aromatic: false },
  V: { hydrophobic: true, charged: false, polar: false, size: "medium", aromatic: false },
  L: { hydrophobic: true, charged: false, polar: false, size: "large", aromatic: false },
  I: { hydrophobic: true, charged: false, polar: false, size: "large", aromatic: false },
  M: { hydrophobic: true, charged: false, polar: false, size: "large", aromatic: false },
  F: { hydrophobic: true, charged: false, polar: false, size: "large", aromatic: true },
  W: { hydrophobic: true, charged: false, polar: false, size: "large", aromatic: true },
  P: { hydrophobic: false, charged: false, polar: false, size: "small", aromatic: false },
  G: { hydrophobic: false, charged: false, polar: false, size: "small", aromatic: false },
  S: { hydrophobic: false, charged: false, polar: true, size: "small", aromatic: false },
  T: { hydrophobic: false, charged: false, polar: true, size: "medium", aromatic: false },
  C: { hydrophobic: true, charged: false, polar: true, size: "small", aromatic: false },
  Y: { hydrophobic: false, charged: false, polar: true, size: "large", aromatic: true },
  N: { hydrophobic: false, charged: false, polar: true, size: "medium", aromatic: false },
  Q: { hydrophobic: false, charged: false, polar: true, size: "medium", aromatic: false },
  D: { hydrophobic: false, charged: true, polar: true, size: "medium", aromatic: false },
  E: { hydrophobic: false, charged: true, polar: true, size: "medium", aromatic: false },
  K: { hydrophobic: false, charged: true, polar: true, size: "large", aromatic: false },
  R: { hydrophobic: false, charged: true, polar: true, size: "large", aromatic: false },
  H: { hydrophobic: false, charged: true, polar: true, size: "medium", aromatic: true },
  "*": { hydrophobic: false, charged: false, polar: false, size: "small", aromatic: false },
}

// Known pathogenic mutation patterns (simplified for demo)
const knownPathogenicPatterns = [
  { pattern: "stop_gain", description: "Premature stop codon introduction" },
  { pattern: "frameshift", description: "Reading frame disruption" },
  { pattern: "splice_site", description: "Splice site alteration" },
]

// Assess single mutation risk
export function assessMutationRisk(mutation: MutationInfo): RiskAssessment {
  let riskScore = 0
  let confidence = 70 // Base confidence
  let category = "Unknown"
  let description = ""
  let biologicalImpact = ""
  let proteinEffect = ""
  const recommendations: string[] = []
  const references: string[] = []

  // Assess based on mutation type
  switch (mutation.type) {
    case "frameshift":
      riskScore = 85
      confidence = 90
      category = "High Impact - Frameshift"
      description = "Frameshift mutations alter the reading frame, changing all downstream amino acids."
      biologicalImpact = "Severe disruption of protein structure and function"
      proteinEffect = "Complete alteration of protein sequence downstream of mutation"
      recommendations.push("Frameshift mutations typically result in non-functional proteins")
      recommendations.push("Consider functional impact on protein activity")
      references.push("ACMG/AMP Guidelines for Variant Classification")
      break

    case "insertion":
      riskScore = 45
      confidence = 75
      category = "Moderate Impact - Insertion"
      description = "In-frame insertion adds extra amino acids to the protein."
      biologicalImpact = "Potential disruption of protein structure"
      proteinEffect = "Additional amino acid(s) inserted into protein chain"
      recommendations.push("Assess location within protein functional domains")
      recommendations.push("Consider if insertion disrupts critical motifs")
      break

    case "deletion":
      riskScore = 50
      confidence = 75
      category = "Moderate Impact - Deletion"
      description = "In-frame deletion removes amino acids from the protein."
      biologicalImpact = "Potential loss of critical protein regions"
      proteinEffect = "Amino acid(s) removed from protein chain"
      recommendations.push("Evaluate if deleted region is functionally important")
      recommendations.push("Check for disruption of protein-protein interaction sites")
      break

    case "snp":
      if (mutation.aminoAcidChange) {
        const { original, mutated, isSilent } = mutation.aminoAcidChange

        if (isSilent) {
          riskScore = 5
          confidence = 95
          category = "Benign - Silent Mutation"
          description = "Silent mutation does not change the amino acid sequence."
          biologicalImpact = "No direct effect on protein structure"
          proteinEffect = `Same amino acid: ${aminoAcidNames[original] || original}`
          recommendations.push("Generally considered benign")
          recommendations.push("May affect mRNA stability or codon usage in rare cases")
        } else if (mutated === "*") {
          riskScore = 90
          confidence = 95
          category = "High Impact - Nonsense"
          description = "Nonsense mutation introduces a premature stop codon."
          biologicalImpact = "Truncated protein, likely non-functional"
          proteinEffect = `${aminoAcidNames[original]} → Stop codon (protein truncation)`
          recommendations.push("High likelihood of pathogenicity")
          recommendations.push("Consider position - early truncation more severe")
          references.push("ClinVar Database")
        } else {
          // Assess missense mutation severity
          const origProps = aminoAcidProperties[original]
          const mutProps = aminoAcidProperties[mutated]

          if (origProps && mutProps) {
            // Calculate property change severity
            let severityScore = 0

            if (origProps.charged !== mutProps.charged) severityScore += 25
            if (origProps.hydrophobic !== mutProps.hydrophobic) severityScore += 20
            if (origProps.polar !== mutProps.polar) severityScore += 15
            if (origProps.size !== mutProps.size) severityScore += 15
            if (origProps.aromatic !== mutProps.aromatic) severityScore += 10

            riskScore = Math.min(75, 15 + severityScore)
            confidence = 65

            if (severityScore > 40) {
              category = "Moderate-High Impact - Non-conservative"
              description = "Non-conservative substitution significantly changes amino acid properties."
            } else if (severityScore > 20) {
              category = "Moderate Impact - Semi-conservative"
              description = "Semi-conservative substitution moderately changes amino acid properties."
            } else {
              category = "Low Impact - Conservative"
              description = "Conservative substitution maintains similar amino acid properties."
            }

            biologicalImpact = `Change from ${origProps.charged ? "charged" : origProps.polar ? "polar" : "hydrophobic"} to ${mutProps.charged ? "charged" : mutProps.polar ? "polar" : "hydrophobic"}`
            proteinEffect = `${aminoAcidNames[original]} → ${aminoAcidNames[mutated]}`
          }

          recommendations.push("Consider protein structure and functional domains")
          recommendations.push("Check conservation across species")
        }
      }
      break
  }

  // Determine risk level from score
  let riskLevel: RiskLevel
  if (riskScore >= 80) riskLevel = "pathogenic"
  else if (riskScore >= 60) riskLevel = "high"
  else if (riskScore >= 40) riskLevel = "moderate"
  else if (riskScore >= 20) riskLevel = "low"
  else if (riskScore >= 5) riskLevel = "benign"
  else riskLevel = "unknown"

  return {
    mutation,
    riskLevel,
    riskScore,
    confidence,
    category,
    description,
    biologicalImpact,
    proteinEffect,
    recommendations,
    references,
  }
}

// Generate comprehensive risk summary
export function generateRiskSummary(mutations: MutationInfo[]): RiskSummary {
  const assessments = mutations.map(assessMutationRisk)

  const byRiskLevel: Record<RiskLevel, number> = {
    benign: 0,
    low: 0,
    moderate: 0,
    high: 0,
    pathogenic: 0,
    unknown: 0,
  }

  assessments.forEach((a) => {
    byRiskLevel[a.riskLevel]++
  })

  // Calculate overall risk score (weighted average)
  const weights: Record<RiskLevel, number> = {
    benign: 0,
    low: 1,
    moderate: 2,
    high: 3,
    pathogenic: 4,
    unknown: 1,
  }

  let weightedSum = 0
  let totalWeight = 0
  assessments.forEach((a) => {
    weightedSum += a.riskScore * weights[a.riskLevel]
    totalWeight += weights[a.riskLevel]
  })

  const overallRiskScore = totalWeight > 0 ? weightedSum / totalWeight : 0

  // Determine highest risk level
  let highestRisk: RiskLevel = "benign"
  const riskOrder: RiskLevel[] = ["pathogenic", "high", "moderate", "low", "benign", "unknown"]
  for (const level of riskOrder) {
    if (byRiskLevel[level] > 0) {
      highestRisk = level
      break
    }
  }

  // Get critical mutations (high or pathogenic)
  const criticalMutations = assessments.filter((a) => a.riskLevel === "pathogenic" || a.riskLevel === "high")

  // Generate recommendations
  const recommendations: string[] = []
  if (byRiskLevel.pathogenic > 0) {
    recommendations.push("Pathogenic variants detected - consult genetic counselor")
  }
  if (byRiskLevel.high > 0) {
    recommendations.push("High-risk variants present - further analysis recommended")
  }
  if (criticalMutations.some((m) => m.mutation.type === "frameshift")) {
    recommendations.push("Frameshift mutations may severely impact protein function")
  }
  if (mutations.length > 10) {
    recommendations.push("High mutation load detected - consider comprehensive testing")
  }

  recommendations.push("This is for educational purposes only - not medical advice")

  return {
    totalMutations: mutations.length,
    byRiskLevel,
    overallRiskScore,
    highestRisk,
    criticalMutations,
    recommendations,
  }
}

// Get risk level color
export function getRiskLevelColor(level: RiskLevel): string {
  switch (level) {
    case "benign":
      return "text-primary bg-primary/10 border-primary/20"
    case "low":
      return "text-[hsl(var(--dna-cytosine))] bg-[hsl(var(--dna-cytosine))]/10 border-[hsl(var(--dna-cytosine))]/20"
    case "moderate":
      return "text-[hsl(var(--dna-guanine))] bg-[hsl(var(--dna-guanine))]/10 border-[hsl(var(--dna-guanine))]/20"
    case "high":
      return "text-orange-500 bg-orange-500/10 border-orange-500/20"
    case "pathogenic":
      return "text-destructive bg-destructive/10 border-destructive/20"
    default:
      return "text-muted-foreground bg-muted/10 border-muted/20"
  }
}

// Get risk level icon name
export function getRiskLevelIcon(level: RiskLevel): string {
  switch (level) {
    case "benign":
      return "check-circle"
    case "low":
      return "info"
    case "moderate":
      return "alert-circle"
    case "high":
      return "alert-triangle"
    case "pathogenic":
      return "x-circle"
    default:
      return "help-circle"
  }
}
