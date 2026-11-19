import { LandingNav } from "@/components/landing/nav";
import { Hero } from "@/components/landing/hero";
import { FeatureCards } from "@/components/landing/feature-cards";
import { Timeline } from "@/components/landing/timeline";
import { EducationalNotice } from "@/components/ui/educational-notice";

export default function Home() {
  return (
    <>
      <LandingNav />
      <main className="flex-1">
        <Hero />
        <FeatureCards />
        <Timeline />
        <footer className="border-t border-border px-6 py-10 text-center text-sm text-muted-foreground">
          <p>Built to teach cryptography by watching it work.</p>
          <EducationalNotice className="mx-auto mt-6 max-w-2xl text-left" />
        </footer>
      </main>
    </>
  );
}
