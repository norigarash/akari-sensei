/**
 * 精密診断の結果のあとに出す「これからの作戦」。
 * 4週間の学習プラン・目標（大きな目標と小さな目標）・ゲート（進む段階）の3つ。
 * チェックした内容は、このブラウザの中だけに保存する（learning-store.ts）。
 */
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ProgressBar, SUBJECT_LABELS } from '@/app/_components/diagnosis-ui';
import {
  subjectsOf,
  type SubjectChoice,
} from '@/app/_components/subject-store';
import { CHOICE_LABELS } from '@/app/_components/subject-picker';
import type {
  DiagnosisQuestion,
  Subject,
} from '@/data/free-diagnosis-questions';
import { LEARNING_GATES, type LearningGate } from '@/data/learning-gates';
import {
  autoClearedGateIds,
  buildFourWeekPlan,
  isCheckableGate,
  type PlanWeek,
} from './learning-plan';
import {
  EMPTY_LEARNING_STATE,
  clearLearningState,
  loadLearningState,
  saveLearningState,
  type LearningState,
} from './learning-store';
import type { UnitUnderstanding } from './understanding';

const MAX_SMALL_GOALS = 5;

export default function LearningJourney({
  units,
  pool,
  choice,
}: {
  units: readonly UnitUnderstanding[];
  pool: readonly DiagnosisQuestion[];
  choice: SubjectChoice;
}) {
  // 選んだ教科のゲートだけを出す
  const subjects = subjectsOf(choice);
  const gates = LEARNING_GATES.filter((g) => subjects.includes(g.subject));
  // 最初に1回だけ：保存した内容を読んで、今回の診断でクリアしたゲートを足す
  const [boot] = useState(() => {
    const saved = loadLearningState();
    const newlyCleared = autoClearedGateIds(
      units,
      pool,
      saved.clearedGates,
      gates,
    );
    return {
      state: {
        ...saved,
        clearedGates: [...saved.clearedGates, ...newlyCleared],
      },
      newlyCleared,
    };
  });
  const [state, setState] = useState<LearningState>(boot.state);
  const [plan] = useState(() => buildFourWeekPlan(units));

  // 変わるたびに保存する
  useEffect(() => {
    saveLearningState(state);
  }, [state]);

  const weakUnits = units.filter((u) => u.level === 'weak');

  function resetAll() {
    if (
      !window.confirm(
        '目標やチェックの記録を、このブラウザから消すよ。いいかな？',
      )
    ) {
      return;
    }
    clearLearningState();
    setState(EMPTY_LEARNING_STATE);
  }

  return (
    <>
      <section className="card border-2 border-primary-lighter">
        <h2>ここからは作戦会議！</h2>
        <p className="mt-2">
          診断の結果をもとに、選んだ教科（{CHOICE_LABELS[choice]}
          ）の4週間の進め方を考えたよ。目標を立てて、1段ずつクリアしていこうね。あかり先生がずっと応援してるから！
        </p>
      </section>

      <FourWeekPlan
        plan={plan}
        doneTasks={state.doneTasks}
        onToggle={(taskId) =>
          setState((s) => ({
            ...s,
            doneTasks: s.doneTasks.includes(taskId)
              ? s.doneTasks.filter((id) => id !== taskId)
              : [...s.doneTasks, taskId],
          }))
        }
      />

      <GoalsPanel
        state={state}
        suggestions={weakUnits.map((u) => `今月中に${u.unit}をマスターする`)}
        onChange={setState}
      />

      <GateMap
        pool={pool}
        gates={gates}
        subjects={subjects}
        clearedGates={state.clearedGates}
        newlyCleared={boot.newlyCleared}
        onToggleManual={(gateId) =>
          setState((s) => ({
            ...s,
            clearedGates: s.clearedGates.includes(gateId)
              ? s.clearedGates.filter((id) => id !== gateId)
              : [...s.clearedGates, gateId],
          }))
        }
      />

      <section className="text-center">
        <p className="text-foreground-sub">
          目標やチェックは、このスマホ（ブラウザ）の中だけに保存しているよ。だれかに送ったりはしないから安心してね。
        </p>
        <button type="button" className="btn-secondary mt-3" onClick={resetAll}>
          記録を消す
        </button>
      </section>
    </>
  );
}

// ===== うれしいときのメッセージ =====

