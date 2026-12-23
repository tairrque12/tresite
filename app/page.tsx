import { AboutSection } from "@/components/AboutSection";
import { ConsultBand } from "@/components/ConsultBand";
import { HeroSection } from "@/components/HeroSection";
import { LastSummitSection } from "@/components/LastSummitSection";
import { MobileCta } from "@/components/MobileCta";
import { SponsorPreview } from "@/components/SponsorPreview";
import { TimingDrill } from "@/components/TimingDrill";
import { WaitlistSection } from "@/components/WaitlistSection";
import { WhatIsSection } from "@/components/WhatIsSection";

export default function Home() {
  return (
    <main id="top">
      <HeroSection />
      <TimingDrill />
      <WhatIsSection />
      <AboutSection />
      <LastSummitSection />
      <WaitlistSection />
      <ConsultBand />
      <SponsorPreview />
      <MobileCta />
    </main>
  );
}
