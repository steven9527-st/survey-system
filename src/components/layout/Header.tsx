'use client';

import { useRouter } from 'next/navigation';
import { Plus, ClipboardList } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Header() {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 w-full bg-white border-b border-[#E2E8F0]">
      <div className="container mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#3B82F6] rounded-md flex items-center justify-center">
            <ClipboardList className="w-4 h-4 text-white" />
          </div>
          <span className="text-base font-bold text-[#1E293B] tracking-tight">问卷调研</span>
        </div>

        <Button
          size="sm"
          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white h-8 px-3 gap-1.5 text-sm font-medium rounded-md shadow-none"
          onClick={async () => {
            const { SurveyRepo } = await import('@/lib/db/surveys');
            const survey = await SurveyRepo.create();
            router.push(`/survey/${survey.id}/edit`);
          }}
        >
          <Plus className="h-3.5 w-3.5" />
          新建问卷
        </Button>
      </div>
    </header>
  );
}
