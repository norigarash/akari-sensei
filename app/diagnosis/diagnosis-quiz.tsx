'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  freeDiagnosisQuestions,
  type DiagnosisQuestion,
} from '../../data/free-diagnosis-questions';
import JaText from '../_components/ja-text';

// ---------------------------------------------------------------------------
// データの読み方（アダプタ）
// data/free-diagnosis-questions.ts の DiagnosisQuestion を、画面で使いやすい形に直す。
//   question: 1行目が問題文、2行目以降が式や英文（ない問題もある）
//             → question と expression に分ける
//   choices:  { id, text, misconception?: { code, explanation } }
//             → misconception は生徒向けの説明（explanation）だけを使う
//   answer:   正解の選択肢の記号（'a'〜'd'）→ answerIndex（0〜3）に直す
// ---------------------------------------------------------------------------
type QuizQuestion = {
  subject: 'math' | 'english';
  unit: string;
  question: string;
  expression: string;
  choices: { text: string; misconception?: string }[];
  answerIndex: number;
  explanation: string;
};

function toQuizQuestion(q: DiagnosisQuestion): QuizQuestion {
  // 本物のデータは、問題文の2行目以降に式や英文が入っている。
  const [first, ...rest] = q.question.split('\n');
  return {
    subject: q.subject,
    unit: q.unit,
    question: first,
    expression: rest.join('\n'),
    choices: q.choices.map((c) => ({
      text: c.text,
      misconception: c.misconception?.explanation,
    })),
    answerIndex: q.choices.findIndex((c) => c.id === q.answer),
    explanation: q.explanation,
  };
}

const PRAISE = [
  'すごい！よくできたね',
  'やったね！その調子',
  '正解！さすがだね',
  'ばっちり！先生もうれしいな',
];
const MARKS = ['ア', 'イ', 'ウ', 'エ'];

