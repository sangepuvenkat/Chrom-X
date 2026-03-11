// DNA sequence utilities and parsing functions

export type Nucleotide = "A" | "T" | "G" | "C"

export interface SequenceValidation {
  isValid: boolean
  errors: string[]
  cleanedSequence: string
  length: number
  gcContent: number
  composition: Record<Nucleotide, number>
}

export interface ParsedSequence {
  sequence: string
  name: string
  description: string
  length: number
}

// Validate and clean a DNA sequence
export function validateSequence(input: string): SequenceValidation {
  const errors: string[] = []

  // Remove whitespace, newlines, and numbers (common in FASTA)
  let cleaned = input.toUpperCase().replace(/[\s\d\n\r]/g, "")

  // Remove FASTA header if present
  if (cleaned.startsWith(">")) {
    const lines = input.split("\n")
    cleaned = lines
      .filter((line) => !line.startsWith(">"))
      .join("")
      .toUpperCase()
      .replace(/[\s\d]/g, "")
  }

  // Check for invalid characters
  const invalidChars = cleaned.match(/[^ATGC]/g)
  if (invalidChars) {
    const unique = [...new Set(invalidChars)]
    errors.push(`Invalid nucleotides found: ${unique.join(", ")}`)
  }

  // Only keep valid nucleotides
  const validSequence = cleaned.replace(/[^ATGC]/g, "")

  // Check minimum length
  if (validSequence.length < 10) {
    errors.push("Sequence must be at least 10 nucleotides long")
  }

  // Calculate composition
  const composition: Record<Nucleotide, number> = { A: 0, T: 0, G: 0, C: 0 }
  for (const char of validSequence) {
    composition[char as Nucleotide]++
  }

  // Calculate GC content
  const gcContent = validSequence.length > 0 ? ((composition.G + composition.C) / validSequence.length) * 100 : 0

  return {
    isValid: errors.length === 0 && validSequence.length >= 10,
    errors,
    cleanedSequence: validSequence,
    length: validSequence.length,
    gcContent,
    composition,
  }
}

// Parse FASTA format
export function parseFASTA(input: string): ParsedSequence[] {
  const sequences: ParsedSequence[] = []
  const lines = input.split("\n")
  let currentName = ""
  let currentDesc = ""
  let currentSeq = ""

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith(">")) {
      // Save previous sequence if exists
      if (currentSeq) {
        sequences.push({
          sequence: currentSeq.toUpperCase(),
          name: currentName,
          description: currentDesc,
          length: currentSeq.length,
        })
      }
      // Parse header
      const header = trimmed.slice(1)
      const parts = header.split(" ")
      currentName = parts[0] || "Unknown"
      currentDesc = parts.slice(1).join(" ") || ""
      currentSeq = ""
    } else if (trimmed && !trimmed.startsWith(";")) {
      currentSeq += trimmed.replace(/[\s\d]/g, "")
    }
  }

  // Add last sequence
  if (currentSeq) {
    sequences.push({
      sequence: currentSeq.toUpperCase(),
      name: currentName || "Sequence 1",
      description: currentDesc,
      length: currentSeq.length,
    })
  }

  return sequences
}

// Get complement base
export function getComplement(base: string): string {
  const complements: Record<string, string> = {
    A: "T",
    T: "A",
    G: "C",
    C: "G",
  }
  return complements[base.toUpperCase()] || "N"
}

// Get complementary strand
export function getComplementaryStrand(sequence: string): string {
  return sequence
    .split("")
    .map((base) => getComplement(base))
    .join("")
}

// Get reverse complement
export function getReverseComplement(sequence: string): string {
  return getComplementaryStrand(sequence).split("").reverse().join("")
}

// Translate DNA to amino acids (simplified)
export function translateToProtein(sequence: string): string {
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

  let protein = ""
  for (let i = 0; i < sequence.length - 2; i += 3) {
    const codon = sequence.slice(i, i + 3).toUpperCase()
    protein += codonTable[codon] || "X"
  }
  return protein
}

