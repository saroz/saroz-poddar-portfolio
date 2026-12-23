import type { Metadata } from 'next';
import { LegalPage } from '@/components/LegalPage';
import { copy } from '@/content/resume';
import { pageMetadata } from '@/lib/seo';

const text = copy.legal.terms;

export const metadata: Metadata = pageMetadata({ title: text.title, description: text.description, path: '/terms/', index: false });

export default function TermsPage() {
  return <LegalPage title={text.heading} sections={text.sections} pixels="scatter" />;
}
