'use client';

import { Pencil, Trash2, ExternalLink, CheckCircle2, FileText, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SurveyStatus } from '@/lib/types/survey';
import { formatDate } from '@/lib/utils/date';

interface SurveyCardProps {
  survey: {
    id: string;
    title: string;
    status: SurveyStatus;
    createdAt: Date;
    updatedAt: Date;
    questionCount: number;
  };
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
  onPublish?: (id: string) => void;
  onUnpublish?: (id: string) => void;
}

const STATUS_CONFIG: Record<SurveyStatus, { label: string; className: string; dot: string }> = {
  draft: {
    label: '草稿',
    className: 'bg-slate-100 text-slate-600 border border-slate-200',
    dot: 'bg-slate-400',
  },
  published: {
    label: '已发布',
    className: 'bg-green-50 text-green-700 border border-green-200',
    dot: 'bg-green-500',
  },
};

export function SurveyCard({
  survey,
  onClick,
  onDelete,
  onPublish,
  onUnpublish,
}: SurveyCardProps) {
  const config = STATUS_CONFIG[survey.status];

  return (
    <div
      className="bg-white border border-[#E2E8F0] rounded-lg cursor-pointer transition-colors duration-150 hover:border-[#93C5FD] hover:bg-[#F8FBFF] group"
      onClick={() => onClick(survey.id)}
    >
      {/* 顶部色条 — 区分状态 */}
      <div
        className={`h-1 w-full rounded-t-lg ${survey.status === 'published' ? 'bg-[#22C55E]' : 'bg-[#CBD5E1]'}`}
      />

      <div className="p-4">
        {/* 标题行 */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-semibold text-[14px] leading-snug text-[#1E293B] group-hover:text-[#2563EB] transition-colors line-clamp-2 flex-1">
            {survey.title}
          </h3>
          <span className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${config.className}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${config.dot}`} />
            {config.label}
          </span>
        </div>

        {/* 元信息 */}
        <div className="flex items-center gap-3 text-[12px] text-[#94A3B8] mb-3">
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            {survey.questionCount} 道题
          </span>
          <span>·</span>
          <span>{formatDate(survey.createdAt, 'relative')}</span>
        </div>

        {/* 操作栏 */}
        <div
          className="flex items-center gap-1 pt-3 border-t border-[#F1F5F9]"
          onClick={(e) => e.stopPropagation()}
        >
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 gap-1 text-[12px] text-[#64748B] hover:text-[#2563EB] hover:bg-blue-50 rounded"
            onClick={() => onClick(survey.id)}
          >
            <Pencil className="h-3 w-3" />
            编辑
          </Button>

          {survey.status === 'draft' && onPublish && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 gap-1 text-[12px] text-[#16A34A] hover:text-[#15803D] hover:bg-green-50 rounded"
              onClick={() => onPublish(survey.id)}
            >
              <CheckCircle2 className="h-3 w-3" />
              发布
            </Button>
          )}

          {survey.status === 'published' && onUnpublish && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 gap-1 text-[12px] text-[#D97706] hover:text-[#B45309] hover:bg-amber-50 rounded"
              onClick={() => onUnpublish(survey.id)}
            >
              <RotateCcw className="h-3 w-3" />
              撤回
            </Button>
          )}

          {survey.status === 'published' && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 gap-1 text-[12px] text-[#3B82F6] hover:text-[#2563EB] hover:bg-blue-50 rounded"
              asChild
            >
              <a href={`/survey/${survey.id}/fill`} target="_blank">
                <ExternalLink className="h-3 w-3" />
                填写链接
              </a>
            </Button>
          )}

          <div className="flex-1" />

          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-[#CBD5E1] hover:text-[#EF4444] hover:bg-red-50 rounded"
            onClick={() => onDelete(survey.id)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