export default function DiagnosisQuiz() {
  const questions = useMemo(
    () => freeDiagnosisQuestions.map(toQuizQuestion),
    [],
  );
  const total = questions.length;
  const [index, setIndex] = useState(0);
  // answers[i] は i 問目に選んだ選択肢の番号。まだ答えていない問いは null。
  // 点数はここから毎回数え直すので、戻って進み直しても二重になりません。
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    questions.map(() => null),
  );
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const answered = answers[index] !== null;
  const chosen = answers[index];

  const score = useMemo(
    () =>
      answers.reduce<number>(
        (sum, a, i) => sum + (a === questions[i].answerIndex ? 1 : 0),
        0,
      ),
    [answers, questions],
  );

  function choose(choiceIndex: number) {
    if (answered) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = choiceIndex;
      return next;
    });
  }

  function goNext() {
    if (!answered) return;
    if (index === total - 1) {
      setFinished(true);
    } else {
      setIndex(index + 1);
    }
  }

  function goBack() {
    if (index > 0) setIndex(index - 1);
  }

  function retry() {
    setAnswers(questions.map(() => null));
    setIndex(0);
    setFinished(false);
  }

  if (finished) {
    return (
      <DiagnosisResult
        questions={questions}
        answers={answers}
        onRetry={retry}
      />
    );
  }

  const isCorrect = chosen === question.answerIndex;
  const wrongChoice =
    chosen !== null && !isCorrect ? question.choices[chosen] : null;

  return (
    <div>
      <button
        type="button"
        className="back-btn"
        onClick={goBack}
        disabled={index === 0}
      >
        ← 前の問題へ
      </button>

      <div className="progress-row">
        <span>
          第{index + 1}問 / {total}問
        </span>
        <span>{score}問 正解</span>
      </div>
      <div
        className="progress-bar"
        role="progressbar"
        aria-valuenow={index}
        aria-valuemax={total}
      >
        <div style={{ width: `${(index / total) * 100}%` }} />
      </div>

      <div className="card">
        <div>
          <span
            className={`chip ${question.subject === 'math' ? 'chip-math' : 'chip-eng'}`}
          >
            {question.subject === 'math' ? '数学' : '英語'}
          </span>
          <span className="chip">{question.unit}</span>
        </div>
        <p className="q-text">
          <JaText text={question.question} />
          {question.expression && (
            <>
              <br />
              <span style={{ whiteSpace: 'nowrap' }}>
                {question.expression}
              </span>
            </>
          )}
        </p>

        <div>
          {question.choices.map((choice, i) => {
            const isAnswer = i === question.answerIndex;
            const isChosen = i === chosen;
            const className = [
              'choice',
              answered && isAnswer ? 'choice-correct' : '',
              answered && isChosen && !isAnswer ? 'choice-wrong' : '',
              answered && !isAnswer && !isChosen ? 'choice-dim' : '',
            ].join(' ');
            return (
              <button
                key={i}
                type="button"
                className={className}
                onClick={() => choose(i)}
                disabled={answered}
              >
                <span className="choice-mark">{MARKS[i]}</span>
                <span className="choice-text">
                  <JaText text={choice.text} />
                </span>
                {answered && isAnswer && (
                  <span className="choice-result">○ 正解</span>
                )}
                {answered && isChosen && !isAnswer && (
                  <span className="choice-result">× えらんだ答え</span>
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            className={
              isCorrect ? 'feedback feedback-good' : 'feedback feedback-bad'
            }
          >
            <h3>
              {isCorrect
                ? `○ ${PRAISE[index % PRAISE.length]}`
                : '× ざんねん…でも、ここがポイントだよ'}
            </h3>
            {wrongChoice?.misconception && (
              <p>
                <JaText text={wrongChoice.misconception} />
              </p>
            )}
            <p>
              <JaText text={question.explanation} />
            </p>
          </div>
        )}

        <button
          type="button"
          className="btn-primary"
          onClick={goNext}
          disabled={!answered}
        >
          {index === total - 1 ? '診断を終える' : '次の問題へ'}
        </button>
      </div>

      <AkariBubble
        text={
          answered
            ? isCorrect
              ? 'その調子！次も一緒にがんばろう！'
              : '大丈夫、ここで覚えれば次はできるよ。'
            : 'わからないときは、いちばん近いと思うものを選んでね。間違えても大丈夫、あかり先生がちゃんと教えるから！'
        }
      />
    </div>
  );
}

function AkariBubble({ text }: { text: string }) {
  return (
    <div className="speech">
      <Image
        className="akari-mini"
        src="/akari-sensei-avatar.webp"
        alt=""
        width={44}
        height={44}
      />
      <div className="bubble">
        <span className="bubble-who">あかり先生</span>
        <JaText text={text} />
      </div>
    </div>
  );
}

function DiagnosisResult({
  questions,
  answers,
  onRetry,
}: {
  questions: QuizQuestion[];
  answers: (number | null)[];
  onRetry: () => void;
}) {
  const total = questions.length;
  const score = answers.reduce<number>(
    (sum, a, i) => sum + (a === questions[i].answerIndex ? 1 : 0),
    0,
  );
  const bySubject = (subject: 'math' | 'english') => {
    const list = questions
      .map((q, i) => ({ q, i }))
      .filter(({ q }) => q.subject === subject);
    const ok = list.filter(({ q, i }) => answers[i] === q.answerIndex).length;
    return { ok, total: list.length };
  };
  const math = bySubject('math');
  const english = bySubject('english');
  const wrong = questions
    .map((q, i) => ({ q, i }))
    .filter(({ q, i }) => answers[i] !== q.answerIndex);
  const weakUnits = [...new Set(wrong.map(({ q }) => q.unit))];

  return (
    <div>
      <div className="card">
        <h2>おつかれさま！診断が終わったよ</h2>
        <p className="score-big">
          {score} <small>/ {total}問 正解</small>
        </p>
        <div className="breakdown">
          <div className="breakdown-row">
            <span>数学</span>
            <span>
              {math.ok} / {math.total}問
            </span>
          </div>
          <div className="progress-bar">
            <div style={{ width: `${(math.ok / math.total) * 100}%` }} />
          </div>
          <div className="breakdown-row">
            <span>英語</span>
            <span>
              {english.ok} / {english.total}問
            </span>
          </div>
          <div className="progress-bar">
            <div style={{ width: `${(english.ok / english.total) * 100}%` }} />
          </div>
        </div>

        <h3>あなたの弱点</h3>
        {weakUnits.length === 0 ? (
          <p>弱点は見つかりませんでした。全問正解なんて、すごすぎるよ…！</p>
        ) : (
          <>
            <div className="weak-chips">
              {weakUnits.map((unit) => (
                <span key={unit} className="weak-chip">
                  <JaText text={unit} />
                </span>
              ))}
            </div>
            <p>
              間違えた問題の単元だよ。ここから復習していこうね。
              <strong>一緒にがんばろう！</strong>
            </p>
          </>
        )}
      </div>

      {wrong.length > 0 && (
        <div className="card">
          <h2>間違えた問題をもう一度見てみよう</h2>
          <p>問題をタップすると、正しい答えと解説が見られるよ。</p>
          {wrong.map(({ q, i }) => {
            const mine = q.choices[answers[i] ?? -1];
            const correct = q.choices[q.answerIndex];
            return (
              <details key={i} className="review">
                <summary>
                  {q.subject === 'math' ? '数学' : '英語'}・{q.unit}：
                  {q.expression || q.question}
                </summary>
                <div className="review-body">
                  <p className="ans-correct">○ 正しい答え：{correct.text}</p>
                  <p className="ans-yours">
                    × あなたの答え：{mine?.text ?? '—'}
                  </p>
                  {mine?.misconception && (
                    <p>
                      <JaText text={mine.misconception} />
                    </p>
                  )}
                  <p>
                    <JaText text={q.explanation} />
                  </p>
                </div>
              </details>
            );
          })}
        </div>
      )}

      <AkariBubble
        text={
          weakUnits.length === 0
            ? '全問正解なんて、すごすぎるよ…！この調子で、一緒にがんばろう！'
            : `10問だけでも、ここまで見えてきたよ。弱点は「${weakUnits.join('」「')}」だね。1つずつ照らしていこうね。一緒にがんばろう！`
        }
      />

      <div style={{ height: 16 }} />
      <button type="button" className="btn-primary" onClick={onRetry}>
        もう一度診断する
      </button>
      <p className="note">
        もっとくわしく知りたい？精密診断は、いま準備中なの。もう少し待っててね。
      </p>
    </div>
  );
}
