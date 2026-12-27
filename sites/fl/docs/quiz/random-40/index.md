---
title: ドリル — 模擬試験（40問）
prev: false
next: false
---

# 模擬試験（40問）

本番の JSTQB Foundation Level と同じ **40 問**を出題します。章ごとの問題数（第 1 章から順に 8 問・6 問・4 問・11 問・9 問・2 問）と、K1・K2・K3 の問題数（8 問・24 問・8 問）は、ISTQB の出題表に合わせています。試験時間は 60 分、合格ラインは 65%（40 問中 26 問）です。時間を計って解くと、本番のペースをつかめます。

::: info 本番との違い
問題はすべてこの教材のオリジナルで、解くたびに別の組み合わせになります。出題表の学習目標はレッスンに、K レベルはドリルの難易度に置き換えて配分しています。実際の試験はコンピューターで受験する CBT 方式です。
:::

<script setup>
import { allQuizzes } from '../data/index'
import { MOCK_EXAM_QUOTA, MOCK_EXAM_PASS_MARK } from '../types'
</script>

<QuizPage :quizzes="allQuizzes" :random-sample="40" :quota-groups="MOCK_EXAM_QUOTA" :pass-mark="MOCK_EXAM_PASS_MARK" title="模擬試験（40問）" />