// 目標の文は自由に書けるので、改行は word-break: auto-phrase（文節で折り返す）にまかせる
function Celebration({ children }: { children: ReactNode }) {
  return (
    <p
      role="status"
      className="mt-3 rounded-button border-2 border-success bg-success-soft p-4 font-bold [word-break:auto-phrase]"
    >
      {children}
    </p>
  );
}

// ===== 4週間の学習プラン =====

function FourWeekPlan({
  plan,
  doneTasks,
  onToggle,
}: {
  plan: PlanWeek[];
  doneTasks: string[];
  onToggle: (taskId: string) => void;
}) {
  const allTasks = plan.flatMap((w) => w.tasks);
  const doneCount = allTasks.filter((t) => doneTasks.includes(t.id)).length;

  return (
    <section className="card" aria-labelledby="four-week-plan-title">
      <h2 id="four-week-plan-title">4週間の学習プラン</h2>
      <p className="mt-2 text-foreground-sub">
        弱い単元から順番に並べたよ。できたらチェックしてね。少しずつで大丈夫！
      </p>

      <p className="mt-4 font-bold">
        できたこと {doneCount} / {allTasks.length}
      </p>
      <ProgressBar
        current={doneCount}
        max={allTasks.length}
        label="4週間の学習プランの進み具合"
      />
      {doneCount === allTasks.length && (
        <Celebration>
          4週間のプラン、ぜんぶやりきったね！本当にすごい…！先生、ちょっと泣きそう。
        </Celebration>
      )}

      <ol className="mt-5 flex flex-col gap-4">
        {plan.map((week) => {
          const weekDone = week.tasks.every((t) => doneTasks.includes(t.id));
          return (
            <li
              key={week.week}
              className={`rounded-button border-2 p-4 ${
                weekDone ? 'border-success bg-success-soft' : 'border-border'
              }`}
            >
              <h3 className="font-bold">
                {week.week}週目：{week.theme}
              </h3>
              <ul className="mt-2 flex flex-col gap-2">
                {week.tasks.map((task) => (
                  <li key={task.id}>
                    <label className="flex min-h-12 cursor-pointer items-start gap-3 py-1">
                      <input
                        type="checkbox"
                        className="mt-1 size-6 shrink-0 accent-success"
                        checked={doneTasks.includes(task.id)}
                        onChange={() => onToggle(task.id)}
                      />
                      <span>
                        <span className="font-bold">{task.title}</span>
                        <span className="mt-1 block text-foreground-sub">
                          {task.detail}
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
              {weekDone && (
                <p className="mt-2 font-bold">
                  ○ {week.week}週目、ぜんぶできたね！えらすぎる…！
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ===== 目標 =====

function GoalsPanel({
  state,
  suggestions,
  onChange,
}: {
  state: LearningState;
  suggestions: string[];
  onChange: (update: (s: LearningState) => LearningState) => void;
}) {
  const [draft, setDraft] = useState('');
  const [justDone, setJustDone] = useState<string | null>(null);
  const goals = state.smallGoals;
  const doneCount = goals.filter((g) => g.done).length;
  const canAdd = goals.length < MAX_SMALL_GOALS;
  const unusedSuggestions = suggestions.filter(
    (s) => !goals.some((g) => g.text === s),
  );

  function addGoal(text: string) {
    const trimmed = text.trim();
    if (!trimmed || !canAdd) return;
    onChange((s) => ({
      ...s,
      smallGoals: [
        ...s.smallGoals,
        {
          id: `${Date.now()}-${s.smallGoals.length}`,
          text: trimmed,
          done: false,
        },
      ],
    }));
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    addGoal(draft);
    setDraft('');
  }

  return (
    <section className="card" aria-labelledby="goals-title">
      <h2 id="goals-title">目標を立てよう</h2>

      <label className="mt-4 block font-bold" htmlFor="big-goal">
        大きな目標
      </label>
      <input
        id="big-goal"
        type="text"
        maxLength={40}
        className="mt-2 min-h-12 w-full rounded-button border-2 border-border bg-surface px-4"
        placeholder="例：志望校に合格する"
        value={state.bigGoal}
        onChange={(e) => onChange((s) => ({ ...s, bigGoal: e.target.value }))}
      />
      {state.bigGoal.trim() && (
        <p className="mt-2 text-foreground-sub">
          いい目標だね！先生も全力で応援するよ。
        </p>
      )}

      <h3 className="mt-6 font-bold">小さな目標</h3>
      <p className="mt-1 text-foreground-sub">
        大きな目標までの、小さな一歩だよ。{MAX_SMALL_GOALS}つまで立てられるよ。
      </p>

      {goals.length > 0 && (
        <>
          <p className="mt-3 font-bold">
            達成 {doneCount} / {goals.length}
          </p>
          <ProgressBar
            current={doneCount}
            max={goals.length}
            label="小さな目標の達成"
          />
          <ul className="mt-3 flex flex-col gap-2">
            {goals.map((goal) => (
              <li key={goal.id} className="flex items-center gap-2">
                <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    className="size-6 shrink-0 accent-success"
                    checked={goal.done}
                    onChange={() => {
                      if (!goal.done) setJustDone(goal.text);
                      onChange((s) => ({
                        ...s,
                        smallGoals: s.smallGoals.map((g) =>
                          g.id === goal.id ? { ...g, done: !g.done } : g,
                        ),
                      }));
                    }}
                  />
                  <span
                    className={`[word-break:auto-phrase] ${goal.done ? 'text-foreground-muted line-through' : ''}`}
                  >
                    {goal.text}
                  </span>
                </label>
                <button
                  type="button"
                  className="min-h-12 shrink-0 px-3 text-foreground-sub underline"
                  onClick={() =>
                    onChange((s) => ({
                      ...s,
                      smallGoals: s.smallGoals.filter((g) => g.id !== goal.id),
                    }))
                  }
                  aria-label={`「${goal.text}」を消す`}
                >
                  消す
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      {justDone && goals.some((g) => g.text === justDone && g.done) && (
        <Celebration>
          やったね！「{justDone}」達成！先生、自分のことみたいにうれしいよ。
        </Celebration>
      )}

      {canAdd ? (
        <>
          <form className="mt-4 flex gap-2" onSubmit={submit}>
            <label htmlFor="small-goal" className="sr-only">
              小さな目標
            </label>
            <input
              id="small-goal"
              type="text"
              maxLength={40}
              className="min-h-12 min-w-0 flex-1 rounded-button border-2 border-border bg-surface px-4"
              placeholder="例：今月中に連立方程式をマスターする"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              type="submit"
              className="btn-secondary shrink-0"
              disabled={!draft.trim()}
            >
              追加
            </button>
          </form>
          {unusedSuggestions.length > 0 && (
            <div className="mt-3">
              <p className="text-foreground-sub">
                迷ったら、診断の結果からこんなのはどう？タップで追加できるよ。
              </p>
              <ul className="mt-2 flex flex-col gap-2">
                {unusedSuggestions.slice(0, 3).map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      className="min-h-12 w-full rounded-button border-2 border-dashed border-primary-lighter bg-primary-soft px-4 py-2 text-left [word-break:auto-phrase]"
                      onClick={() => addGoal(s)}
                    >
                      ＋ {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      ) : (
        <p className="mt-4 text-foreground-sub">
          小さな目標は{MAX_SMALL_GOALS}
          つまでだよ。1つ達成したら、消して新しいのを立てようね。
        </p>
      )}
    </section>
  );
}

// ===== ゲート（進む段階の地図） =====

function GateMap({
  pool,
  gates: shownGates,
  subjects,
  clearedGates,
  newlyCleared,
  onToggleManual,
}: {
  pool: readonly DiagnosisQuestion[];
  gates: readonly LearningGate[];
  subjects: readonly Subject[];
  clearedGates: string[];
  newlyCleared: string[];
  onToggleManual: (gateId: string) => void;
}) {
  // 自分で「クリアした！」を押した段階
  const [manualCleared, setManualCleared] = useState<string | null>(null);
  const celebrateIds = [
    ...newlyCleared,
    ...(manualCleared && !newlyCleared.includes(manualCleared)
      ? [manualCleared]
      : []),
  ].filter((id) => clearedGates.includes(id));
  const newlyClearedGates = shownGates.filter((g) =>
    celebrateIds.includes(g.id),
  );

  return (
    <section className="card" aria-labelledby="gate-map-title">
      <h2 id="gate-map-title">合格までの地図</h2>
      <p className="mt-2 text-foreground-sub">
        段階（ゲート）を1つずつクリアして、合格ラインを目指そう！精密診断で単元を全部「得意」にするとクリアになるよ。
      </p>

      {newlyClearedGates.map((gate) => {
        const nextGate = shownGates.find(
          (g) =>
            g.subject === gate.subject &&
            !clearedGates.includes(g.id) &&
            g.id !== gate.id,
        );
        return (
          <Celebration key={gate.id}>
            やったね！{SUBJECT_LABELS[gate.subject]}の「{gate.title}
            」をクリア！ちゃんと力がついてる証拠だよ。
            {nextGate
              ? `次は「${nextGate.title}」、一緒にがんばろう！`
              : 'ゴールまで来たね、本当にすごい！'}
          </Celebration>
        );
      })}

      {subjects.map((subject) => {
        const gates = shownGates.filter((g) => g.subject === subject);
        const clearedCount = gates.filter((g) =>
          clearedGates.includes(g.id),
        ).length;
        const currentGate = gates.find((g) => !clearedGates.includes(g.id));
        return (
          <div key={subject} className="mt-6">
            <h3 className="font-bold">{SUBJECT_LABELS[subject]}</h3>
            <p className="mt-1">
              {clearedCount} / {gates.length} 段階クリア
            </p>
            <ProgressBar
              current={clearedCount}
              max={gates.length}
              label={`${SUBJECT_LABELS[subject]}の段階の進み具合`}
            />
            <ol className="mt-4">
              {gates.map((gate, i) => (
                <GateStep
                  key={gate.id}
                  gate={gate}
                  step={i + 1}
                  isLastStep={i === gates.length - 1}
                  cleared={clearedGates.includes(gate.id)}
                  current={currentGate?.id === gate.id}
                  checkable={isCheckableGate(gate, pool)}
                  checkableUnits={gate.units.filter((unit) =>
                    pool.some(
                      (q) => q.subject === gate.subject && q.unit === unit,
                    ),
                  )}
                  onToggleManual={() => {
                    if (!clearedGates.includes(gate.id))
                      setManualCleared(gate.id);
                    onToggleManual(gate.id);
                  }}
                />
              ))}
            </ol>
          </div>
        );
      })}
    </section>
  );
}

function GateStep({
  gate,
  step,
  isLastStep,
  cleared,
  current,
  checkable,
  checkableUnits,
  onToggleManual,
}: {
  gate: LearningGate;
  step: number;
  isLastStep: boolean;
  cleared: boolean;
  current: boolean;
  checkable: boolean;
  checkableUnits: readonly string[];
  onToggleManual: () => void;
}) {
  const status = cleared ? 'クリア！' : current ? 'いまここ' : 'まだ先';
  const circle = cleared
    ? 'border-success bg-success text-foreground'
    : current
      ? 'border-primary bg-primary-soft text-foreground'
      : 'border-border bg-surface text-foreground-muted';

  return (
    <li className="flex gap-3">
      {/* 地図の丸と、次の段階へつながる線 */}
      <div className="flex flex-col items-center">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 font-bold ${circle}`}
        >
          {cleared ? '✓' : step}
        </span>
        {!isLastStep && (
          <span
            aria-hidden="true"
            className={`w-1 flex-1 ${cleared ? 'bg-success' : 'bg-border'}`}
          />
        )}
      </div>

      <div className={`flex-1 ${isLastStep ? '' : 'pb-5'}`}>
        <p className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold">{gate.title}</span>
          <span
            className={`font-bold ${cleared ? 'text-foreground' : 'text-foreground-sub'}`}
          >
            {status}
          </span>
        </p>
        <p className="mt-1 text-foreground-sub">{gate.description}</p>
        {current && checkable && (
          <p className="mt-2">
            {checkableUnits.join('・')}
            を、精密診断で全部「得意」にしたらクリアだよ。
          </p>
        )}
        {/* まだ問題がない段階は、自分でチェックする */}
        {!checkable && (current || cleared) && (
          <div className="mt-2">
            {!cleared && (
              <p className="text-foreground-sub">
                この段階の問題はまだ準備中なの。できたと思ったら、自分でチェックしてね。
              </p>
            )}
            <button
              type="button"
              className="btn-secondary mt-2"
              onClick={onToggleManual}
            >
              {cleared ? 'チェックを外す' : 'クリアした！'}
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
