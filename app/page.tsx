import Image from 'next/image';
import Link from 'next/link';
import JaText from './_components/ja-text';

export default function Home() {
  return (
    <main>
      <header className="top-header">
        <span className="logo-mark" aria-hidden="true">
          🏮
        </span>
        <span className="brand">
          <JaText text="あかり先生" />
          <small>
            <JaText text="AI家庭教師" /> ・ 中学生の高校受験
          </small>
        </span>
      </header>

      <section className="hero">
        <Image
          className="hero-img"
          src="/akari-sensei.webp"
          alt="あかり先生のイラスト。オレンジ色の髪のやさしいお姉さんが、ちょうちんを持っている。"
          width={560}
          height={700}
          priority
        />
        <h1 className="hero-title">
          はじめまして、
          <br />
          <span style={{ whiteSpace: 'nowrap' }}>あかり先生だよ。</span>
        </h1>
        <p className="hero-sub">
          中学生の高校受験、英語と数学を
          <strong>
            <span style={{ whiteSpace: 'nowrap' }}>一緒にがんばろう！</span>
          </strong>
        </p>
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
            診断はテストじゃないから、気楽にね。間違えても大丈夫。どこでつまずくかが分かると、次に何をすればいいかがはっきりするよ。
          </div>
        </div>
      </section>

      <section className="card">
        <h2>まずは無料診断から</h2>
        <ul className="check-list">
          <li>無料で10問、診断できるよ</li>
          <li>数学5問・英語5問で、だいたい10分</li>
          <li>終わったら、あなたの弱点を教えてあげるね</li>
        </ul>
        <Link href="/diagnosis" className="btn-primary">
          無料診断をはじめる
        </Link>
        <p className="note">
          もっとくわしく診断できる精密診断は、いま準備中なの。もう少し待っててね。
        </p>
      </section>

      <section className="card">
        <h2>診断の流れ</h2>
        <ul className="check-list">
          <li>1問ずつ出るよ。タップで答えてね</li>
          <li>
            答えるたびに、正解・不正解と「なぜ間違えやすいか」の解説が出るよ
          </li>
          <li>範囲は中1・中2の大切な単元だけ</li>
        </ul>
      </section>
    </main>
  );
}
