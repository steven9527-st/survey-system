import Dexie, { type Table } from 'dexie';
import type {
  Survey,
  Question,
  Option,
  Response,
  Answer,
} from '../types/survey';

/**
 * 问卷调研系统 IndexedDB 数据库
 *
 * 表结构:
 * - surveys:    问卷主表
 * - questions:  题目表 (FK → surveyId)
 * - options:    选项表 (FK → questionId)
 * - responses:  答卷表 (FK → surveyId)
 * - answers:    答案表 (FK → responseId + questionId)
 */
export class SurveyDatabase extends Dexie {
  surveys!: Table<Survey>;
  questions!: Table<Question>;
  options!: Table<Option>;
  responses!: Table<Response>;
  answers!: Table<Answer>;

  constructor() {
    super('SurveyDB');

    this.version(1).stores({
      surveys: 'id, status, createdAt',
      questions: 'id, surveyId, *type',
      options: 'id, questionId',
      responses: 'id, surveyId, submittedAt',
      answers: 'id, responseId, questionId',
    });
  }
}

/** 全局数据库单例 */
export const db = new SurveyDatabase();
