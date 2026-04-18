'use client';

import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Trash2, Circle, CheckSquare, Type as TypeIcon, Star } from 'lucide-react';
import type { QuestionWithOptions, QuestionType } from '@/lib/types/survey';
import { OptionEditor } from './OptionEditor';
import { cn } from '@/lib/utils';

interface QuestionItemProps {
  question: QuestionWithOptions;
  index: number;
  isMaxQuestions?: boolean;
  onUpdate: (id: string, changes: Partial<QuestionWithOptions>) => void;
  onDelete: (id: string) => void;
  onAddOption: (questionId: string) => void;
  onRemoveOption: (optionId: string) => void;
  onUpdateOptionLabel: (optionId: string, label: string) => void;
}

// Icon map for question types (text uses TypeIcon too)
const TYPE_ICON_MAP: { [key: string]: typeof Circle } = {
  radio: Circle,
  checkbox: CheckSquare,
  ['type']: TypeIcon,
  rating: Star,
};

function getQuestionIcon(type: QuestionType): typeof Circle {
  return TYPE_ICON_MAP[type] ?? TypeIcon;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  radio: '单选',
  checkbox: '多选',
  text: '填空',
  rating: '评分',
};

/** 评分星星渲染 */
function RatingStars({ max = 5 }: { max?: number }) {
  return (
    <div className="flex gap-1 mt-2">
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          className="h-5 w-5 text-yellow-400 fill-yellow-400"
        />
      ))}
      <span className="text-xs text-gray-400 ml-2 self-end">({max}分制)</span>
    </div>
  );
}

export function QuestionItem({
  question,
  isMaxQuestions,
  onUpdate,
  onDelete,
  onAddOption,
  onRemoveOption,
  onUpdateOptionLabel,
}: QuestionItemProps) {
  const TypeIcon = getQuestionIcon(question.type);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-200 transition-colors">
      {/* 题目头部：类型标签 + 必答开关 + 删除 */}
      <div className="flex items-center gap-3 mb-3">
        <span className={cn(
          'flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium',
          question.type === 'radio' && 'bg-blue-50 text-blue-600',
          question.type === 'checkbox' && 'bg-purple-50 text-purple-600',
          question.type === 'text' && 'bg-orange-50 text-orange-600',
          question.type === 'rating' && 'bg-yellow-50 text-yellow-700'
        )}>
          <TypeIcon className="h-3 w-3" />
          {TYPE_LABELS[question.type]}
        </span>

        <label
          className={cn(
            'flex items-center gap-1.5 cursor-pointer select-none ml-auto',
            'text-xs text-gray-500 hover:text-gray-700'
          )}
        >
          <Checkbox
            checked={question.required}
            onCheckedChange={(checked) =>
              onUpdate(question.id, { required: !!checked })
            }
            className="h-4 w-4"
          />
          必答
        </label>

        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-gray-300 hover:text-red-500 shrink-0"
          onClick={() => onDelete(question.id)}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>

      {/* 题干输入 */}
      <Input
        value={question.title}
        onChange={(e) =>
          onUpdate(question.id, { title: e.target.value })
        }
        placeholder={`请输入${TYPE_LABELS[question.type]}标题`}
        className="text-[15px] font-medium h-10"
      />

      {/* 根据题型展示不同的编辑区 */}
      {(question.type === 'radio' || question.type === 'checkbox') && (
        <OptionEditor
          options={question.options}
          onAdd={() => onAddOption(question.id)}
          onRemove={onRemoveOption}
          onUpdateLabel={onUpdateOptionLabel}
        />
      )}

      {question.type === 'text' && (
        <div className="mt-2 flex gap-2">
          {(['single', 'multi'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => onUpdate(question.id, { textType: mode })}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                question.textType === mode
                  ? 'bg-blue-100 text-blue-700'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
              )}
            >
              {mode === 'single' ? '单行' : '多行'}
            </button>
          ))}
        </div>
      )}

      {question.type === 'rating' && (
        <RatingStars max={question.maxRating ?? 5} />
      )}
    </div>
  );
}
