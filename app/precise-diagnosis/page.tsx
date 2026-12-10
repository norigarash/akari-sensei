import type { Metadata } from 'next';
import { freeDiagnosisQuestions } from '@/data/free-diagnosis-questions';
import { MAX_QUESTIONS, MIN_QUESTIONS, maxQuestionCount } from './adaptive';
import PreciseQuiz from './precise-quiz';

export const metadata: Metadata = {
  title: '精密診断｜あかり先生（AI家庭教師）',
  description:
    '正解・不正解に合わせて問題のむずかしさが変わる精密診断。英語と数学の理解度を、あかり先生がくわしく見ます。',
};

export default function PreciseDiagnosisPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">
      <h1>精密診断</h1>
      <p className="mt-1 text-foreground-sub">
        あなたに合わせて、問題のむずかしさを変えていくよ。正解したら少しむずかしく、間違えたら少しやさしくするから、あせらず1問ずつ解いてみてね。
      </p>
      <p className="mt-3 rounded-card bg-primary-soft px-4 py-3 text-foreground-sub">
        いまは試作版だから、問題は最大{maxQuestionCount(freeDiagnosisQuestions)}
        問だよ。問題がそろったら、{MIN_QUESTIONS}〜{MAX_QUESTIONS}
        問でもっとくわしく見てあげられるからね。
      </p>
      <div className="mt-6">
        <PreciseQuiz />
      </div>
    </main>
  );
}
