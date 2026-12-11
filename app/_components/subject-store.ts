/**
 * 選んだ教科（英語と数学の両方・英語だけ・数学だけ）を、このブラウザの中に保存する。
 *
 * localStorage を使う。サーバーには送らないし、Cookie も使わない。
 * 無料診断・精密診断・理解度マップ・目標・ゲート・学習プランは、
 * ここで選んだ教科だけを出す。
 */
import { useSyncExternalStore } from 'react';
import type { Subject } from '@/data/free-diagnosis-questions';

const STORAGE_KEY = 'akari-sensei:subjects:v1';

export type SubjectChoice = 'both' | 'math' | 'english';

export const SUBJECT_CHOICES: readonly SubjectChoice[] = [
  'both',
  'math',
  'english',
];

const isSubjectChoice = (v: unknown): v is SubjectChoice =>
  v === 'both' || v === 'math' || v === 'english';

/** 選んだ内容から、出す教科（数学→英語の順）を返す */
export function subjectsOf(choice: SubjectChoice): readonly Subject[] {
  if (choice === 'math') return ['math'];
  if (choice === 'english') return ['english'];
  return ['math', 'english'];
}

/** 選んだ教科の問題だけを残す */
export function filterBySubjects<T extends { subject: Subject }>(
  items: readonly T[],
  choice: SubjectChoice,
): T[] {
  const subjects = subjectsOf(choice);
  return items.filter((item) => subjects.includes(item.subject));
}

/** 保存した選択を読む。まだ選んでいない・読めないときは null */
function read(): SubjectChoice | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isSubjectChoice(raw) ? raw : null;
  } catch {
    return null;
  }
}

// 保存できない環境（プライベートモードなど）でも、開いている間は覚えておく
let memory: SubjectChoice | null | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

// 別のタブで変えたときも追いかける
function onStorage(e: StorageEvent) {
  if (e.key !== STORAGE_KEY) return;
  memory = undefined;
  listeners.forEach((l) => l());
}

function getSnapshot(): SubjectChoice | null {
  if (memory === undefined) memory = read();
  return memory;
}

// サーバーでは読めないので、「まだ選んでいない」とみなす
const getServerSnapshot = (): SubjectChoice | null => null;

/** 教科の選択を保存する */
export function saveSubjectChoice(choice: SubjectChoice): void {
  memory = choice;
  try {
    window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // 保存できないときは、何もしない（開いている間だけ覚えておく）
  }
  listeners.forEach((l) => l());
}

/** 選んだ教科を使う。null はまだ選んでいない（または読み込み前） */
export function useSubjectChoice(): SubjectChoice | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
