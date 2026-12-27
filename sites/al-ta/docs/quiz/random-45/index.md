---
title: ドリル — 模擬試験（45問）
prev: false
next: false
---

# 模擬試験（45問）

本番の V4.0 試験と同じ **45 問**を出題します。章ごとの問題数（第 1 章から順に 8 問・3 問・22 問・4 問・8 問）と学習目標ごとの問題数は、ISTQB の出題表に合わせています。試験時間は 120 分、合格ラインは 78 点満点中 51 点です。時間を計って解くと、本番のペースをつかめます。

::: info 本番との違い
問題はすべてこの教材のオリジナルで、解くたびに別の組み合わせになります。得点は、K2 の学習目標のレッスンを 1 点、K3 を 2 点、K4 を 3 点として計算します。満点と合格ラインは ISTQB の基準です。JSTQB の発表で確認できるのは、問題数（45 問）と試験時間（120 分）です。
:::

<script setup>
import { allQuizzes } from '../data/index'
import { MOCK_EXAM_QUOTA, MOCK_EXAM_PASS_MARK } from '../types'
</script>

<QuizPage :quizzes="allQuizzes" :random-sample="45" :quota-groups="MOCK_EXAM_QUOTA" :pass-mark="MOCK_EXAM_PASS_MARK" title="模擬試験（45問）" />
