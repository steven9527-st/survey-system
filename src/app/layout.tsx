import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';

export const metadata: Metadata = {
  title: '问卷调研',
  description: '本地化问卷调研系统 - 创建、编辑、发布和收集问卷反馈',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#F8FAFC]">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
