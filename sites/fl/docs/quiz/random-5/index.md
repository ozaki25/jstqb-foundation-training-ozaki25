---
title: ドリル — ランダム 5 問
prev: false
next: false
---

# ランダム 5 問

全 6 章・全難易度（やさしい〜むずかしい）からランダムに 5 問出題します。章を選んで解くときは、[ドリル一覧](/quiz/)から章別のドリルを開いてください。

<script setup>
import { allQuizzes } from '../data/index'
</script>

<QuizPage :quizzes="allQuizzes" :random-sample="5" title="ランダム 5 問" />
