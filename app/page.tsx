import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { WhatIsSection } from "@/components/WhatIsSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-obsidian">
      <HeroSection />
      <AboutSection />
      <WhatIsSection />
      <div id="sponsors" />
    </div>
  );
}
