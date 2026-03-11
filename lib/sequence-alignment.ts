// Sequence alignment algorithms - BLAST-like local alignment implementation

export interface AlignmentResult {
  alignedSeq1: string
  alignedSeq2: string
  alignmentString: string
  score: number
  identity: number
  gaps: number
  mismatches: number
  startPos1: number
  endPos1: number
  startPos2: number
  endPos2: number
}

export interface MutationInfo {
  position: number
  refPosition: number
  type: "snp" | "insertion" | "deletion" | "frameshift"
  refBase: string
  userBase: string
  context: string
  codonPosition?: number
  aminoAcidChange?: {
    original: string
    mutated: string
    isSilent: boolean
  }
}

// Scoring matrix for DNA alignment
const MATCH_SCORE = 2
const MISMATCH_SCORE = -1
const GAP_PENALTY = -2
const GAP_EXTENSION = -1

// Needleman-Wunsch global alignment algorithm
export function globalAlignment(seq1: string, seq2: string): AlignmentResult {
  const m = seq1.length
  const n = seq2.length

  // Initialize scoring matrix
  const score: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0))
  const traceback: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0))

  // Initialize first row and column with gap penalties
  for (let i = 0; i <= m; i++) {
    score[i][0] = i * GAP_PENALTY
    traceback[i][0] = 1 // Up
  }
  for (let j = 0; j <= n; j++) {
    score[0][j] = j * GAP_PENALTY
    traceback[0][j] = 2 // Left
  }

  // Fill the matrix
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = score[i - 1][j - 1] + (seq1[i - 1] === seq2[j - 1] ? MATCH_SCORE : MISMATCH_SCORE)
      const deleteGap = score[i - 1][j] + GAP_PENALTY
      const insertGap = score[i][j - 1] + GAP_PENALTY

      const maxScore = Math.max(match, deleteGap, insertGap)
      score[i][j] = maxScore

      if (maxScore === match)
        traceback[i][j] = 0 // Diagonal
      else if (maxScore === deleteGap)
        traceback[i][j] = 1 // Up
      else traceback[i][j] = 2 // Left
    }
  }

  // Traceback
  let alignedSeq1 = ""
  let alignedSeq2 = ""
  let alignmentString = ""
  let i = m
  let j = n
  let gaps = 0
  let mismatches = 0
  let matches = 0

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && traceback[i][j] === 0) {
      alignedSeq1 = seq1[i - 1] + alignedSeq1
      alignedSeq2 = seq2[j - 1] + alignedSeq2
      if (seq1[i - 1] === seq2[j - 1]) {
        alignmentString = "|" + alignmentString
        matches++
      } else {
        alignmentString = "." + alignmentString
        mismatches++
      }
      i--
      j--
    } else if (i > 0 && traceback[i][j] === 1) {
      alignedSeq1 = seq1[i - 1] + alignedSeq1
      alignedSeq2 = "-" + alignedSeq2
      alignmentString = " " + alignmentString
      gaps++
      i--
    } else {
      alignedSeq1 = "-" + alignedSeq1
      alignedSeq2 = seq2[j - 1] + alignedSeq2
      alignmentString = " " + alignmentString
      gaps++
      j--
    }
  }

  const totalLength = alignedSeq1.length
  const identity = totalLength > 0 ? (matches / totalLength) * 100 : 0

  return {
    alignedSeq1,
    alignedSeq2,
    alignmentString,
    score: score[m][n],
    identity,
    gaps,
    mismatches,
    startPos1: 0,
    endPos1: m - 1,
    startPos2: 0,
    endPos2: n - 1,
  }
}

