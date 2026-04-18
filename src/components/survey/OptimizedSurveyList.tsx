// Performance optimization: Memoized survey list item to prevent unnecessary re-renders
import React from 'react';
import { SurveyCard } from './SurveyCard';

interface MemoSurveyListProps {
  surveys: Array<{
    id: string;
    title: string;
    status: 'draft' | 'published';
    createdAt: Date;
    updatedAt: Date;
    questionCount: number;
  }>;
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
  onPublish?: (id: string) => void;
  onUnpublish?: (id: string) => void;
}

/** Memoized version of SurveyCard to optimize list rendering */
export const MemoSurveyCard = React.memo(SurveyCard);

/**
 * SurveyList with memoized items for performance.
 *
 * Optimization strategy:
 * 1. Each SurveyCard is wrapped in React.memo()
 * 2. Only re-render when props change (shallow comparison)
 * 3. Prevents cascade re-renders when other items update
 */
export function OptimizedSurveyList({
  surveys,
  onDelete,
  onPublish,
  onUnpublish,
}: MemoSurveyListProps & { onClick: (id: string) => void }) {
  return (
    <div className="space-y-3" role="list" aria-label="问卷列表">
      {surveys.map((survey) => (
        <MemoSurveyCard
          key={survey.id}
          survey={survey}
          onClick={() => {}}
          onDelete={onDelete}
          onPublish={onPublish}
          onUnpublish={onUnpublish}
        />
      ))}
    </div>
  );
}

export default OptimizedSurveyList;
