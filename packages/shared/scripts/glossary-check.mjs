#!/usr/bin/env node
// 用語集とレッスンの突き合わせ。
//   1) 用語集の各行のリンク先レッスンが実在する
//   2) その用語（または併記した別名）が、リンク先のどれかの本文に出てくる
//   3) 同じ用語が 2 行に分かれていない
//   4) 説明の末尾にレッスンへのリンクがある
// 使い方: node packages/shared/scripts/glossary-check.mjs <サイトのディレクトリ>
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const siteDir = resolve(process.argv[2] ?? process.cwd());
const text = readFileSync(resolve(siteDir, "docs/glossary/index.md"), "utf8");
const compact = (t) => t.replace(/[\s*`]/g, "").toLowerCase();

const bodies = new Map();
const lessonBody = (id) => {
  if (!bodies.has(id)) {
    const file = resolve(siteDir, "docs/lessons", id, "index.md");
    bodies.set(id, existsSync(file) ? compact(readFileSync(file, "utf8")) : null);
  }
  return bodies.get(id);
};

const problems = [];
const seen = new Map();
let count = 0;
text.split("\n").forEach((line, i) => {
  if (!line.startsWith("|") || /^\|[\s-:|]+\|$/.test(line)) return;
  const cells = line.split("|").slice(1, -1).map((c) => c.trim());
  if (cells.length !== 2 || cells[0] === "用語") return;
  count++;
  const [term, desc] = cells;
  const at = `${i + 1} 行目「${term}」`;
  // 「用語（english、略語）」を、用語と併記した名前に分ける
  const base = term.replace(/（.*$/, "").trim();
  const inside = /（(.*)）/.exec(term)?.[1] ?? "";
  const names = [base, ...inside.split(/[、,]/).filter((n) => /[ぁ-んァ-ヶ一-龠A-Z]/.test(n))]
    .map((n) => compact(n.replace(/^(別名|別表記|略称)[:：]?/, "")))
    .filter((n) => n.length >= 2);

  if (seen.has(base)) problems.push(`${at}: ${seen.get(base)} 行目と同じ用語`);
  else seen.set(base, i + 1);

  const ids = [...desc.matchAll(/\[(lesson\d+)\]\(\/lessons\/(lesson\d+)\/\)/g)].map((m) => {
    if (m[1] !== m[2]) problems.push(`${at}: リンクの文字（${m[1]}）と行き先（${m[2]}）が違う`);
    return m[2];
  });
  if (ids.length === 0) problems.push(`${at}: レッスンへのリンクがない`);
  for (const id of ids) if (lessonBody(id) === null) problems.push(`${at}: ${id} がない`);
  if (ids.length > 0 && !ids.some((id) => names.some((n) => lessonBody(id)?.includes(n)))) {
    problems.push(`${at}: ${[...new Set(ids)].join("・")} の本文に出てこない`);
  }
});

for (const p of problems) console.log(`  ${p}`);
console.log(`\n用語集の点検: ${count} 語、問題 ${problems.length} 件`);
process.exit(problems.length > 0 ? 1 : 0);
