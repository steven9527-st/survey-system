'use client';

import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { X, Plus } from 'lucide-react';
import type { Option } from '@/lib/types/survey';
import { LIMITS } from '@/lib/types/constants';

interface OptionEditorProps {
  options: Option[];
  onAdd: () => void;
  onRemove: (optionId: string) => void;
  onUpdateLabel: (optionId: string, label: string) => void;
  readOnly?: boolean;
}

export function OptionEditor({
  options,
  onAdd,
  onRemove,
  onUpdateLabel,
  readOnly = false,
}: OptionEditorProps) {
  const isMaxedOut = options.length >= LIMITS.MAX_OPTIONS;

  return (
    <div className="space-y-2 mt-2">
      {options.map((option, index) => (
        <div key={option.id} className="flex items-center gap-2 group">
          <span className="text-xs text-gray-400 font-mono shrink-0 w-5">
            {String.fromCharCode(65 + index)}.
          </span>
          <Input
            value={option.label}
            onChange={(e) => onUpdateLabel(option.id, e.target.value)}
            placeholder={`选项 ${index + 1}`}
            className="h-8 text-sm"
            disabled={readOnly}
          />
          {!readOnly && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 hover:text-red-500"
              onClick={() => onRemove(option.id)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      ))}

      {!readOnly && !isMaxedOut && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onAdd}
          className="h-8 gap-1 text-xs text-blue-600 hover:bg-blue-50 pl-7"
        >
          <Plus className="h-3.5 w-3.5" />
          添加选项 ({options.length}/{LIMITS.MAX_OPTIONS})
        </Button>
      )}
    </div>
  );
}
