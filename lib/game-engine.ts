// DNA Editing Game Engine

import { translateToProtein } from "./dna-utils"

export type Nucleotide = "A" | "T" | "G" | "C"

export interface GameMutation {
  position: number
  originalBase: Nucleotide
  mutatedBase: Nucleotide
  isFixed: boolean
  type: "snp" | "deletion" | "insertion"
}

export interface GameLevel {
  id: number
  name: string
  description: string
  difficulty: "easy" | "medium" | "hard" | "expert"
  targetSequence: string
  mutatedSequence: string
  mutations: GameMutation[]
  timeLimit?: number // seconds
  hints: string[]
  proteinName: string
  educationalInfo: string
}

export interface GameState {
  currentLevel: number
  currentSequence: string
  score: number
  moves: number
  timeElapsed: number
  isComplete: boolean
  fixedMutations: number
  totalMutations: number
  streak: number
  achievements: string[]
}

export interface GameAction {
  type: "replace" | "insert" | "delete"
  position: number
  newBase?: Nucleotide
}

export interface MoveResult {
  success: boolean
  message: string
  pointsEarned: number
  proteinChange?: {
    before: string
    after: string
    improved: boolean
  }
  stabilityChange?: number
}

// Pre-defined game levels
export const gameLevels: GameLevel[] = [
  {
    id: 1,
    name: "Sickle Cell Fix",
    description: "Fix the famous sickle cell mutation in the HBB gene",
    difficulty: "easy",
    targetSequence: "ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCC",
    mutatedSequence: "ATGGTGCACCTGACTCCTGTGGAGAAGTCTGCC",
    mutations: [{ position: 17, originalBase: "A", mutatedBase: "T", isFixed: false, type: "snp" }],
    hints: [
      "Look for the single nucleotide change",
      "The mutation causes Glu to Val substitution",
      "Position 17 is affected",
    ],
    proteinName: "Hemoglobin Beta",
    educationalInfo:
      "The sickle cell mutation (HbS) changes glutamic acid to valine at position 6 of the beta-globin chain, causing red blood cells to become sickle-shaped under low oxygen conditions.",
  },
  {
    id: 2,
    name: "BRCA1 Repair",
    description: "Repair multiple mutations in a BRCA1 gene segment",
    difficulty: "medium",
    targetSequence: "ATGGATTTATCTGCTCTTCGCGTTGAAGAAGTACAAAATGTC",
    mutatedSequence: "ATGGATTTATCTGCTCTTCGCGTTGAGGAAGTACGAAATGTC",
    mutations: [
      { position: 26, originalBase: "A", mutatedBase: "G", isFixed: false, type: "snp" },
      { position: 33, originalBase: "A", mutatedBase: "G", isFixed: false, type: "snp" },
    ],
    hints: ["Two SNPs need to be corrected", "Check positions 26 and 33", "Both mutations affect protein function"],
    proteinName: "BRCA1 Tumor Suppressor",
    educationalInfo:
      "BRCA1 is crucial for DNA repair. Mutations in this gene significantly increase the risk of breast and ovarian cancers.",
  },
  {
    id: 3,
    name: "Frameshift Recovery",
    description: "Fix a deletion that causes a frameshift mutation",
    difficulty: "hard",
    targetSequence: "ATGCGATCGATCGATCGATCGATCGATCGATCG",
    mutatedSequence: "ATGCGATCGTCGATCGATCGATCGATCGATCG",
    mutations: [{ position: 9, originalBase: "A", mutatedBase: "A", isFixed: false, type: "deletion" }],
    hints: ["A nucleotide is missing", "Insertion is needed at position 9", "The missing base is 'A'"],
    proteinName: "Generic Protein",
    educationalInfo:
      "Frameshift mutations alter the reading frame of the genetic code, often leading to completely non-functional proteins.",
  },
  {
    id: 4,
    name: "TP53 Guardian",
    description: "Restore the Guardian of the Genome",
    difficulty: "hard",
    targetSequence: "ATGGAGGAGCCGCAGTCAGATCCTAGCGTCGAGCCCCCT",
    mutatedSequence: "ATGGAGGAGCCGCAGTCAGGTCCTAGCGTCGAGCCGCCT",
    mutations: [
      { position: 18, originalBase: "A", mutatedBase: "G", isFixed: false, type: "snp" },
      { position: 34, originalBase: "C", mutatedBase: "G", isFixed: false, type: "snp" },
    ],
    hints: [
      "TP53 is called the Guardian of the Genome",
      "Two critical mutations to fix",
      "Positions 18 and 34 are affected",
    ],
    proteinName: "p53 Tumor Suppressor",
    educationalInfo:
      "TP53 is mutated in over 50% of human cancers. It regulates cell cycle, apoptosis, and DNA repair.",
  },
  {
    id: 5,
    name: "Multi-Mutation Challenge",
    description: "Fix multiple types of mutations in a complex sequence",
    difficulty: "expert",
    targetSequence: "ATGCGATCGATCGATCGATCGATCGATCGATCGATCGATCGATCG",
    mutatedSequence: "ATGCGTTCGTTCGATCGATCGATCGAACGATCGATCGATCGATCG",
    mutations: [
      { position: 6, originalBase: "A", mutatedBase: "T", isFixed: false, type: "snp" },
      { position: 10, originalBase: "A", mutatedBase: "T", isFixed: false, type: "snp" },
      { position: 27, originalBase: "T", mutatedBase: "A", isFixed: false, type: "snp" },
    ],
    hints: [
      "Three mutations need correction",
      "Pay attention to base pairing rules",
      "Track protein changes as you edit",
    ],
    proteinName: "Test Protein",
    educationalInfo: "Complex mutations can have additive or synergistic effects on protein function.",
  },
]

