import type { Metadata } from 'next';
import DiagnosisQuiz from './diagnosis-quiz';

export const metadata: Metadata = {
  title: '無料診断｜あかり先生（AI家庭教師）',
  description:
    'はじめまして、あかり先生だよ。数学5問・英語5問、だいたい10分で、今の「つまずきポイント」が分かる無料診断だよ。',
};

export default function DiagnosisPage() {
  return (
    <main>
      <h1>無料診断</h1>
      <p>
        英語と数学、ぜんぶで10問だよ。わからないときは、いちばん近いと思うものを選んでね。間違えても大丈夫、あかり先生がちゃんと教えるから！
      </p>
      <DiagnosisQuiz />
    </main>
  );
}