// Generate random DNA sequence
export function generateRandomSequence(length: number): string {
  const bases: Nucleotide[] = ["A", "T", "G", "C"]
  let sequence = ""
  for (let i = 0; i < length; i++) {
    sequence += bases[Math.floor(Math.random() * 4)]
  }
  return sequence
}

// Sample reference sequences for demo
export const sampleReferenceSequences = {
  BRCA1: {
    name: "BRCA1 Gene Fragment",
    description: "Breast cancer susceptibility gene 1 (partial)",
    sequence:
      "ATGGATTTATCTGCTCTTCGCGTTGAAGAAGTACAAAATGTCATTAATGCTATGCAGAAAATCTTAGAGTGTCCCATCTGTCTGGAGTTGATCAAGGAACCTGTCTCCACAAAGTGTGACCACATATTTTGCAAATTTTGCATGCTGAAACTTCTCAACCAGAAGAAAGGGCCTTCACAGTGTCCTTTATGTAAGAATGATATAACCAAAAGGAGCCTACAAGAAAGTACGAGATTTAGTCAACTTGTTGAAGAGCTATTGAAAATCATTTGTGCTTTTCAGCTTGACACAGGTTTGGAGTATGCAAACAGCTATAATTTTGCAAAAAAGGAAAATACTCGAAA",
  },
  TP53: {
    name: "TP53 Gene Fragment",
    description: "Tumor protein p53 (partial)",
    sequence:
      "ATGGAGGAGCCGCAGTCAGATCCTAGCGTCGAGCCCCCTCTGAGTCAGGAAACATTTTCAGACCTATGGAAACTACTTCCTGAAAACAACGTTCTGTCCCCCTTGCCGTCCCAAGCAATGGATGATTTGATGCTGTCCCCGGACGATATTGAACAATGGTTCACTGAAGACCCAGGTCCAGATGAAGCTCCCAGAATGCCAGAGGCTGCTCCCCCCGTGGCCCCTGCACCAGCAGCTCCTACACCGGCGGCCCCTGCACCAGCCCCCTCCTGGCCCCTGTCATCTTCTGTCCCTTCCCAGAAAACCTACCAGGGCAGCTACGGTTTCCGTCTGGGCTTCTTGCATTCTGGGACAGCCAAGTCTGTGACTTGCACGTACTCCCCTGCCCTCAACAAGATGTTTTGCCAACTGGCCAAGACCTGCCCTGTGCAGCTGTGGGTTGATTCCACACCCCCGCCCGGCACCCGCGTCCGCGCCATGGCCATCTACAAGCAGTCACAGCACATGACGGAGGTTGTGAGGCGCTGCCCCCACCATGAGCGCTGCTCAGATAGCGATGGTCTGGCCCCTCCTCAGCATCTTATCCGAGTGGAAGGAAATTTGCGTGTGGAGTATTTGGATGACAGAAACACTTTTCGACATAGTGTGGTGGTGCCCTATGAGCCGCCTGAGGTTGGCTCTGACTGTACCACCATCCACTACAACTACATGTGTAACAGTTCCTGCATGGGCGGCATGAACCGGAGGCCCATCCTCACCATCATCACACTGGAAGACTCCAGTGGTAATCTACTGGGACGGAACAGCTTTGAGGTGCATGTTTGTGCCTGTCCTGGGAGAGACCGGCGCACAGAGGAAGAGAATCTCCGCAAGAAAGGGGAGCCTCACCACGAGCTGCCCCCAGGGAGCACTAAGCGAGCACTGCCCAACAACACCAGCTCCTCTCCCCAGCCAAAGAAGAAACCACTGGATGGAGAATATTTCACCCTTCAGATCCGTGGGCGTGAGCGCTTCGAGATGTTCCGAGAGCTGAATGAGGCCTTGGAACTCAAGGATGCCCAGGCTGGGAAGGAGCCAGGGGGGAGCAGGGCTCACTCCAGCCACCTGAAGTCCAAAAAGGGTCAGTCTACCTCCCGCCATAAAAAACTCATGTTCAAGACAGAAGGGCCTGACTCAGACTGA",
  },
  HBB: {
    name: "HBB Gene Fragment",
    description: "Hemoglobin subunit beta (partial)",
    sequence:
      "ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA",
  },
}