// Smith-Waterman local alignment algorithm (BLAST-like)
export function localAlignment(seq1: string, seq2: string): AlignmentResult {
  const m = seq1.length
  const n = seq2.length

  // Initialize scoring matrix
  const score: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(0))
  const traceback: number[][] = Array(m + 1)
    .fill(null)
    .map(() => Array(n + 1).fill(-1))

  let maxScore = 0
  let maxI = 0
  let maxJ = 0

  // Fill the matrix
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = score[i - 1][j - 1] + (seq1[i - 1] === seq2[j - 1] ? MATCH_SCORE : MISMATCH_SCORE)
      const deleteGap = score[i - 1][j] + GAP_PENALTY
      const insertGap = score[i][j - 1] + GAP_PENALTY

      const cellScore = Math.max(0, match, deleteGap, insertGap)
      score[i][j] = cellScore

      if (cellScore === 0) traceback[i][j] = -1
      else if (cellScore === match) traceback[i][j] = 0
      else if (cellScore === deleteGap) traceback[i][j] = 1
      else traceback[i][j] = 2

      if (cellScore > maxScore) {
        maxScore = cellScore
        maxI = i
        maxJ = j
      }
    }
  }

  // Traceback from max score
  let alignedSeq1 = ""
  let alignedSeq2 = ""
  let alignmentString = ""
  let i = maxI
  let j = maxJ
  let gaps = 0
  let mismatches = 0
  let matches = 0

  while (i > 0 && j > 0 && score[i][j] > 0) {
    if (traceback[i][j] === 0) {
      alignedSeq1 = seq1[i - 1] + alignedSeq1
      alignedSeq2 = seq2[j - 1] + alignedSeq2
      if (seq1[i - 1] === seq2[j - 1]) {
        alignmentString = "|" + alignmentString
        matches++
      } else {
        alignmentString = "." + alignmentString
        mismatches++
      }
      i--
      j--
    } else if (traceback[i][j] === 1) {
      alignedSeq1 = seq1[i - 1] + alignedSeq1
      alignedSeq2 = "-" + alignedSeq2
      alignmentString = " " + alignmentString
      gaps++
      i--
    } else {
      alignedSeq1 = "-" + alignedSeq1
      alignedSeq2 = seq2[j - 1] + alignedSeq2
      alignmentString = " " + alignmentString
      gaps++
      j--
    }
  }

  const totalLength = alignedSeq1.length
  const identity = totalLength > 0 ? (matches / totalLength) * 100 : 0

  return {
    alignedSeq1,
    alignedSeq2,
    alignmentString,
    score: maxScore,
    identity,
    gaps,
    mismatches,
    startPos1: i,
    endPos1: maxI - 1,
    startPos2: j,
    endPos2: maxJ - 1,
  }
}

// Codon table for amino acid translation
const codonTable: Record<string, string> = {
  TTT: "F",
  TTC: "F",
  TTA: "L",
  TTG: "L",
  TCT: "S",
  TCC: "S",
  TCA: "S",
  TCG: "S",
  TAT: "Y",
  TAC: "Y",
  TAA: "*",
  TAG: "*",
  TGT: "C",
  TGC: "C",
  TGA: "*",
  TGG: "W",
  CTT: "L",
  CTC: "L",
  CTA: "L",
  CTG: "L",
  CCT: "P",
  CCC: "P",
  CCA: "P",
  CCG: "P",
  CAT: "H",
  CAC: "H",
  CAA: "Q",
  CAG: "Q",
  CGT: "R",
  CGC: "R",
  CGA: "R",
  CGG: "R",
  ATT: "I",
  ATC: "I",
  ATA: "I",
  ATG: "M",
  ACT: "T",
  ACC: "T",
  ACA: "T",
  ACG: "T",
  AAT: "N",
  AAC: "N",
  AAA: "K",
  AAG: "K",
  AGT: "S",
  AGC: "S",
  AGA: "R",
  AGG: "R",
  GTT: "V",
  GTC: "V",
  GTA: "V",
  GTG: "V",
  GCT: "A",
  GCC: "A",
  GCA: "A",
  GCG: "A",
  GAT: "D",
  GAC: "D",
  GAA: "E",
  GAG: "E",
  GGT: "G",
  GGC: "G",
  GGA: "G",
  GGG: "G",
}

const aminoAcidNames: Record<string, string> = {
  F: "Phenylalanine",
  L: "Leucine",
  I: "Isoleucine",
  M: "Methionine",
  V: "Valine",
  S: "Serine",
  P: "Proline",
  T: "Threonine",
  A: "Alanine",
  Y: "Tyrosine",
  H: "Histidine",
  Q: "Glutamine",
  N: "Asparagine",
  K: "Lysine",
  D: "Aspartic acid",
  E: "Glutamic acid",
  C: "Cysteine",
  W: "Tryptophan",
  R: "Arginine",
  G: "Glycine",
  "*": "Stop codon",
}

