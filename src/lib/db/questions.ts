import { db } from '../db/index';
import type { QuestionWithOptions } from '../types/survey';
import { nanoid } from 'nanoid';

/** Question Repo — 题目数据操作层 */
export class QuestionRepo {
  /** 添加题目到指定问卷 */
  static async create(question: Omit<Question, 'id'>): Promise<string> {
    const id = nanoid(21);
    await db.questions.add({ ...question, id });
    return id;
  }

  /** 更新题目，返回更新的记录数 */
  static async update(
    id: string,
    changes: Partial<Omit<Question, 'id' | 'surveyId'>>
  ): Promise<number> {
    return db.questions.update(id, changes);
  }

  /** 删除题目（同时清理其选项） */
  static async delete(id: string): Promise<void> {
    await db.transaction('rw', [db.questions, db.options], async () => {
      await db.options.where('questionId').equals(id).delete();
      await db.questions.delete(id);
    });
  }

  /** 批量更新排序序号（拖拽后） */
  static async reorder(items: { id: string; orderIndex: number }[]): Promise<void> {
    await db.transaction('rw', [db.questions], async () => {
      for (const item of items) {
        await db.questions.update(item.id, { orderIndex: item.orderIndex });
      }
    });
  }

  /** 获取某问卷的所有题目（含嵌套选项，按 orderIndex 排序） */
  static async listBySurvey(surveyId: string): Promise<QuestionWithOptions[]> {
    const questions = await db.questions
      .where('surveyId')
      .equals(surveyId)
      .sortBy('orderIndex');

    if (questions.length === 0) return [];

    const questionIds = questions.map((q) => q.id);
    const allOptions = await db.options
      .where('questionId')
      .anyOf(questionIds)
      .toArray();

    return questions.map((q) => ({
      ...q,
      options: allOptions
        .filter((o) => o.questionId === q.id)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    }));
  }

  /** 统计某问卷的题目数量 */
  static async countBySurvey(surveyId: string): Promise<number> {
    return db.questions.where('surveyId').equals(surveyId).count();
  }
}

// Fix: Import types that are used in this file
import type { Question } from '../types/survey';
