import Link from 'next/link';
import { maxQuestionCount } from '@/app/precise-diagnosis/adaptive';
import { freeDiagnosisQuestions } from '@/data/free-diagnosis-questions';

const FREE_DIAGNOSIS_POINTS = [
  '無料で10問、診断できるよ',
  '数学5問・英語5問で、だいたい10分',
  '終わったら、あなたの弱点を教えてあげるね',
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 py-10">
      <header>
        <h1>
          {/* 幅が足りないときは「（AI家庭教師）」の前で折り返す */}
          <span className="whitespace-nowrap">あかり先生</span>
          <span className="whitespace-nowrap">（AI家庭教師）</span>
        </h1>
        <p className="mt-3 text-foreground-sub">
          {/* 言葉の途中で折り返さないよう、区切りのいいところだけで折り返す */}
          <span className="whitespace-nowrap">はじめまして、</span>
          <span className="whitespace-nowrap">あかり先生だよ。</span>
          <span className="whitespace-nowrap">中学生の高校受験、</span>
          <span className="whitespace-nowrap">英語と数学を</span>
          <span className="whitespace-nowrap">一緒にがんばろう！</span>
        </p>
      </header>

      {/* 無料診断の案内 */}
      <section className="card border-2 border-primary-lighter">
        <h2>まずは無料診断から</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {FREE_DIAGNOSIS_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3">
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary"
              >
                ✓
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <Link href="/diagnosis" className="btn-primary mt-6 w-full">
          無料診断をはじめる
        </Link>
      </section>

      {/* 精密診断の案内（無料診断より控えめに出す） */}
      <section className="rounded-card bg-primary-soft px-4 py-4">
        <p className="text-foreground-sub">
          もっとくわしく知りたい人には、精密診断もあるよ。正解・不正解に合わせて、問題のむずかしさを変えていくね。いまは試作版だから、問題は最大
          {maxQuestionCount(freeDiagnosisQuestions)}問なの。
        </p>
        <Link href="/precise-diagnosis" className="btn-secondary mt-3 w-full">
          精密診断をやってみる
        </Link>
      </section>
    </main>
  );
}