// Detect mutations from alignment
export function detectMutations(alignment: AlignmentResult, refSeq: string): MutationInfo[] {
  const mutations: MutationInfo[] = []
  const { alignedSeq1, alignedSeq2 } = alignment

  let refPos = 0
  let userPos = 0
  let consecutiveGaps = 0

  for (let i = 0; i < alignedSeq1.length; i++) {
    const refBase = alignedSeq1[i]
    const userBase = alignedSeq2[i]

    if (refBase === "-") {
      // Insertion in user sequence
      consecutiveGaps++
      mutations.push({
        position: i,
        refPosition: refPos,
        type: consecutiveGaps % 3 !== 0 ? "frameshift" : "insertion",
        refBase: "-",
        userBase,
        context: getContext(alignedSeq2, i),
        codonPosition: refPos % 3,
      })
      userPos++
    } else if (userBase === "-") {
      // Deletion in user sequence
      consecutiveGaps++
      mutations.push({
        position: i,
        refPosition: refPos,
        type: consecutiveGaps % 3 !== 0 ? "frameshift" : "deletion",
        refBase,
        userBase: "-",
        context: getContext(alignedSeq1, i),
        codonPosition: refPos % 3,
      })
      refPos++
    } else if (refBase !== userBase) {
      consecutiveGaps = 0
      // SNP - determine amino acid change
      const codonStart = Math.floor(refPos / 3) * 3
      const refCodon = refSeq.slice(codonStart, codonStart + 3)

      // Create mutated codon
      const codonPos = refPos % 3
      const mutCodon = refCodon.split("")
      mutCodon[codonPos] = userBase
      const mutCodonStr = mutCodon.join("")

      const originalAA = codonTable[refCodon] || "X"
      const mutatedAA = codonTable[mutCodonStr] || "X"

      mutations.push({
        position: i,
        refPosition: refPos,
        type: "snp",
        refBase,
        userBase,
        context: getContext(alignedSeq1, i),
        codonPosition: codonPos,
        aminoAcidChange: {
          original: originalAA,
          mutated: mutatedAA,
          isSilent: originalAA === mutatedAA,
        },
      })
      refPos++
      userPos++
    } else {
      consecutiveGaps = 0
      refPos++
      userPos++
    }
  }

  return mutations
}

function getContext(sequence: string, position: number, windowSize = 5): string {
  const start = Math.max(0, position - windowSize)
  const end = Math.min(sequence.length, position + windowSize + 1)
  const before = sequence.slice(start, position)
  const after = sequence.slice(position + 1, end)
  return `${before}[${sequence[position]}]${after}`
}

// Compare two sequences and return comprehensive analysis
export interface ComparisonResult {
  alignment: AlignmentResult
  mutations: MutationInfo[]
  statistics: {
    totalLength: number
    alignedLength: number
    identity: number
    coverage: number
    gcContentRef: number
    gcContentUser: number
    snpCount: number
    insertionCount: number
    deletionCount: number
    frameshiftCount: number
    silentMutations: number
    missenseMutations: number
    nonsenseMutations: number
  }
}

export function compareSequences(userSeq: string, refSeq: string): ComparisonResult {
  // Use global alignment for full comparison
  const alignment = globalAlignment(refSeq, userSeq)
  const mutations = detectMutations(alignment, refSeq)

  // Calculate GC content
  const gcContentRef = calculateGCContent(refSeq)
  const gcContentUser = calculateGCContent(userSeq)

  // Count mutation types
  let snpCount = 0
  let insertionCount = 0
  let deletionCount = 0
  let frameshiftCount = 0
  let silentMutations = 0
  let missenseMutations = 0
  let nonsenseMutations = 0

  for (const mutation of mutations) {
    switch (mutation.type) {
      case "snp":
        snpCount++
        if (mutation.aminoAcidChange) {
          if (mutation.aminoAcidChange.isSilent) {
            silentMutations++
          } else if (mutation.aminoAcidChange.mutated === "*") {
            nonsenseMutations++
          } else {
            missenseMutations++
          }
        }
        break
      case "insertion":
        insertionCount++
        break
      case "deletion":
        deletionCount++
        break
      case "frameshift":
        frameshiftCount++
        break
    }
  }

  return {
    alignment,
    mutations,
    statistics: {
      totalLength: refSeq.length,
      alignedLength: alignment.alignedSeq1.length,
      identity: alignment.identity,
      coverage: (Math.min(userSeq.length, refSeq.length) / refSeq.length) * 100,
      gcContentRef,
      gcContentUser,
      snpCount,
      insertionCount,
      deletionCount,
      frameshiftCount,
      silentMutations,
      missenseMutations,
      nonsenseMutations,
    },
  }
}

function calculateGCContent(sequence: string): number {
  const gcCount = (sequence.match(/[GC]/gi) || []).length
  return (gcCount / sequence.length) * 100
}

export { aminoAcidNames }
