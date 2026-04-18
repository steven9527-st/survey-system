import { nanoid } from 'nanoid';

/** 生成 nanoid(21) 格式的唯一 ID */
export function generateId(): string {
  return nanoid(21);
}
