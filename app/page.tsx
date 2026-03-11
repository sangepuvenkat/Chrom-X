import AppShell from "@/components/app-shell"
import HeroSection from "@/components/hero-section"
import FeaturesSection from "@/components/features-section"

export default function HomePage() {
  return (
    <AppShell>
      <HeroSection />
      <FeaturesSection />

      {/* Footer */}
      <footer className="border-t border-border py-6 px-4 mb-16 md:mb-0">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="text-xs text-muted-foreground">
              Chrom-X is for educational purposes only. Not intended for medical diagnosis.
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="hover:text-foreground cursor-pointer transition-colors">Privacy</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">Terms</span>
              <span className="hover:text-foreground cursor-pointer transition-colors">Contact</span>
            </div>
          </div>
        </div>
      </footer>
    </AppShell>
  )
}
