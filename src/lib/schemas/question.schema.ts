import { z } from 'zod';
import type { QuestionType } from '../types/survey';

/** 题型枚举值 */
export const QUESTION_TYPE_VALUES = ['radio', 'checkbox', 'text', 'rating'] as const;

/** Question 创建参数 Schema */
export const createQuestionSchema = z.object({
  surveyId: z.string().min(1),
  orderIndex: z.number().int().nonnegative(),
  type: z.enum(QUESTION_TYPE_VALUES),
  title: z.string().min(1).max(200).default('请输入题目标题'),
  required: z.boolean().default(false),
  maxRating: z.number().int().min(2).max(10).optional(),
  textType: z.enum(['single', 'multi']).optional(),
});

/** Question 更新参数 Schema */
export const updateQuestionSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  required: z.boolean().optional(),
  maxRating: z.number().int().min(2).max(10).optional(),
  textType: z.enum(['single', 'multi']).optional(),
  orderIndex: z.number().int().nonnegative().optional(),
});

/** 类型导出 */
export type CreateQuestionInput = z.infer<typeof createQuestionSchema>;
export type UpdateQuestionInput = z.infer<typeof updateQuestionSchema>;
