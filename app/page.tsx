import { HeroSection } from "@/components/HeroSection";
import { WaitlistSection } from "@/components/WaitlistSection";
import { WhatIsSection } from "@/components/WhatIsSection";
import { AboutSection } from "@/components/AboutSection";
import { ConsultBand } from "@/components/ConsultBand";
import { SponsorPreview } from "@/components/SponsorPreview";

export default function Home() {
  return (
    <main id="top">
      <HeroSection />
      <WaitlistSection />
      <WhatIsSection />
      <AboutSection />
      <ConsultBand />
      <SponsorPreview />
    </main>
  );
}
