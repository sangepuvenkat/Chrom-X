"use client"

export default function BasePairLegend() {
  const basePairs = [
    { base: "A", name: "Adenine", complement: "T", color: "bg-[hsl(165,80%,50%)]" },
    { base: "T", name: "Thymine", complement: "A", color: "bg-[hsl(280,80%,60%)]" },
    { base: "G", name: "Guanine", complement: "C", color: "bg-[hsl(45,90%,55%)]" },
    { base: "C", name: "Cytosine", complement: "G", color: "bg-[hsl(200,80%,55%)]" },
  ]

  return (
    <div className="p-4 rounded-xl bg-card/50 backdrop-blur border border-border">
      <h3 className="text-sm font-semibold mb-3 text-muted-foreground">Base Pair Legend</h3>
      <div className="grid grid-cols-2 gap-3">
        {basePairs.map((bp) => (
          <div key={bp.base} className="flex items-center gap-2">
            <div className={`h-4 w-4 rounded-full ${bp.color}`} />
            <div className="text-sm">
              <span className="font-bold">{bp.base}</span>
              <span className="text-muted-foreground"> - {bp.name}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-3 pt-3 border-t border-border">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-3 w-3 rounded-full bg-destructive" />
          <span>Mutation Detected</span>
        </div>
      </div>
    </div>
  )
}
