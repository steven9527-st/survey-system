import { z } from 'zod';
import type { SurveyStatus } from '../types/survey';

/** Survey 创建参数 Schema */
export const createSurveySchema = z.object({
  title: z.string().min(1).max(100).default('未命名问卷'),
});

/** Survey 更新参数 Schema */
export const updateSurveySchema = z.object({
  title: z.string().min(1).max(100).optional(),
  status: z.enum(['draft', 'published']).optional(),
});

/** 类型导出 */
export type CreateSurveyInput = z.infer<typeof createSurveySchema>;
export type UpdateSurveyInput = z.infer<typeof updateSurveySchema>;
