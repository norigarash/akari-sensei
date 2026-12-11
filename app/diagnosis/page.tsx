import type { Metadata } from 'next';
import DiagnosisQuiz from './diagnosis-quiz';

export const metadata: Metadata = {
  title: '無料診断｜あかり先生（AI家庭教師）',
  description:
    '英語と数学の両方なら10問、1教科だけなら5問の無料診断。どこでつまずいているかを、あかり先生が見つけます。',
};

export default function DiagnosisPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">
      <h1>無料診断</h1>
      <p className="mt-1 text-foreground-sub">
        英語と数学の両方なら10問、1教科だけなら5問だよ。わからないときは、いちばん近いと思うものを選んでね。間違えても大丈夫、あかり先生がちゃんと教えるから！
      </p>
      <div className="mt-6">
        <DiagnosisQuiz />
      </div>
    </main>
  );
}
