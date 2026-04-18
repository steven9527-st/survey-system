'use client';

import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { QuestionWithOptions } from '@/lib/types/survey';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';

/** 单个可排序的题目项容器 */
function SortableQuestionItem({
  question,
  index,
  children,
}: {
  question: QuestionWithOptions;
  index: number;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div ref={setNodeRef} style={style} className={cn(isDragging && 'opacity-90', 'relative')}>
      {/* 题号 + 拖拽手柄 */}
      <div className="absolute -left-12 top-6 flex items-center gap-1">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-300 hover:text-blue-400 p-1 rounded touch-none"
          aria-label="拖拽排序"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className="text-xs font-medium text-gray-300 w-5 text-center select-none">
          {index + 1}
        </span>
      </div>

      {children}
    </div>
  );
}

interface SortableQuestionListProps {
  questions: QuestionWithOptions[];
  indexOffset?: number;
  children: (question: QuestionWithOptions, index: number) => React.ReactElement;
  onReorder: (activeIndex: number, overIndex: number) => void;
}

export function SortableQuestionList({
  questions,
  children,
  onReorder,
}: SortableQuestionListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeIndex = questions.findIndex((q) => q.id === active.id);
    const overIndex = questions.findIndex((q) => q.id === over.id);

    if (activeIndex !== -1 && overIndex !== -1) {
      onReorder(activeIndex, overIndex);
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={questions.map((q) => q.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-4 pl-12 relative">
          {questions.map((question, index) => children(question, index))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
