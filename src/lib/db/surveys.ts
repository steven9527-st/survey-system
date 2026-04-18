import { z } from 'zod';
import { db } from '../db/index';
import type { SurveyWithQuestions, QuestionWithOptions, Survey, Question, Option, Response, Answer } from '../types/survey';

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

/** Survey Repo — 问卷数据操作层 */
export class SurveyRepo {
  /** 创建新问卷（草稿状态） */
  static async create(title = '未命名问卷'): Promise<Survey> {
    const now = new Date();
    const survey: Survey = {
      id: generateId(),
      title,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };
    await db.surveys.add(survey);
    return survey;
  }

  /** 更新问卷信息，返回更新的记录数 */
  static async update(
    id: string,
    changes: Partial<Omit<Survey, 'id' | 'createdAt'>>
  ): Promise<number> {
    if (changes.title !== undefined) {
      changes.updatedAt = new Date();
    }
    return db.surveys.update(id, changes);
  }

  /** 按 ID 获取问卷（含嵌套题目和选项） */
  static async getById(id: string): Promise<SurveyWithQuestions | undefined> {
    const survey = await db.surveys.get(id);
    if (!survey) return undefined;

    const questions = await db.questions
      .where('surveyId')
      .equals(id)
      .sortBy('orderIndex');

    // 批量加载每个题目的选项
    const questionIds = questions.map((q) => q.id);
    const allOptions = await db.options
      .where('questionId')
      .anyOf(questionIds)
      .toArray();

    const questionsWithOptions: QuestionWithOptions[] = questions.map((q) => ({
      ...q,
      options: allOptions
        .filter((o) => o.questionId === q.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));

    return { ...survey, questions: questionsWithOptions };
  }

  /** 获取全部问卷（按创建时间倒序） */
  static async listAll(): Promise<Survey[]> {
    return db.surveys.orderBy('createdAt').reverse().toArray();
  }

  /** 按状态筛选问卷 */
  static async listByStatus(status: Survey['status']): Promise<Survey[]> {
    return db.surveys.where('status').equals(status).reverse().sortBy('createdAt');
  }

  /** 删除问卷及其所有关联数据（事务性级联删除） */
  static async delete(id: string): Promise<void> {
    const questions = await db.questions.where('surveyId').equals(id).toArray();
    const questionIds = questions.map((q) => q.id);

    const responses = await db.responses.where('surveyId').equals(id).toArray();
    const responseIds = responses.map((r) => r.id);

    await db.transaction('rw', [db.surveys, db.questions, db.options, db.responses, db.answers], async () => {
      await db.answers.where('responseId').anyOf(responseIds).delete();
      await db.responses.where('surveyId').equals(id).delete();
      await db.options.where('questionId').anyOf(questionIds).delete();
      await db.questions.where('surveyId').equals(id).delete();
      await db.surveys.delete(id);
    });
  }

  /** 统计某问卷的题目数量 */
  static async countQuestions(surveyId: string): Promise<number> {
    return db.questions.where('surveyId').equals(surveyId).count();
  }

  /** 级联删除前获取完整快照（用于撤销功能） */
  static async getSnapshot(id: string): Promise<{
    survey: Survey;
    questions: Question[];
    options: Option[];
    responses: Response[];
    answers: Answer[];
  } | null> {
    const survey = await db.surveys.get(id);
    if (!survey) return null;

    const [questions, options, responses, answers] = await Promise.all([
      db.questions.where('surveyId').equals(id).toArray(),
      db.questions.where('surveyId').equals(id).toArray().then((qs) => {
        const qIds = qs.map((q) => q.id);
        return qIds.length > 0 ? db.options.where('questionId').anyOf(qIds).toArray() : [];
      }),
      db.responses.where('surveyId').equals(id).toArray(),
      db.responses.where('surveyId').equals(id).toArray().then((rs) => {
        const rIds = rs.map((r) => r.id);
        return rIds.length > 0 ? db.answers.where('responseId').anyOf(rIds).toArray() : [];
      }),
    ]);

    return { survey, questions, options, responses, answers };
  }

  /** 从快照恢复数据 */
  static async restoreFromSnapshot(snapshot: NonNullable<Awaited<ReturnType<typeof SurveyRepo.getSnapshot>>>): Promise<void> {
    await db.transaction('rw', [db.surveys, db.questions, db.options, db.responses, db.answers], async () => {
      await db.surveys.add(snapshot.survey);
      if (snapshot.questions.length > 0) await db.questions.bulkAdd(snapshot.questions);
      if (snapshot.options.length > 0) await db.options.bulkAdd(snapshot.options);
      if (snapshot.responses.length > 0) await db.responses.bulkAdd(snapshot.responses);
      if (snapshot.answers.length > 0) await db.answers.bulkAdd(snapshot.answers);
    });
  }
}

// 循环依赖解决：使用顶层导入的 nanoid
function generateId(): string {
  return nanoid(21);
}

// Import nanoid from top-level
import { nanoid } from 'nanoid';

