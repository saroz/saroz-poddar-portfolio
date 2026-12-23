import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { copy } from '@/content/resume';
import { pageMetadata } from '@/lib/seo';

const text = copy.legal.privacy;

export const metadata: Metadata = pageMetadata({ title: text.title, description: text.description, path: '/privacy/', index: false });

export default function PrivacyPage() {
  return <LegalPage title={text.heading} sections={text.sections} pixels="edge" />;
}
