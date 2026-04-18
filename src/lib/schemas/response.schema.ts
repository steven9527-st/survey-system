import { z } from 'zod';

/** Option 创建参数 Schema */
export const createOptionSchema = z.object({
  questionId: z.string().min(1),
  label: z.string().min(1).max(50),
  sortOrder: z.number().int().nonnegative(),
});

/** Option 更新参数 Schema */
export const updateOptionSchema = z.object({
  label: z.string().min(1).max(50),
});

/** Answer 值 Schema（根据题型不同） */
export const answerValueSchema = z.union([
  z.string(),       // radio / text
  z.array(z.string()), // checkbox
  z.number().int(),   // rating
]);

/** Response 提交参数 Schema */
export const submitResponseSchema = z.object({
  surveyId: z.string().min(1),
});

/** Answer 创建参数 Schema */
export const createAnswerSchema = z.object({
  responseId: z.string().min(1),
  questionId: z.string().min(1),
  value: answerValueSchema,
});

/** 类型导出 */
export type CreateOptionInput = z.infer<typeof createOptionSchema>;
export type UpdateOptionInput = z.infer<typeof updateOptionSchema>;
export type SubmitResponseInput = z.infer<typeof submitResponseSchema>;
export type CreateAnswerInput = z.infer<typeof createAnswerSchema>;
export type AnswerValue = z.infer<typeof answerValueSchema>;
