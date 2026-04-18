import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

const SurveyEditor = dynamic(
  () =>
    import('@/components/survey/SurveyEditor').then(
      (mod) => mod.SurveyEditor as ComponentType<Record<string, unknown>>
    ),
  {
    ssr: false,
    loading: () => (
      <div className="container mx-auto max-w-3xl px-4 py-12">
        <div className="animate-pulse space-y-6">
          <div className="h-12 bg-gray-100 rounded-xl" />
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-28 bg-gray-100 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    ),
  },
);

export default function EditPage() {
  return <SurveyEditor />;
}
