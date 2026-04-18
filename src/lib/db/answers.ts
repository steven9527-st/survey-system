import { db } from '../db/index';
import type { Answer } from '../types/survey';

/** Answer Repo — 答案数据操作层 */
export class AnswerRepo {
  /** 按答卷ID获取所有答案 */
  static async listByResponse(responseId: string): Promise<Answer[]> {
    return db.answers.where('responseId').equals(responseId).toArray();
  }

  /** 按题目ID统计答案数 */
  static async countByQuestion(questionId: string): Promise<number> {
    return db.answers.where('questionId').equals(questionId).count();
  }
}
