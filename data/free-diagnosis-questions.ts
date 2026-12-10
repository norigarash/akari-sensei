/**
 * 無料診断（10問）の問題データ
 *
 * 数学5問・英語5問。中1〜中2の核心単元から出題する。
 * 間違いの選択肢には、それぞれ「よくある間違え方（誤概念）」を対応させている。
 * 生徒がどの選択肢を選んだかで、どこでつまずいているかを診断できる。
 */

/** 教科 */
export type Subject = 'math' | 'english';

/** 数学の単元 */
export type MathUnit =
  | '正負の数'
  | '文字式'
  | '一次方程式'
  | '連立方程式'
  | '一次関数'
  | '比例・反比例';

/** 英語の単元 */
export type EnglishUnit =
  'be動詞' | '一般動詞' | '三単現' | '過去形' | '進行形';

/** 学年 */
export type Grade = 1 | 2;

/** 選択肢の記号 */
export type ChoiceId = 'a' | 'b' | 'c' | 'd';

/** よくある間違え方（誤概念） */
export interface Misconception {
  /**
   * 誤概念の種類を表すコード（例：'sign-subtract-negative'）。
   * 別の問題でも同じ間違え方なら同じコードを使う。診断の集計に使う。
   */
  code: string;
  /** この選択肢を選んだときに、どこでつまずいたかの説明（生徒向け） */
  explanation: string;
}

/** 選択肢 */
export interface Choice {
  id: ChoiceId;
  /** 画面に表示する選択肢の文 */
  text: string;
  /** 間違いの選択肢だけに付ける。正解の選択肢には付けない */
  misconception?: Misconception;
}

interface QuestionBase {
  /** 問題のID（例：'math-01'） */
  id: string;
  /** 主に習う学年 */
  grade: Grade;
  /** 問題文 */
  question: string;
  /** 選択肢（必ず4つ） */
  choices: readonly [Choice, Choice, Choice, Choice];
  /** 正解の選択肢の記号 */
  answer: ChoiceId;
  /** 解説：なぜその答えになるか（生徒向け） */
  explanation: string;
}

/** 診断の問題1問分 */
export type DiagnosisQuestion =
  | (QuestionBase & { subject: 'math'; unit: MathUnit })
  | (QuestionBase & { subject: 'english'; unit: EnglishUnit });

