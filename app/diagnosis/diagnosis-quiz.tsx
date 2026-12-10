'use client';

import { useState } from 'react';
import JaText from '@/app/_components/ja-text';
import {
  freeDiagnosisQuestions,
  type Choice,
  type ChoiceId,
  type DiagnosisQuestion,
  type Subject,
} from '@/data/free-diagnosis-questions';
import {
  trackDiagnosisCompleted,
  trackQuestionAnswered,
} from './progress-tracking';

/** 選択肢の記号の表示（テストでよく使う ア・イ・ウ・エ） */
const CHOICE_LABELS: Record<ChoiceId, string> = {
  a: 'ア',
  b: 'イ',
  c: 'ウ',
  d: 'エ',
};

const SUBJECT_LABELS: Record<Subject, string> = {
  math: '数学',
  english: '英語',
};

/** 正解したときの、あかり先生のほめ言葉（問題ごとに順番に変える） */
const PRAISES = [
  'すごい！よくできたね',
  'やったね！その調子',
  '正解！さすがだね',
  'ばっちり！先生もうれしいな',
];

/** 結果画面で教科を並べる順番 */
const SUBJECT_ORDER: readonly Subject[] = ['math', 'english'];

/** 問題IDごとに、選んだ選択肢を記録する */
type Answers = Partial<Record<string, ChoiceId>>;

/**
 * 正解数を、記録された答えから毎回数え直す。
 * 加算式にしないので、前の問題に戻っても二重に数えられない。
 */
function countCorrect(
  questions: readonly DiagnosisQuestion[],
  answers: Answers,
): number {
  return questions.filter((q) => answers[q.id] === q.answer).length;
}

