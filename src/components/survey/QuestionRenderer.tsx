'use client';

import type { QuestionWithOptions, QuestionType } from '@/lib/types/survey';
import type { AnswerValue } from '@/lib/schemas/response.schema';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuestionRendererProps {
  question: QuestionWithOptions;
  index: number; // Display order number (1-based)
  value?: AnswerValue;
  onChange: (questionId: string, value: AnswerValue) => void;
  error?: string;
}

export function QuestionRenderer({ question, index, value, onChange, error }: QuestionRendererProps) {
  return (
    <div className={cn('bg-white rounded-xl border p-5 transition-colors', error && 'border-red-300 bg-red-50/30')}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-sm font-medium text-gray-500">
          Q{index}
          {question.required && <span className="text-red-500 ml-1">*</span>}
        </span>
      </div>

      <h3 className="text-[15px] font-medium text-gray-800 mb-4">{question.title}</h3>

      {error && (
        <p className="text-xs text-red-500 mb-2">{error}</p>
      )}

      {/* 单选题渲染 */}
      {question.type === 'radio' && (
        <RadioGroup
          value={(value as string) || undefined}
          onValueChange={(v) => onChange(question.id, v)}
          className="space-y-2.5"
        >
          {question.options.map((opt) => (
            <Label key={opt.id} htmlFor={`${question.id}-${opt.id}`} className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer hover:bg-blue-50/50 transition-colors">
              <RadioGroupItem id={`${question.id}-${opt.id}`} value={opt.id} />
              <span className="text-sm text-gray-700">{opt.label}</span>
            </Label>
          ))}
        </RadioGroup>
      )}

      {/* 多选题渲染 */}
      {question.type === 'checkbox' && (
        <div className="space-y-2.5">
          {question.options.map((opt) => {
            const checked = Array.isArray(value) ? value.includes(opt.id) : false;
            return (
              <Label
                key={opt.id}
                htmlFor={`${question.id}-${opt.id}`}
                className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer hover:bg-blue-50/50 transition-colors"
              >
                <Checkbox
                  id={`${question.id}-${opt.id}`}
                  checked={checked}
                  onCheckedChange={() => {
                    const current = (Array.isArray(value) ? value : []) as string[];
                    const next = checked
                      ? current.filter((v) => v !== opt.id)
                      : [...current, opt.id];
                    onChange(question.id, next);
                  }}
                />
                <span className="text-sm text-gray-700">{opt.label}</span>
              </Label>
            );
          })}
        </div>
      )}

      {/* 填空题渲染 */}
      {question.type === 'text' && (
        <Input
          value={(value as string) || ''}
          onChange={(e) => onChange(question.id, e.target.value)}
          placeholder="请输入你的回答"
          className={
            question.textType === 'multi'
              ? 'min-h-[100px] resize-none'
              : ''
          }
          {...(question.textType === 'multi' ? ({ asChild: true }) : {})}
        />
      )}

      {/* 评分题渲染 */}
      {question.type === 'rating' && (
        <div className="flex items-center gap-2 py-1">
          {Array.from({ length: question.maxRating ?? 5 }, (_, i) => {
            const score = i + 1;
            const selected = (value as number) === score;
            return (
              <button
                key={score}
                onClick={() => onChange(question.id, score)}
                className="focus:outline-none transition-transform hover:scale-110"
                aria-label={`${score}分`}
              >
                <Star
                  className={cn(
                    'h-8 w-8 transition-colors',
                    selected
                      ? 'text-yellow-400 fill-yellow-400'
                      : score <= (value as number)
                        ? 'text-yellow-400 fill-yellow-200'
                        : 'text-gray-200 fill-transparent'
                  )}
                />
              </button>
            );
          })}
          <span className="ml-2 text-sm text-gray-400">
            {(value as number) || 0} / {question.maxRating ?? 5} 分
          </span>
        </div>
      )}
    </div>
  );
}
