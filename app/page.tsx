import type { Metadata } from 'next';
import { About } from '@/components/About';
import { CareerGraph } from '@/components/CareerGraph';
import { Contact } from '@/components/Contact';
import { Credentials } from '@/components/Credentials';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { Principles } from '@/components/Principles';
import { ServiceReel } from '@/components/ServiceReel';
import { WorkStack } from '@/components/WorkStack';

// Relative to metadataBase (profile.url) in the root layout.
export const metadata: Metadata = { alternates: { canonical: '/' } };

export default function HomePage() {
  return (
    <>
      <Hero />
      {/* Replaces the stack grid and the experience timeline (StackGrid.tsx and ExperienceTimeline.tsx are kept, unused). */}
      {/* An experiment: the services as a pinned sideways reel. NeedRouter.tsx (the plain grid) is kept, unused. */}
      <ServiceReel />
      <HowItWorks />
      <WorkStack />
      <Principles />
      <About />
      <CareerGraph />
      {/* TermGame.tsx (the "Learn" taster of Dev Scramble) is kept, unrendered: learning gets its own page. */}
      {/* Notes.tsx is kept, unrendered, until at least three notes are published. */}
      <Credentials />
      <Contact />
    </>
  );
}
