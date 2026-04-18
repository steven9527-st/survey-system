import { db } from '../db/index';
import type { ResponseWithAnswers, Response, Answer } from '../types/survey';
import { nanoid } from 'nanoid';

/** Response Repo — 答卷数据操作层 */
export class ResponseRepo {
  /**
   * 提交答卷（含答案，事务性写入）
   *
   * @returns 新创建的 response ID
   */
  static async submit(
    response: Omit<Response, 'id'>,
    answers: Omit<Answer, 'id'>[]
  ): Promise<string> {
    const id = nanoid(21);

    await db.transaction('rw', [db.responses, db.answers], async () => {
      const newResponse: Response = { ...response, id };
      await db.responses.add(newResponse);

      const answerRecords: Answer[] = answers.map((a) => ({
        ...a,
        id: nanoid(21),
        responseId: id,
      }));
      if (answerRecords.length > 0) {
        await db.answers.bulkAdd(answerRecords);
      }
    });

    return id;
  }

  /** 获取某问卷的所有答卷（含嵌套答案，按提交时间倒序） */
  static async listBySurvey(surveyId: string): Promise<ResponseWithAnswers[]> {
    const responses = await db.responses
      .where('surveyId')
      .equals(surveyId)
      .reverse()
      .sortBy('submittedAt');

    if (responses.length === 0) return [];

    const responseIds = responses.map((r) => r.id);
    const allAnswers = await db.answers
      .where('responseId')
      .anyOf(responseIds)
      .toArray();

    return responses.map((r) => ({
      ...r,
      answers: allAnswers.filter((a) => a.responseId === r.id),
    }));
  }
}
