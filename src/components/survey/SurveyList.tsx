'use client';

import { useRouter } from 'next/navigation';
import { SurveyCard } from './SurveyCard';
import { EmptyState } from './EmptyState';
import type { SurveyWithQuestions } from '@/lib/types/survey';

interface SurveyListProps {
  surveys: SurveyWithQuestions[];
  onDelete: (id: string) => void;
  onPublish?: (id: string) => void;
  onUnpublish?: (id: string) => void;
}

export function SurveyList({
  surveys,
  onDelete,
  onPublish,
  onUnpublish,
}: SurveyListProps) {
  const router = useRouter();

  if (surveys.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
      {surveys.map((survey) => (
        <SurveyCard
          key={survey.id}
          survey={{
            id: survey.id,
            title: survey.title,
            status: survey.status,
            createdAt: survey.createdAt,
            updatedAt: survey.updatedAt,
            questionCount: survey.questions.length,
          }}
          onClick={(id) => router.push(`/survey/${id}/edit`)}
          onDelete={onDelete}
          onPublish={onPublish}
          onUnpublish={onUnpublish}
        />
      ))}
    </div>
  );
}
