"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FlaskConical, Dna, Gamepad2, BarChart3, AlertTriangle, Sparkles } from "lucide-react"

const features = [
  {
    icon: FlaskConical,
    title: "Gene Comparison",
    description: "Compare your DNA against reference genes to identify variations.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    icon: AlertTriangle,
    title: "Mutation Detection",
    description: "Detect SNPs, insertions, deletions with severity analysis.",
    color: "text-destructive",
    bgColor: "bg-destructive/10",
  },
  {
    icon: BarChart3,
    title: "Risk Prediction",
    description: "AI-powered analysis identifies potential genetic risk factors.",
    color: "text-[hsl(var(--dna-guanine))]",
    bgColor: "bg-[hsl(var(--dna-guanine))]/10",
  },
  {
    icon: Dna,
    title: "3D Visualization",
    description: "Explore mutations through animated 3D DNA visualizations.",
    color: "text-accent",
    bgColor: "bg-accent/10",
  },
  {
    icon: Gamepad2,
    title: "DNA Editing Game",
    description: "Learn genetics through interactive repair simulations.",
    color: "text-[hsl(var(--dna-cytosine))]",
    bgColor: "bg-[hsl(var(--dna-cytosine))]/10",
  },
  {
    icon: Sparkles,
    title: "Educational Insights",
    description: "Understand protein changes and chromosomal effects.",
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
]

export default function FeaturesSection() {
  return (
    <section className="py-12 sm:py-16 lg:py-24 relative px-4 sm:px-6 lg:px-8">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-card/50 to-transparent" />
      <div className="relative mx-auto max-w-7xl">
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <h2 className="text-xl sm:text-2xl lg:text-4xl font-bold mb-3">
            Powerful <span className="text-primary">Bioinformatics</span> Tools
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto">
            Cutting-edge sequence analysis with interactive visualizations.
          </p>
        </div>

        {/* 2 columns on mobile, 3 on desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all duration-300 group haptic-press"
            >
              <CardHeader className="p-3 sm:p-4 lg:p-6">
                <div
                  className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-lg ${feature.bgColor} flex items-center justify-center mb-2 sm:mb-3 lg:mb-4 group-hover:scale-110 transition-transform`}
                >
                  <feature.icon className={`h-4 w-4 sm:h-5 sm:w-5 lg:h-6 lg:w-6 ${feature.color}`} />
                </div>
                <CardTitle className="text-xs sm:text-sm lg:text-lg leading-tight">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-3 sm:p-4 lg:p-6 pt-0">
                <CardDescription className="text-[10px] sm:text-xs lg:text-sm text-muted-foreground line-clamp-2 lg:line-clamp-none">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
