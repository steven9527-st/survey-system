import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

const SurveyDetail = dynamic(
  () =>
    import('@/components/survey/SurveyDetail').then(
      (mod) => mod.SurveyDetail as ComponentType<Record<string, unknown>>
    ),
  { ssr: false }
);

export default function DetailPage() {
  return <SurveyDetail />;
}
