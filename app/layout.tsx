import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'あかり先生（AI家庭教師）',
  description:
    '中学生の高校受験（英語・数学）を応援するAI家庭教師。無料で10問の診断が受けられます。',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        {/* アクセス数の計測（Cookieは使わない。Vercelにデプロイしたときだけ動く） */}
        <Analytics />
      </body>
    </html>
  );
}
