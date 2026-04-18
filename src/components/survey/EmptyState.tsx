'use client';

import { Plus, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function EmptyState() {
  const router = useRouter();

  const handleCreate = async () => {
    const { SurveyRepo } = await import('@/lib/db/surveys');
    const survey = await SurveyRepo.create();
    router.push(`/survey/${survey.id}/edit`);
  };

  return (
    <div className="col-span-full flex flex-col items-center justify-center py-20 px-4">
      {/* 扁平图标区 */}
      <div className="w-16 h-16 bg-[#EFF6FF] border-2 border-dashed border-[#93C5FD] rounded-xl flex items-center justify-center mb-5">
        <ClipboardList className="w-8 h-8 text-[#3B82F6]" strokeWidth={1.5} />
      </div>

      <h2 className="text-base font-semibold text-[#1E293B] mb-1.5">
        还没有问卷
      </h2>
      <p className="text-sm text-[#94A3B8] mb-6 text-center max-w-xs">
        创建你的第一份问卷，开始收集反馈与意见
      </p>

      <Button
        onClick={handleCreate}
        className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-9 px-4 gap-1.5 text-sm font-medium rounded-md shadow-none"
      >
        <Plus className="h-4 w-4" />
        新建问卷
      </Button>
    </div>
  );
}
