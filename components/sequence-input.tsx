"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { validateSequence, parseFASTA, sampleReferenceSequences, type SequenceValidation } from "@/lib/dna-utils"
import { Upload, FileText, AlertCircle, CheckCircle2, Dna, RefreshCw } from "lucide-react"

interface SequenceInputProps {
  onSequenceSubmit: (userSeq: string, refSeq: string, refName: string) => void
  isLoading?: boolean
}

export default function SequenceInput({ onSequenceSubmit, isLoading }: SequenceInputProps) {
  const [userSequence, setUserSequence] = useState("")
  const [referenceSequence, setReferenceSequence] = useState("")
  const [selectedReference, setSelectedReference] = useState<string>("")
  const [userValidation, setUserValidation] = useState<SequenceValidation | null>(null)
  const [refValidation, setRefValidation] = useState<SequenceValidation | null>(null)
  const [dragActive, setDragActive] = useState(false)

  const handleUserSequenceChange = useCallback((value: string) => {
    setUserSequence(value)
    if (value.trim()) {
      const validation = validateSequence(value)
      setUserValidation(validation)
    } else {
      setUserValidation(null)
    }
  }, [])

  const handleReferenceSelect = useCallback((key: string) => {
    setSelectedReference(key)
    const ref = sampleReferenceSequences[key as keyof typeof sampleReferenceSequences]
    if (ref) {
      setReferenceSequence(ref.sequence)
      setRefValidation(validateSequence(ref.sequence))
    }
  }, [])

  const handleCustomReference = useCallback((value: string) => {
    setSelectedReference("custom")
    setReferenceSequence(value)
    if (value.trim()) {
      setRefValidation(validateSequence(value))
    } else {
      setRefValidation(null)
    }
  }, [])

  const handleFileUpload = useCallback(
    (file: File, isReference: boolean) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        const parsed = parseFASTA(content)
        if (parsed.length > 0) {
          const sequence = parsed[0].sequence
          if (isReference) {
            handleCustomReference(sequence)
          } else {
            handleUserSequenceChange(sequence)
          }
        }
      }
      reader.readAsText(file)
    },
    [handleUserSequenceChange, handleCustomReference],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent, isReference: boolean) => {
      e.preventDefault()
      setDragActive(false)
      const file = e.dataTransfer.files[0]
      if (file && (file.name.endsWith(".fasta") || file.name.endsWith(".fa") || file.name.endsWith(".txt"))) {
        handleFileUpload(file, isReference)
      }
    },
    [handleFileUpload],
  )

  const handleSubmit = () => {
    if (userValidation?.isValid && refValidation?.isValid) {
      const refName =
        selectedReference === "custom"
          ? "Custom Reference"
          : sampleReferenceSequences[selectedReference as keyof typeof sampleReferenceSequences]?.name || "Reference"
      onSequenceSubmit(userValidation.cleanedSequence, refValidation.cleanedSequence, refName)
    }
  }

  const loadSampleUserSequence = () => {
    const hbb = sampleReferenceSequences.HBB.sequence
    const mutated = hbb.split("")
    const mutationPositions = [20, 45, 78, 120, 189, 234, 267]
    const bases = ["A", "T", "G", "C"]
    mutationPositions.forEach((pos) => {
      if (pos < mutated.length) {
        const currentBase = mutated[pos]
        const otherBases = bases.filter((b) => b !== currentBase)
        mutated[pos] = otherBases[Math.floor(Math.random() * 3)]
      }
    })
    handleUserSequenceChange(mutated.join(""))
    handleReferenceSelect("HBB")
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
      {/* User Sequence Input */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Dna className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
            Your DNA Sequence
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Enter or upload your DNA sequence for analysis
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          <div
            className={`relative border-2 border-dashed rounded-lg p-3 sm:p-4 transition-colors ${
              dragActive ? "border-primary bg-primary/5" : "border-border"
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragActive(true)
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => handleDrop(e, false)}
          >
            <Textarea
              placeholder="Paste your DNA sequence here (FASTA format supported)...

Example:
>my_sequence
ATGCGATCGATCGATCG..."
              className="min-h-[150px] sm:min-h-[200px] bg-transparent border-0 focus-visible:ring-0 resize-none font-mono text-xs sm:text-sm"
              value={userSequence}
              onChange={(e) => handleUserSequenceChange(e.target.value)}
            />
            <div className="absolute bottom-3 sm:bottom-4 right-3 sm:right-4 flex gap-2">
              <Label htmlFor="user-file-upload" className="cursor-pointer">
                <div className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                  <Upload className="h-4 w-4" />
                  <span className="hidden sm:inline">Upload</span>
                </div>
                <input
                  id="user-file-upload"
                  type="file"
                  accept=".fasta,.fa,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) handleFileUpload(file, false)
                  }}
                />
              </Label>
            </div>
          </div>

          {userValidation && (
            <div className={`p-2 sm:p-3 rounded-lg ${userValidation.isValid ? "bg-primary/10" : "bg-destructive/10"}`}>
              <div className="flex items-center gap-2 mb-2">
                {userValidation.isValid ? (
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-destructive" />
                )}
                <span
                  className={`text-xs sm:text-sm font-medium ${userValidation.isValid ? "text-primary" : "text-destructive"}`}
                >
                  {userValidation.isValid ? "Valid Sequence" : "Validation Errors"}
                </span>
              </div>
              {userValidation.isValid ? (
                <div className="grid grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-xs text-muted-foreground">
                  <div>Length: {userValidation.length} bp</div>
                  <div>GC: {userValidation.gcContent.toFixed(1)}%</div>
                  <div>A: {userValidation.composition.A}</div>
                  <div>T: {userValidation.composition.T}</div>
                  <div>G: {userValidation.composition.G}</div>
                  <div>C: {userValidation.composition.C}</div>
                </div>
              ) : (
                <ul className="text-xs text-destructive list-disc list-inside">
                  {userValidation.errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <Button
            variant="outline"
            size="sm"
            onClick={loadSampleUserSequence}
            className="w-full bg-transparent text-xs sm:text-sm"
          >
            <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
            Load Sample with Mutations
          </Button>
        </CardContent>
      </Card>

      {/* Reference Sequence Selection */}
      <Card className="bg-card/50 backdrop-blur border-border">
        <CardHeader className="px-4 sm:px-6">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <FileText className="h-4 w-4 sm:h-5 sm:w-5 text-accent" />
            Reference Gene
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Select a reference sequence to compare against
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 px-4 sm:px-6">
          {/* Pre-loaded references */}
          <div className="space-y-2">
            <Label className="text-xs sm:text-sm text-muted-foreground">Quick Select Reference:</Label>
            <div className="grid gap-2">
              {Object.entries(sampleReferenceSequences).map(([key, ref]) => (
                <button
                  key={key}
                  onClick={() => handleReferenceSelect(key)}
                  className={`p-2 sm:p-3 rounded-lg border text-left transition-all ${
                    selectedReference === key ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="font-medium text-xs sm:text-sm">{ref.name}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground line-clamp-1">{ref.description}</div>
                  <div className="text-[10px] sm:text-xs text-muted-foreground mt-1">
                    Length: {ref.sequence.length} bp
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or paste custom</span>
            </div>
          </div>

          <div
            className={`relative border-2 border-dashed rounded-lg p-3 sm:p-4 transition-colors ${
              selectedReference === "custom" ? "border-primary" : "border-border"
            }`}
            onDragOver={(e) => {
              e.preventDefault()
            }}
            onDrop={(e) => handleDrop(e, true)}
          >
            <Textarea
              placeholder="Paste custom reference sequence..."
              className="min-h-[80px] sm:min-h-[100px] bg-transparent border-0 focus-visible:ring-0 resize-none font-mono text-xs sm:text-sm"
              value={selectedReference === "custom" ? referenceSequence : ""}
              onChange={(e) => handleCustomReference(e.target.value)}
              onClick={() => setSelectedReference("custom")}
            />
          </div>

          {refValidation && (
            <div className="p-2 sm:p-3 rounded-lg bg-accent/10">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                <span className="text-xs sm:text-sm font-medium text-accent">Reference Ready</span>
              </div>
              <div className="grid grid-cols-2 gap-1 sm:gap-2 text-[10px] sm:text-xs text-muted-foreground">
                <div>Length: {refValidation.length} bp</div>
                <div>GC: {refValidation.gcContent.toFixed(1)}%</div>
              </div>
            </div>
          )}

          <Button
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-xs sm:text-sm"
            disabled={!userValidation?.isValid || !refValidation?.isValid || isLoading}
            onClick={handleSubmit}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-3 w-3 sm:h-4 sm:w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Dna className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Compare Sequences
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
