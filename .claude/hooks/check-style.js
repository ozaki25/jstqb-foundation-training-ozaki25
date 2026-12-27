// レッスンの「型」の欠陥を機械検出する lint。
// CLAUDE.md 等の執筆方針のうち、機械で拾える再発しやすいものを対象にする:
//   1) 学ぶことの項目が複文（「。」で 2 文に割れている）。試験のポイントは 3 文以上
//   2) 見出し（# 行）に詩的・文学的な語（正体・裏側・世界 など）
//   3) 本文に全角記号 ＝ ＋（「A は B」「A に B を足す」と言葉で書く）
//   4) 足場フレーズ（「今日は〜見ていきます」「結論から言うと」など）
//   5) 短い見出し（## 以降）に読点「、」や全角丸括弧「（）」（中身を表す名詞句にする）
//   6) 文末: 学ぶことの項目は「。」と K レベルの括弧を付けない。試験のポイントは「。」で止める
//   7) 箇条書きの先頭の接続詞（「- ただし」など）。項目どうしは対等なので、前の項目に続ける文は段落に出す
//   8) 根拠のない出題傾向の断定（「頻出」「よく出る」）
//   9) 直訳調（「を確実にする」「恩恵を受ける」など）、予告だけの文、位置に頼る参照（「前のレッスン」「2 つ目の方法」）
//  10) Mermaid の stateDiagram のラベル内の改行（\n が改行にならず、文字のまま表示される）
//  11) 読み上げ用の説明（accDescr）がない Mermaid の図
// 使い方: node .claude/hooks/check-style.js sites/<site>/docs/lessons/lesson07/index.md [...]
//         省略時はカレントの docs/lessons と sites/*/docs/lessons 配下の全 index.md を対象にする。
// 検出は「候補」。引用の格言・概念語など正当なものは人が判断して除外する。
const fs = require("fs");
const path = require("path");

// 「鍵」「秘密」は技術用語（秘密鍵・公開鍵など）で正当に使うため、比喩の常套句「〜の鍵/〜の秘密」だけを検出する。
const POETIC = ["正体", "裏側", "命を吹き込む", "の鍵", "の秘密", "魔法", "旅", "世界", "扉", "真実"];
const TRANSLATIONESE = /を確実に(する|しなければ)|を確かにする|と結論づけ|恩恵を受け|すべきとされ/;
const PREVIEW_ONLY = /セットで押さえます|1 ?つずつ見ます|見ていきま|について説明します|を紹介します/;
const POSITIONAL = /[0-9一二三四五] ?つ目の(方法|実践|アプローチ|レッスン)|(前|次)の?(回の)?レッスン|[前次]章/;
const SCAFFOLD = ["結論から言うと", "まず全体像", "を見ていきます", "という地図", "大きく2つ", "大きく3つ"];

// 引数がディレクトリなら配下の lessonNN/index.md を対象にする。
// 省略時はカレントの docs/lessons と、モノレポ各サイトの sites/*/docs/lessons を対象にする。
function collectTargets(args) {
  let dirs = [];
  const out = [];
  for (const a of args) {
    if (fs.existsSync(a) && fs.statSync(a).isDirectory()) dirs.push(a);
    else out.push(a);
  }
  if (!args.length) {
    dirs = ["docs/lessons"];
    if (fs.existsSync("sites")) {
      for (const site of fs.readdirSync("sites")) dirs.push(path.join("sites", site, "docs/lessons"));
    }
  }
  for (const d of dirs) {
    if (!fs.existsSync(d)) continue;
    for (const name of fs.readdirSync(d)) {
      const f = path.join(d, name, "index.md");
      if (fs.existsSync(f)) out.push(f);
    }
  }
  return out.sort();
}