// Calculate score for a move
export function calculateMoveScore(
  action: GameAction,
  mutation: GameMutation | undefined,
  isCorrect: boolean,
  streak: number,
): number {
  let baseScore = 0

  if (isCorrect) {
    switch (action.type) {
      case "replace":
        baseScore = 100
        break
      case "insert":
        baseScore = 150
        break
      case "delete":
        baseScore = 125
        break
    }

    // Streak bonus
    baseScore += streak * 25
  } else {
    baseScore = -25 // Penalty for wrong move
  }

  return baseScore
}

// Check if a sequence matches target
export function checkSequenceMatch(
  current: string,
  target: string,
): {
  matches: boolean
  matchPercentage: number
  differences: number[]
} {
  const maxLen = Math.max(current.length, target.length)
  let matchCount = 0
  const differences: number[] = []

  for (let i = 0; i < maxLen; i++) {
    if (current[i] === target[i]) {
      matchCount++
    } else {
      differences.push(i)
    }
  }

  return {
    matches: current === target,
    matchPercentage: (matchCount / maxLen) * 100,
    differences,
  }
}

// Apply game action to sequence
export function applyAction(
  sequence: string,
  action: GameAction,
  targetSequence: string,
): { newSequence: string; result: MoveResult } {
  let newSequence = sequence
  let success = false
  let message = ""
  const pointsEarned = 0

  const targetBase = targetSequence[action.position]
  const currentBase = sequence[action.position]

  switch (action.type) {
    case "replace":
      if (action.newBase) {
        newSequence = sequence.slice(0, action.position) + action.newBase + sequence.slice(action.position + 1)
        success = action.newBase === targetBase
        message = success
          ? `Correct! ${currentBase} → ${action.newBase}`
          : `${action.newBase} is not the correct base at this position`
      }
      break

    case "insert":
      if (action.newBase) {
        newSequence = sequence.slice(0, action.position) + action.newBase + sequence.slice(action.position)
        // Check if this brings us closer to target
        const beforeMatch = checkSequenceMatch(sequence, targetSequence)
        const afterMatch = checkSequenceMatch(newSequence, targetSequence)
        success = afterMatch.matchPercentage > beforeMatch.matchPercentage
        message = success ? "Insertion improved sequence alignment" : "Insertion did not help"
      }
      break

    case "delete":
      newSequence = sequence.slice(0, action.position) + sequence.slice(action.position + 1)
      const beforeDel = checkSequenceMatch(sequence, targetSequence)
      const afterDel = checkSequenceMatch(newSequence, targetSequence)
      success = afterDel.matchPercentage > beforeDel.matchPercentage
      message = success ? "Deletion improved sequence alignment" : "Deletion did not help"
      break
  }

  // Calculate protein change
  const proteinBefore = translateToProtein(sequence)
  const proteinAfter = translateToProtein(newSequence)
  const targetProtein = translateToProtein(targetSequence)

  const beforeSimilarity = calculateProteinSimilarity(proteinBefore, targetProtein)
  const afterSimilarity = calculateProteinSimilarity(proteinAfter, targetProtein)

  return {
    newSequence,
    result: {
      success,
      message,
      pointsEarned,
      proteinChange: {
        before: proteinBefore,
        after: proteinAfter,
        improved: afterSimilarity > beforeSimilarity,
      },
      stabilityChange: afterSimilarity - beforeSimilarity,
    },
  }
}

function calculateProteinSimilarity(protein1: string, protein2: string): number {
  const maxLen = Math.max(protein1.length, protein2.length)
  if (maxLen === 0) return 100

  let matches = 0
  for (let i = 0; i < maxLen; i++) {
    if (protein1[i] === protein2[i]) matches++
  }

  return (matches / maxLen) * 100
}

// Get complement base
export function getComplementBase(base: Nucleotide): Nucleotide {
  const complements: Record<Nucleotide, Nucleotide> = {
    A: "T",
    T: "A",
    G: "C",
    C: "G",
  }
  return complements[base]
}

// Generate achievements
export function checkAchievements(state: GameState): string[] {
  const newAchievements: string[] = []

  if (state.score >= 1000 && !state.achievements.includes("score_1000")) {
    newAchievements.push("score_1000")
  }
  if (state.streak >= 5 && !state.achievements.includes("streak_5")) {
    newAchievements.push("streak_5")
  }
  if (state.moves <= 3 && state.isComplete && !state.achievements.includes("efficient")) {
    newAchievements.push("efficient")
  }
  if (state.currentLevel >= 5 && !state.achievements.includes("expert")) {
    newAchievements.push("expert")
  }

  return newAchievements
}

export const achievementInfo: Record<string, { name: string; description: string; icon: string }> = {
  score_1000: { name: "High Scorer", description: "Reach 1000 points", icon: "trophy" },
  streak_5: { name: "On Fire", description: "Get 5 correct moves in a row", icon: "flame" },
  efficient: { name: "Efficient Editor", description: "Complete a level in 3 moves or less", icon: "zap" },
  expert: { name: "Gene Expert", description: "Reach level 5", icon: "award" },
}
