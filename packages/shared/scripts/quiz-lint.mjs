#!/usr/bin/env node
// ドリルの「解かなくても当たる手がかり」と書き方の点検。形式の検証は quiz-validate.mjs が担う。
//
// 使い方: node packages/shared/scripts/quiz-lint.mjs <サイトのディレクトリ>
// 検出したものは、直すか、確かめたうえで <サイト>/quiz-lint-allow.json に理由を書いて残す。
//   { "q130": { "正解だけ長い": "選択肢が 4 段階の名前そのもの" } }
// 残した理由のない検出が 1 件でもあれば終了コード 1。検出されなくなった理由も報告する（消し忘れを防ぐ）。
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const siteDir = resolve(process.argv[2] ?? process.cwd());
const dataDir = resolve(siteDir, "docs/quiz/data");
const allowFile = resolve(siteDir, "quiz-lint-allow.json");
const allow = existsSync(allowFile) ? JSON.parse(readFileSync(allowFile, "utf8")) : {};

// 誤答だけにこの種の語があると、内容を知らなくても消去できる
const EXTREME = /だけ|のみ|(?<![正通])常に|必ず|すべて|全て|かかわらず|一切|決して|不要|しなくてよい|ない限り/;

const quizzes = [];
for (const f of readdirSync(dataDir).filter((n) => /^chapter\d+\.ts$/.test(n)).sort()) {
  const mod = await import(resolve(dataDir, f));
  quizzes.push(...mod[f.replace(".ts", "")]);
}

const compact = (t) => t.replace(/\s+/g, "");

function inspect(q) {
  const found = [];
  const lens = q.choices.map((c) => c.length);
  const right = lens[q.answer];
  const wrong = lens.filter((_, i) => i !== q.answer);
  const avg = wrong.reduce((a, b) => a + b, 0) / wrong.length;
  // 数値や記号だけの短い選択肢は、長さが手がかりにならない
  if (right > Math.max(...wrong) && right >= 10 && right / avg >= 1.5) {
    found.push(["正解だけ長い", `${right} 字（誤答の平均 ${Math.round(avg)} 字）`]);
  }
  if (right < Math.min(...wrong) && avg >= 10 && avg / right >= 1.8) {
    found.push(["正解だけ短い", `${right} 字（誤答の平均 ${Math.round(avg)} 字）`]);
  }
  const strong = q.choices.map((c) => EXTREME.test(c));
  const strongWrong = strong.filter((s, i) => s && i !== q.answer).length;
  if (!strong[q.answer] && strongWrong >= 2) found.push(["誤答だけに強い限定", `誤答 ${strongWrong} つ`]);
  if (strong[q.answer] && strongWrong === 0) found.push(["正解だけに強い限定", q.choices[q.answer].slice(0, 30)]);

  if (!/ですか。$/.test(q.question)) found.push(["設問の文末", q.question.slice(-15)]);
  if (/頻出|よく出る|よく出題/.test(q.question + q.explanation)) found.push(["出題傾向の断定", "根拠を確かめる"]);
  if ([q.question, q.explanation, ...q.choices].some((t) => t.includes("**"))) {
    found.push(["太字の記号", "ドリルでは ** が変換されずそのまま表示される"]);
  }
  if (/ちなみに|なお、/.test(q.explanation)) found.push(["解説の補足", "答えの根拠に要らない文がないか"]);

  // 解説が、ほかの設問の正解の文をそのまま含む（答えを明かしている）
  for (const other of quizzes) {
    if (other.id === q.id) continue;
    const answer = compact(other.choices[other.answer]);
    // 用語の名前だけの正解は、解説に出てきても答えを明かしたことにならないので、文の形のものだけを見る
    if (answer.length >= 12 && /[をはがに]/.test(answer) && compact(q.explanation).includes(answer)) {
      found.push(["ほかの設問の答え", `${other.id} の正解の文を含む`]);
    }
  }
  return found;
}

let open = 0;
let accepted = 0;
const used = new Set();
for (const q of quizzes) {
  for (const [kind, detail] of inspect(q)) {
    if (allow[q.id]?.[kind]) {
      used.add(`${q.id}/${kind}`);
      accepted++;
      continue;
    }
    open++;
    console.log(`  ${q.id}（${q.lesson}）${kind}: ${detail}`);
  }
}

const stale = [];
for (const [id, kinds] of Object.entries(allow)) {
  for (const kind of Object.keys(kinds)) if (!used.has(`${id}/${kind}`)) stale.push(`${id}/${kind}`);
}
if (stale.length > 0) {
  console.log(`\n検出されなくなった理由（${allowFile} から消す）: ${stale.join("、")}`);
}

console.log(`\nドリルの点検: ${quizzes.length} 問、要確認 ${open} 件、理由を残したもの ${accepted} 件`);
process.exit(open > 0 || stale.length > 0 ? 1 : 0);
