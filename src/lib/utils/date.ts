/**
 * 格式化日期为中文友好格式
 * @param date - 日期对象或字符串
 * @param format - 输出格式：'full'=YYYY年MM月DD日 HH:mm, 'date'=YYYY-MM-DD, 'relative'=相对时间
 */
export function formatDate(
  date: Date | string,
  format: 'full' | 'date' | 'relative' = 'full'
): string {
  const d = typeof date === 'string' ? new Date(date) : date;

  if (isNaN(d.getTime())) return '';

  switch (format) {
    case 'full': {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}年${pad(d.getMonth() + 1)}月${pad(d.getDate())}日 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    case 'date': {
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    case 'relative': {
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      const diffHour = Math.floor(diffMs / 3600000);
      const diffDay = Math.floor(diffMs / 86400000);

      if (diffMin < 1) return '刚刚';
      if (diffMin < 60) return `${diffMin}分钟前`;
      if (diffHour < 24) return `${diffHour}小时前`;
      if (diffDay < 7) return `${diffDay}天前`;
      return formatDate(d, 'date');
    }
    default:
      return d.toLocaleDateString('zh-CN');
  }
}
