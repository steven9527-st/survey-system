import { db } from '../db/index';
import type { Option } from '../types/survey';
import { nanoid } from 'nanoid';
import { LIMITS } from '../types/constants';

/** Option Repo — 选项数据操作层 */
export class OptionRepo {
  /** 添加选项 */
  static async create(option: Omit<Option, 'id'>): Promise<string> {
    // 容量校验：单题最多4个选项
    const count = await db.options
      .where('questionId')
      .equals(option.questionId)
      .count();

    if (count >= LIMITS.MAX_OPTIONS) {
      throw new Error(`每道题最多 ${LIMITS.MAX_OPTIONS} 个选项`);
    }

    const id = nanoid(21);
    await db.options.add({ ...option, id });
    return id;
  }

  /** 更新选项标签 */
  static async update(id: string, label: string): Promise<void> {
    await db.options.update(id, { label });
  }

  /** 删除选项 */
  static async delete(id: string): Promise<void> {
    await db.options.delete(id);
  }

  /** 统计某题目的选项数量（容量校验用） */
  static async countByQuestion(questionId: string): Promise<number> {
    return db.options.where('questionId').equals(questionId).count();
  }
}
