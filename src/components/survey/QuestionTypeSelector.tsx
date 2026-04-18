'use client';

import { useState } from 'react';
import { Plus, ChevronDown, Circle, CheckSquare, Type as TypeIcon, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { QuestionType } from '@/lib/types/survey';
import { QUESTION_TYPES, LIMITS } from '@/lib/types/constants';

interface QuestionTypeSelectorProps {
  onAdd: (type: QuestionType) => void;
  disabled?: boolean;
  currentCount?: number;
}

// Icon map for question types
const TYPE_ICON_MAP: { [key: string]: typeof Circle } = {
  radio: Circle,
  checkbox: CheckSquare,
  ['type']: TypeIcon,
  rating: Star,
};

function getQuestionIcon(type: QuestionType): typeof Circle {
  return TYPE_ICON_MAP[type] ?? TypeIcon;
}

export function QuestionTypeSelector({
  onAdd,
  disabled = false,
  currentCount = 0,
}: QuestionTypeSelectorProps) {
  const [open, setOpen] = useState(false);
  const isMaxedOut = currentCount >= LIMITS.MAX_QUESTIONS;

  const handleSelect = (type: QuestionType) => {
    onAdd(type);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="w-full border-dashed border-2 border-blue-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 gap-2 h-12"
          disabled={disabled || isMaxedOut}
        >
          <Plus className="h-4 w-4" />
          {isMaxedOut ? `已达上限 ${LIMITS.MAX_QUESTIONS} 题` : '添加题目'}
          <ChevronDown className="h-3 w-3 ml-auto opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-full p-2" align="start">
        <div className="grid grid-cols-1 gap-1">
          {QUESTION_TYPES.map(({ value, label }) => {
            const Icon = getQuestionIcon(value);
            return (
              <button
                key={value}
                onClick={() => handleSelect(value)}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-blue-50 transition-colors text-left"
              >
                <Icon className="h-4 w-4 text-gray-400 shrink-0" />
                <span className="text-gray-700">{label}</span>
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