export default function DiagnosisQuiz() {
  const questions = freeDiagnosisQuestions;
  const total = questions.length;

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [finished, setFinished] = useState(false);

  if (finished) {
    return <DiagnosisResult questions={questions} answers={answers} />;
  }

  const question = questions[index];
  const selectedId = answers[question.id];
  const answered = selectedId !== undefined;
  const isFirst = index === 0;
  const isLast = index === total - 1;

  function choose(choiceId: ChoiceId) {
    // 診断なので、一度答えた問題は答えを変えられないようにする
    if (answered) return;
    setAnswers((prev) =>
      prev[question.id] !== undefined
        ? prev
        : { ...prev, [question.id]: choiceId },
    );
    // 何問目まで答えたかを記録する（1問につき1回だけ）
    trackQuestionAnswered(index + 1);
  }

  function goNext() {
    if (!answered) return;
    if (isLast) {
      setFinished(true);
      trackDiagnosisCompleted();
    } else {
      setIndex((i) => i + 1);
    }
    window.scrollTo({ top: 0 });
  }

  function goPrev() {
    if (isFirst) return;
    setIndex((i) => i - 1);
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="flex flex-col gap-5">
      <Progress current={index + 1} total={total} />

      <section className="card">
        <p className="text-small font-bold text-foreground-muted">
          {SUBJECT_LABELS[question.subject]}・{question.unit}
        </p>
        <p className="mt-2 whitespace-pre-line text-body font-bold">
          <JaText text={question.question} />
        </p>

        <ul className="mt-5 flex flex-col gap-3">
          {question.choices.map((choice) => (
            <li key={choice.id}>
              <ChoiceButton
                choice={choice}
                answered={answered}
                isSelected={choice.id === selectedId}
                isCorrect={choice.id === question.answer}
                onChoose={() => choose(choice.id)}
              />
            </li>
          ))}
        </ul>
      </section>

      <div aria-live="polite">
        {answered && (
          <Feedback
            question={question}
            questionNumber={index + 1}
            selectedId={selectedId}
          />
        )}
      </div>

      <nav className="flex gap-3" aria-label="問題の移動">
        <button
          type="button"
          className="btn-secondary"
          onClick={goPrev}
          disabled={isFirst}
        >
          ← 前の問題へ
        </button>
        <button
          type="button"
          className="btn-primary flex-1"
          onClick={goNext}
          disabled={!answered}
        >
          {isLast ? '診断を終える' : '次の問題へ'}
        </button>
      </nav>
    </div>
  );
}

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div>
      <p className="font-bold">
        第{current}問 <span className="text-foreground-muted">/ {total}問</span>
      </p>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-border"
        role="progressbar"
        aria-label="診断の進み具合"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
      >
        <div
          className="h-full rounded-full bg-primary transition-[width]"
          style={{ width: `${(current / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

function ChoiceButton({
  choice,
  answered,
  isSelected,
  isCorrect,
  onChoose,
}: {
  choice: Choice;
  answered: boolean;
  isSelected: boolean;
  isCorrect: boolean;
  onChoose: () => void;
}) {
  let stateClass =
    'border-border bg-surface cursor-pointer hover:border-primary-lighter hover:bg-primary-soft';
  let mark: string | null = null;

  if (answered) {
    if (isCorrect) {
      stateClass = 'border-success bg-success-soft';
      mark = isSelected ? '○ 正解' : '○ 正しい答え';
    } else if (isSelected) {
      stateClass = 'border-error bg-error-soft';
      mark = '× あなたの答え';
    } else {
      stateClass = 'border-border bg-surface text-foreground-muted';
    }
  }

  return (
    <button
      type="button"
      onClick={onChoose}
      disabled={answered}
      aria-pressed={isSelected}
      className={`flex min-h-12 w-full items-center gap-3 rounded-button border-2 px-4 py-3 text-left text-body transition-colors ${stateClass}`}
    >
      <span className="font-bold">{CHOICE_LABELS[choice.id]}</span>
      <span className="flex-1">
        <JaText text={choice.text} />
      </span>
      {mark && (
        <span className="shrink-0 text-small font-bold text-foreground">
          {mark}
        </span>
      )}
    </button>
  );
}

function Feedback({
  question,
  questionNumber,
  selectedId,
}: {
  question: DiagnosisQuestion;
  questionNumber: number;
  selectedId: ChoiceId;
}) {
  const isCorrect = selectedId === question.answer;
  const selected = question.choices.find((c) => c.id === selectedId);
  const correct = question.choices.find((c) => c.id === question.answer);

  return (
    <section
      className={`rounded-card border-2 p-5 text-foreground ${
        isCorrect
          ? 'border-success bg-success-soft'
          : 'border-error bg-error-soft'
      }`}
    >
      <h2>
        {isCorrect ? (
          `○ ${PRAISES[(questionNumber - 1) % PRAISES.length]}`
        ) : (
          <>
            {/* 幅が足りないときは「…」のあとで折り返す */}
            <span className="whitespace-nowrap">× ざんねん…</span>
            <span className="whitespace-nowrap">でも、ここがポイントだよ</span>
          </>
        )}
      </h2>

      {!isCorrect && selected?.misconception && (
        <div className="mt-3">
          <p className="font-bold">どこでつまずいちゃったかな？</p>
          <p className="mt-1">
            <JaText text={selected.misconception.explanation} />
          </p>
        </div>
      )}

      <div className="mt-4">
        <p className="font-bold">
          あかり先生の解説
          {!isCorrect && correct && (
            <>
              （正解は {CHOICE_LABELS[correct.id]}{' '}
              <JaText text={correct.text} /> だよ）
            </>
          )}
        </p>
        <p className="mt-1">
          <JaText text={question.explanation} />
        </p>
      </div>
    </section>
  );
}

// ===== 結果画面 =====

function DiagnosisResult({
  questions,
  answers,
}: {
  questions: readonly DiagnosisQuestion[];
  answers: Answers;
}) {
  const total = questions.length;
  const score = countCorrect(questions, answers);

  const subjects = SUBJECT_ORDER.map((subject) => {
    const inSubject = questions.filter((q) => q.subject === subject);
    return {
      subject,
      total: inSubject.length,
      correct: countCorrect(inSubject, answers),
    };
  }).filter((s) => s.total > 0);

  // 間違えた問題（問題番号も一緒に持っておく）
  const wrong = questions
    .map((question, i) => ({ question, number: i + 1 }))
    .filter(({ question }) => answers[question.id] !== question.answer);

  // 弱点：間違えた問題の単元（同じ単元は1回だけ）
  const weakUnits: { subject: Subject; unit: string }[] = [];
  for (const { question } of wrong) {
    const exists = weakUnits.some(
      (w) => w.subject === question.subject && w.unit === question.unit,
    );
    if (!exists) {
      weakUnits.push({ subject: question.subject, unit: question.unit });
    }
  }

  return (
    <div className="flex flex-col gap-5" aria-live="polite">
      {/* 正解数 */}
      <section className="card text-center">
        <h2>
          {/* 幅が足りないときは「！」のあとで折り返す */}
          <span className="whitespace-nowrap">おつかれさま！</span>
          <span className="whitespace-nowrap">診断が終わったよ</span>
        </h2>
        <p className="mt-3">
          <span className="text-title font-bold">{score}</span>
          <span className="font-bold"> / {total}問 正解</span>
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-3">
          {subjects.map((s) => (
            <div key={s.subject} className="rounded-button bg-primary-soft p-3">
              <dt className="font-bold text-foreground-sub">
                {SUBJECT_LABELS[s.subject]}
              </dt>
              <dd className="mt-1">
                {s.total}問中{' '}
                <span className="text-heading font-bold">{s.correct}</span>問
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 弱点 */}
      <section className="card">
        <h2>あなたの弱点</h2>
        {weakUnits.length === 0 ? (
          <p className="mt-3 rounded-button bg-success-soft p-4 font-bold">
            弱点は見つかりませんでした。全問正解なんて、すごすぎるよ…！
          </p>
        ) : (
          <>
            <p className="mt-2 text-foreground-sub">
              間違えた問題の単元だよ。ここから復習していこうね。一緒にがんばろう！
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {weakUnits.map((w) => (
                <li
                  key={`${w.subject}-${w.unit}`}
                  className="rounded-full border-2 border-error bg-error-soft px-4 py-1 font-bold"
                >
                  <JaText text={w.unit} />
                  <span className="font-normal text-foreground-sub">
                    （{SUBJECT_LABELS[w.subject]}）
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      {/* 間違えた問題のふり返り */}
      {wrong.length > 0 && (
        <section className="card">
          <h2>
            <span className="whitespace-nowrap">間違えた問題を</span>
            <span className="whitespace-nowrap">もう一度見てみよう</span>
          </h2>
          <p className="mt-2 text-foreground-sub">
            問題をタップすると、正しい答えと解説が見られるよ。
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {wrong.map(({ question, number }) => (
              <li key={question.id}>
                <ReviewItem
                  question={question}
                  number={number}
                  selectedId={answers[question.id]}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 精密診断への案内 */}
      <section className="card border-2 border-primary-lighter">
        <h2>もっとくわしく知りたい？</h2>
        <p className="mt-2">
          30〜50問で、単元ごとの理解度マップと4週間の学習プランが分かるよ。
        </p>
        {/* 精密診断はまだないので、押せない状態にしておく */}
        <button
          type="button"
          className="btn-primary mt-4 w-full flex-wrap"
          disabled
          aria-describedby="precise-diagnosis-status"
        >
          {/* 幅が足りないときは「（精密診断）」の前で折り返す */}
          <span className="whitespace-nowrap">もっとくわしく診断する</span>
          <span className="whitespace-nowrap">（精密診断）</span>
        </button>
        <p
          id="precise-diagnosis-status"
          className="mt-2 text-center font-bold text-foreground-sub"
        >
          準備中だよ。もう少し待っててね
        </p>
      </section>
    </div>
  );
}

function ReviewItem({
  question,
  number,
  selectedId,
}: {
  question: DiagnosisQuestion;
  number: number;
  selectedId: ChoiceId | undefined;
}) {
  const selected = question.choices.find((c) => c.id === selectedId);
  const correct = question.choices.find((c) => c.id === question.answer);

  return (
    <details className="group rounded-button border-2 border-border bg-surface">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 font-bold [&::-webkit-details-marker]:hidden">
        <span className="flex-1">
          第{number}問　{SUBJECT_LABELS[question.subject]}・
          <JaText text={question.unit} />
        </span>
        <span
          aria-hidden="true"
          className="text-foreground-muted transition-transform group-open:rotate-90"
        >
          ▶
        </span>
      </summary>

      <div className="flex flex-col gap-4 border-t-2 border-border px-4 py-4">
        <div>
          <p className="font-bold text-foreground-sub">問題</p>
          <p className="mt-1 whitespace-pre-line">
            <JaText text={question.question} />
          </p>
        </div>

        {selected && (
          <div className="rounded-button bg-error-soft p-3">
            <p className="font-bold">
              × あなたの答え：{CHOICE_LABELS[selected.id]}{' '}
              <JaText text={selected.text} />
            </p>
            {selected.misconception && (
              <p className="mt-1">
                <JaText text={selected.misconception.explanation} />
              </p>
            )}
          </div>
        )}

        {correct && (
          <p className="rounded-button bg-success-soft p-3 font-bold">
            ○ 正しい答え：{CHOICE_LABELS[correct.id]}{' '}
            <JaText text={correct.text} />
          </p>
        )}

        <div>
          <p className="font-bold text-foreground-sub">あかり先生の解説</p>
          <p className="mt-1">
            <JaText text={question.explanation} />
          </p>
        </div>
      </div>
    </details>
  );
}
