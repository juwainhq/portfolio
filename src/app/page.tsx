"use client";

import { Toaster } from "@/components/ui/sonner";
import { Navigation } from "@/components/navigation";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Services } from "@/components/services";
import { FeaturedWork } from "@/components/featured-work";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { ScrollRevealProvider } from "@/components/scroll-reveal";

function PageContent() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main>
        {/* Phase 2 home narrative: keep only the five primary sections. */}
        <Hero />
        <FeaturedWork />
        <Services />
        <About />
        <Contact />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}

export default function Home() {
  return (
    <ScrollRevealProvider>
      <PageContent />
    </ScrollRevealProvider>
  );
}