export const freeDiagnosisQuestions: readonly DiagnosisQuestion[] = [
  // ===== 数学 =====
  {
    id: 'math-01',
    subject: 'math',
    unit: '正負の数',
    grade: 1,
    question: '次の計算をしましょう。\n(−3) − (−8) + (−2)',
    choices: [
      {
        id: 'a',
        text: '7',
        misconception: {
          code: 'sign-add-negative',
          explanation:
            '「+ (−2)」を「+ 2」として計算したようです。負の数をたすのは、その数だけひくのと同じなので「− 2」になります。',
        },
      },
      {
        id: 'b',
        text: '−13',
        misconception: {
          code: 'sign-subtract-negative',
          explanation:
            '「− (−8)」を「− 8」のまま計算したようです。負の数をひくのは、反対に「+ 8」をたすのと同じです。',
        },
      },
      { id: 'c', text: '3' },
      {
        id: 'd',
        text: '13',
        misconception: {
          code: 'sign-ignore',
          explanation:
            '符号（+ と −）を見ないで、3 + 8 + 2 と数字だけをたしたようです。まず符号に気をつけて、式を直してから計算しましょう。',
        },
      },
    ],
    answer: 'c',
    explanation:
      'ひき算は「反対の符号の数をたす」と考えます。だから「− (−8)」は「+ 8」になります。また「+ (−2)」は「− 2」です。式は −3 + 8 − 2 になり、−3 + 8 = 5、5 − 2 = 3。答えは 3 です。',
  },
  {
    id: 'math-02',
    subject: 'math',
    unit: '文字式',
    grade: 1,
    question: '次の計算をしましょう。\n−2(3x − 4)',
    choices: [
      {
        id: 'a',
        text: '−6x − 8',
        misconception: {
          code: 'distribute-sign',
          explanation:
            '−2 × (−4) の符号をまちがえたようです。マイナス × マイナスはプラスなので、+8 になります。',
        },
      },
      { id: 'b', text: '−6x + 8' },
      {
        id: 'c',
        text: '−6x − 4',
        misconception: {
          code: 'distribute-partial',
          explanation:
            'かっこの中の最初の 3x にだけ −2 をかけて、後ろの −4 にかけ忘れたようです。かっこの外の数は、中のすべての項にかけます。',
        },
      },
      {
        id: 'd',
        text: '6x − 8',
        misconception: {
          code: 'distribute-drop-negative',
          explanation:
            '−2 のマイナスを忘れて、2(3x − 4) として計算したようです。かける数の符号も、いっしょにかけましょう。',
        },
      },
    ],
    answer: 'b',
    explanation:
      'かっこの外の −2 を、中の 3x と −4 の両方にかけます（分配法則）。−2 × 3x = −6x、−2 × (−4) = +8。答えは −6x + 8 です。',
  },
  {
    id: 'math-03',
    subject: 'math',
    unit: '一次方程式',
    grade: 1,
    question: '次の方程式を解きましょう。\n3x − 5 = x + 7',
    choices: [
      {
        id: 'a',
        text: 'x = 1',
        misconception: {
          code: 'transpose-sign',
          explanation:
            '−5 を右に移すときに、符号を変えずに 7 − 5 としたようです。移項すると符号が変わるので、7 + 5 になります。',
        },
      },
      {
        id: 'b',
        text: 'x = 1/2',
        misconception: {
          code: 'transpose-sign',
          explanation:
            'x も −5 も、符号を変えずに移したようです（3x + x = 7 − 5）。移項すると、+ は −、− は + に変わります。',
        },
      },
      {
        id: 'c',
        text: 'x = 10',
        misconception: {
          code: 'solve-subtract-coefficient',
          explanation:
            '2x = 12 のあと、12 − 2 = 10 としたようです。2x は「2 × x」なので、両辺を 2 でわって x = 6 になります。',
        },
      },
      { id: 'd', text: 'x = 6' },
    ],
    answer: 'd',
    explanation:
      'x の項を左に、数を右に集めます（移項）。移項すると符号が変わるので、3x − x = 7 + 5 → 2x = 12 → x = 6。確かめると、左は 3 × 6 − 5 = 13、右は 6 + 7 = 13 で同じになります。',
  },
  {
    id: 'math-04',
    subject: 'math',
    unit: '連立方程式',
    grade: 2,
    question: '次の連立方程式を解きましょう。\nx + y = 5\n2x − y = 4',
    choices: [
      {
        id: 'a',
        text: 'x = 9, y = −4',
        misconception: {
          code: 'solve-forget-divide',
          explanation:
            '3x = 9 のあと、x = 9 としたようです。3x は「3 × x」なので、3 でわって x = 3 になります。',
        },
      },
      {
        id: 'b',
        text: 'x = 2, y = 3',
        misconception: {
          code: 'swap-xy',
          explanation:
            'x と y を逆にしたようです。答えが出たら、2つの式の両方に入れて確かめましょう。2 × 2 − 3 = 1 なので、2つ目の式に合いません。',
        },
      },
      { id: 'c', text: 'x = 3, y = 2' },
      {
        id: 'd',
        text: 'x = 3, y = −2',
        misconception: {
          code: 'substitute-sign',
          explanation:
            '2つ目の式に x = 3 を入れて −y = −2 となったあと、y = −2 としたようです。両辺に −1 をかけると y = 2 です。',
        },
      },
    ],
    answer: 'c',
    explanation:
      '2つの式をたすと、+y と −y が消えて 3x = 9、x = 3 になります（加減法）。x = 3 を1つ目の式に入れると 3 + y = 5、y = 2。2つ目の式でも 2 × 3 − 2 = 4 となり、合っています。',
  },
  {
    id: 'math-05',
    subject: 'math',
    unit: '一次関数',
    grade: 2,
    question:
      '一次関数 y = −2x + 3 で、x の値が 1 から 4 まで増えるとき、y の増加量を求めましょう。',
    choices: [
      { id: 'a', text: '−6' },
      {
        id: 'b',
        text: '−2',
        misconception: {
          code: 'rate-vs-increase',
          explanation:
            '変化の割合（−2）を、そのまま y の増加量と考えたようです。変化の割合は「x が 1 増えたときの y の増え方」です。今回は x が 3 増えています。',
        },
      },
      {
        id: 'c',
        text: '6',
        misconception: {
          code: 'increase-sign',
          explanation:
            '符号をまちがえたようです。y は 1 から −5 に減っているので、増加量はマイナスになります。',
        },
      },
      {
        id: 'd',
        text: '−5',
        misconception: {
          code: 'value-vs-increase',
          explanation:
            'x = 4 のときの y の値（−5）を答えたようです。増加量は「あとの値 − はじめの値」なので、−5 − 1 = −6 です。',
        },
      },
    ],
    answer: 'a',
    explanation:
      'x の増加量は 4 − 1 = 3 です。一次関数では「y の増加量 = 変化の割合 × x の増加量」なので、−2 × 3 = −6。確かめると、x = 1 のとき y = 1、x = 4 のとき y = −5 で、−5 − 1 = −6 です。',
  },

  // ===== 英語 =====
  {
    id: 'english-01',
    subject: 'english',
    unit: 'be動詞',
    grade: 1,
    question:
      '（　）に入る正しいものを選びましょう。\n「私の兄と私は同じクラスです。」\nMy brother and I (　) in the same class.',
    choices: [
      {
        id: 'a',
        text: 'am',
        misconception: {
          code: 'be-nearest-subject',
          explanation:
            'すぐ前の I につられて am を選んだようです。主語は「My brother and I」の全体です。',
        },
      },
      {
        id: 'b',
        text: 'is',
        misconception: {
          code: 'be-singular-plural',
          explanation:
            'My brother（1人）だけを主語と考えたようです。「兄と私」で2人なので、複数になります。',
        },
      },
      {
        id: 'c',
        text: 'be',
        misconception: {
          code: 'be-base-form',
          explanation:
            'be のままでは使えません。be動詞は、主語に合わせて am / is / are に形を変えます。',
        },
      },
      { id: 'd', text: 'are' },
    ],
    answer: 'd',
    explanation:
      '主語は「My brother and I（兄と私）」で、2人なので複数です。主語が複数のとき、be動詞は are を使います。',
  },
  {
    id: 'english-02',
    subject: 'english',
    unit: '一般動詞',
    grade: 1,
    question:
      '（　）に入る正しいものを選びましょう。\n「私は納豆が好きではありません。」\nI (　) like natto.',
    choices: [
      { id: 'a', text: "don't" },
      {
        id: 'b',
        text: 'am not',
        misconception: {
          code: 'be-with-general-verb',
          explanation:
            'be動詞（am）と一般動詞（like）をいっしょに使ったようです。like のような一般動詞の否定文では、be動詞は使いません。',
        },
      },
      {
        id: 'c',
        text: "doesn't",
        misconception: {
          code: 'does-with-wrong-subject',
          explanation:
            "doesn't は、主語が he / she / Ken など（三人称単数）のときに使います。主語が I のときは don't です。",
        },
      },
      {
        id: 'd',
        text: 'not',
        misconception: {
          code: 'negative-without-do',
          explanation:
            "一般動詞の否定文は、not だけではつくれません。動詞の前に do not（don't）を置きます。",
        },
      },
    ],
    answer: 'a',
    explanation:
      "like は「好きだ」という一般動詞です。一般動詞の否定文は、動詞の前に do not（短くすると don't）を置きます。主語が I なので don't を使います。",
  },
  {
    id: 'english-03',
    subject: 'english',
    unit: '三単現',
    grade: 1,
    question:
      '（　）に入る正しいものを選びましょう。\n「私の姉は夕食後にテレビを見ます。」\nMy sister (　) TV after dinner.',
    choices: [
      {
        id: 'a',
        text: 'watch',
        misconception: {
          code: 'third-person-s-missing',
          explanation:
            '三単現の s を忘れたようです。主語の My sister は三人称単数なので、動詞に s か es をつけます。',
        },
      },
      { id: 'b', text: 'watches' },
      {
        id: 'c',
        text: 'watchs',
        misconception: {
          code: 'third-person-es-spelling',
          explanation:
            's をつけることはできています。ただ、ch / sh / s / x / o で終わる動詞は、s ではなく es をつけます。',
        },
      },
      {
        id: 'd',
        text: 'is watch',
        misconception: {
          code: 'be-with-general-verb',
          explanation:
            'be動詞（is）と一般動詞（watch）をならべたようです。「見ます」は一般動詞だけで表します。',
        },
      },
    ],
    answer: 'b',
    explanation:
      '主語の My sister（姉）は、I と you 以外の1人なので「三人称単数」です。現在の文で主語が三人称単数のとき、動詞に s か es をつけます。watch は ch で終わるので es をつけて watches です。',
  },
  {
    id: 'english-04',
    subject: 'english',
    unit: '過去形',
    grade: 1,
    question:
      '（　）に入る正しいものを選びましょう。\n「私は昨日、図書館に行きました。」\nI (　) to the library yesterday.',
    choices: [
      {
        id: 'a',
        text: 'goed',
        misconception: {
          code: 'irregular-past-regularized',
          explanation:
            '過去形にしようとしたのはよいですね。ただ、ed をつけるのは規則動詞だけです。go は不規則動詞で、過去形は went です。',
        },
      },
      {
        id: 'b',
        text: 'go',
        misconception: {
          code: 'past-tense-missing',
          explanation:
            'yesterday（昨日）があるので、過去のことを言う文です。動詞を過去形にしましょう。',
        },
      },
      { id: 'c', text: 'went' },
      {
        id: 'd',
        text: 'was go',
        misconception: {
          code: 'be-with-general-verb',
          explanation:
            'be動詞（was）と一般動詞（go）をならべたようです。過去の文でも、一般動詞は過去形1語で表します。',
        },
      },
    ],
    answer: 'c',
    explanation:
      'yesterday（昨日）があるので、過去の文です。go（行く）は不規則動詞なので、ed をつけずに形が変わり、過去形は went になります。',
  },
  {
    id: 'english-05',
    subject: 'english',
    unit: '進行形',
    grade: 1,
    question:
      '（　）に入る正しいものを選びましょう。\n「見て！子どもたちが今、公園で走っています。」\nLook! The children (　) in the park now.',
    choices: [
      {
        id: 'a',
        text: 'are run',
        misconception: {
          code: 'progressive-ing-missing',
          explanation:
            'be動詞（are）は合っています。ただ、進行形では動詞を ing の形にします。',
        },
      },
      {
        id: 'b',
        text: 'are runing',
        misconception: {
          code: 'ing-doubling-spelling',
          explanation:
            '進行形の形はできています。ただ、run は最後の n を重ねて running と書きます（swim → swimming、sit → sitting も同じ）。',
        },
      },
      {
        id: 'c',
        text: 'is running',
        misconception: {
          code: 'be-singular-plural',
          explanation:
            'children は child（子ども）の複数形で、「子どもたち」です。主語が複数なので、be動詞は are を使います。',
        },
      },
      { id: 'd', text: 'are running' },
    ],
    answer: 'd',
    explanation:
      '「今〜しています」は現在進行形で、「be動詞 + 動詞の ing 形」で表します。children（子どもたち）は複数なので be動詞は are です。run は n を重ねて running になります。',
  },
];
