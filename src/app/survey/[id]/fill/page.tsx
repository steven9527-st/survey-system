import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

const SurveyFiller = dynamic(
  () =>
    import('@/components/survey/SurveyFiller').then(
      (mod) => mod.SurveyFiller as ComponentType<Record<string, unknown>>
    ),
  { ssr: false }
);

export default function FillPage() {
  return <SurveyFiller />;
}
