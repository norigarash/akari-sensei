import Link from 'next/link';
import JaText from '@/app/_components/ja-text';

const FREE_DIAGNOSIS_POINTS = [
  '無料で10問の診断が受けられます',
  '数学5問・英語5問、約10分',
  '終わると弱点が分かります',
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
          <JaText text="中学生の高校受験（英語・数学）を応援するAI家庭教師です。" />
        </p>
      </header>

      {/* 無料診断の案内 */}
      <section className="card border-2 border-primary-lighter">
        <h2>無料診断</h2>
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

      {/* 精密診断の案内（まだないので、控えめに出す） */}
      <p className="rounded-card bg-primary-soft px-4 py-3 text-foreground-sub">
        もっとくわしく診断する精密診断は、準備中です。
      </p>
    </main>
  );
}