function scan(file) {
  const lines = fs.readFileSync(file, "utf8").split("\n");
  let inCode = false;
  let inStateDiagram = false;
  let mermaidStart = 0; // Mermaid ブロックの開始行（1 始まり）。ブロックの外では 0
  let hasAccDescr = false;
  let section = "";
  const hits = [];
  lines.forEach((line, i) => {
    const t = line.trim();
    if (t.startsWith("```")) {
      if (mermaidStart && !hasAccDescr) hits.push(`  [図の説明なし] ${mermaidStart}: accDescr のない mermaid ブロック`);
      inCode = !inCode;
      inStateDiagram = false;
      mermaidStart = inCode && /^```\s*mermaid/.test(t) ? i + 1 : 0;
      hasAccDescr = false;
      return;
    }
    if (inCode) {
      if (/^accDescr\s*:\s*\S/.test(t)) hasAccDescr = true;
      if (t.startsWith("stateDiagram")) inStateDiagram = true;
      else if (inStateDiagram && line.includes("\\n")) hits.push(`  [状態遷移図の改行] ${i + 1}: ${t.slice(0, 60)}`);
      return;
    }
    if (t.startsWith("## ")) section = t.replace(/^##\s*/, "");
    const noCode = line.replace(/`[^`]*`/g, "");

    if ((section.includes("試験のポイント") || section.includes("学ぶこと")) && t.startsWith("- ")) {
      const body = t.replace(/^- /, "");
      const dots = (body.match(/。/g) || []).length;
      const endsClean = body.endsWith("。") || body.endsWith("）") || body.endsWith(")");
      // 学ぶことは 1 項目 1 文。試験のポイントは 2 文まで（K レベルと問われ方を 1 文に詰めると読点でつないだ長文になるため）。
      const maxDots = section.includes("試験のポイント") ? 2 : 1;
      if (dots > maxDots || (dots >= 1 && !endsClean)) {
        hits.push(`  [複文] ${i + 1}: ${body.slice(0, 60)}`);
      }
      if (section.includes("学ぶこと") && (body.endsWith("。") || /（K[1-4]）/.test(body))) {
        hits.push(`  [学ぶことの文末] ${i + 1}: ${body.slice(0, 60)}`);
      }
      if (section.includes("試験のポイント") && !body.endsWith("。")) {
        hits.push(`  [試験のポイントの文末] ${i + 1}: ${body.slice(0, 60)}`);
      }
    }
    if (t.startsWith("#")) {
      for (const w of POETIC) if (t.includes(w)) hits.push(`  [詩的見出し:${w}] ${i + 1}: ${t.slice(0, 60)}`);
      // AI が付けがちな抽象・比喩の見出し（「〜を読む目」「〜という発想」「AI 時代」「思想」など）
      const AIFEEL = [/(読む|見る|決める|養う|磨く|見抜く)目/, /という発想/, /AI\s*時代/, /思想/, /本質/, /の世界/, /旅[へに]/];
      for (const re of AIFEEL) if (re.test(t)) hits.push(`  [AI感の見出し] ${i + 1}: ${t.slice(0, 60)}`);
      // 短い見出し（## 以降）に読点・全角丸括弧は不要。中身を表す名詞句にする（h1 タイトルの — 区切りは対象外）。
      if (/^#{2,}\s/.test(t) && /[、（）]/.test(t)) hits.push(`  [見出しに読点/括弧] ${i + 1}: ${t.slice(0, 60)}`);
    }
    if (/^- (ただし|それでも|なお|また|そのため|つまり)/.test(t)) hits.push(`  [箇条書きの接続詞] ${i + 1}: ${t.slice(0, 60)}`);
    if (/頻出|よく出る|よく出題/.test(noCode)) hits.push(`  [出題傾向の断定] ${i + 1}: ${t.slice(0, 60)}`);
    if (TRANSLATIONESE.test(noCode)) hits.push(`  [直訳調] ${i + 1}: ${t.slice(0, 60)}`);
    if (PREVIEW_ONLY.test(noCode)) hits.push(`  [予告だけの文] ${i + 1}: ${t.slice(0, 60)}`);
    if (POSITIONAL.test(noCode)) hits.push(`  [位置に頼る参照] ${i + 1}: ${t.slice(0, 60)}`);
    if (/[＝＋]/.test(noCode)) hits.push(`  [全角記号] ${i + 1}: ${t.slice(0, 60)}`);
    for (const s of SCAFFOLD) if (t.includes(s)) hits.push(`  [足場:${s}] ${i + 1}: ${t.slice(0, 60)}`);
    // 未観測の AI 出力を前提にした書き方の疑い（「AIに頼むと〜が出る/抜ける」「AIが書く/出す/偏る」）。
    // 指示（「AIに〜と指示できる」）は対象外。候補なので人が判断する。
    if (/AI\s*に[^。]{0,20}頼むと(?!き)[^。]{0,30}(出|書|生成|試|抜|作|なる)/.test(noCode) || /AI\s*(の|が|は)[^。]{0,40}(書いて|書く|生成|出てき|出します|抜け|抜か|偏|外す|網羅)/.test(noCode)) {
      hits.push(`  [AI出力前提の疑い] ${i + 1}: ${t.slice(0, 60)}`);
    }
  });
  return hits;
}

const targets = collectTargets(process.argv.slice(2));
let total = 0;
for (const f of targets) {
  const hits = scan(f);
  if (hits.length) {
    total += hits.length;
    console.log(f);
    console.log(hits.join("\n"));
  }
}
if (total) {
  console.log(`\n候補 ${total} 件（引用の格言・概念語・事実は人が判断して除外する）`);
  process.exit(1);
}
process.exit(0);
