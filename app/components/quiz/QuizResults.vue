<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate } from '~/i18n/quiz/messages'
import { downloadJson } from '~/utils/download/json'
import { buildResultsExport, scoreRun, type QuizRun } from '~~/shared/quiz/run'
import type { Quiz, QuizLevel } from '~~/shared/quiz/schema'

/** The score of a finished run: in total, per level and per topic, the list of questions and the JSON export. */
const props = defineProps<{
  quiz: Quiz
  run: QuizRun
}>()

const emit = defineEmits<{
  review: [index: number]
  newQuiz: []
}>()

const { locale, quizCopy } = useQuizCopy()
const { localePath } = useLocale()
const heading = useTemplateRef<HTMLElement>('heading')
const score = computed(() => scoreRun({ quiz: props.quiz, run: props.run }))
const percent = computed(() => Math.round((score.value.correct / Math.max(score.value.total, 1)) * 100))
const levelNames = computed(() => props.run.settings.levels.map(level => quizCopy.value.levelNames[level]).join(', '))

/** Level and topic lines with their names and a bar width; topics are already sorted weakest first. */
const levelLines = computed(() => score.value.byLevel.map(line => ({ ...line, name: quizCopy.value.levelNames[line.id as QuizLevel], width: `${(line.correct / line.total) * 100}%` })))
const topicLines = computed(() => score.value.byTopic.slice(0, 8).map(line => ({
  ...line,
  name: props.quiz.topics.find(topic => topic.id === line.id)?.title[locale.value] ?? line.id,
  width: `${(line.correct / line.total) * 100}%`
})))

const rows = computed(() => score.value.answers.map((answer, index) => {
  const mark = answer.chosenId === null ? 'none' : answer.isRight ? 'right' : 'wrong'
  const markLabel = { right: quizCopy.value.markRight, wrong: quizCopy.value.markWrong, none: quizCopy.value.markNoAnswer }[mark]
  return { index, mark, markLabel, text: answer.question.question[locale.value], level: quizCopy.value.levelNames[answer.question.level] }
}))

function exportResults() {
  const day = (props.run.finishedAt ?? props.run.startedAt).slice(0, 10)
  downloadJson({ fileName: `quiz-${props.quiz.slug}-${day}.json`, data: buildResultsExport({ quiz: props.quiz, run: props.run, locale: locale.value }) })
}

onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <div class="quiz-screen">
    <div class="quiz-result-head">
      <h1
        ref="heading"
        tabindex="-1"
      >
        {{ quizCopy.result }}<span class="accent-period">.</span>
      </h1>
      <p class="quiz-score">
        <strong class="quiz-score-number">{{ fillTemplate(quizCopy.scoreOf, { correct: score.correct, total: score.total }) }}</strong>
        <span class="quiz-meta">{{ fillTemplate(quizCopy.percentRight, { percent }) }} · {{ levelNames }}</span>
      </p>
    </div>

    <div class="quiz-stats">
      <section aria-labelledby="quiz-by-level">
        <h3 id="quiz-by-level">
          {{ quizCopy.byLevel }}
        </h3>
        <ul class="quiz-stat-list">
          <li
            v-for="line in levelLines"
            :key="line.id"
            class="quiz-stat"
          >
            <span>{{ line.name }}</span>
            <span
              class="quiz-stat-bar"
              aria-hidden="true"
            ><span :style="{ width: line.width }" /></span>
            <span class="quiz-stat-number">{{ line.correct }} / {{ line.total }}</span>
          </li>
        </ul>
      </section>
      <section aria-labelledby="quiz-by-topic">
        <h3 id="quiz-by-topic">
          {{ quizCopy.byTopic }}
        </h3>
        <ul class="quiz-stat-list">
          <li
            v-for="line in topicLines"
            :key="line.id"
            class="quiz-stat"
          >
            <span>{{ line.name }}</span>
            <span
              class="quiz-stat-bar"
              aria-hidden="true"
            ><span :style="{ width: line.width }" /></span>
            <span class="quiz-stat-number">{{ line.correct }} / {{ line.total }}</span>
          </li>
        </ul>
      </section>
    </div>

    <section
      class="quiz-question-list"
      aria-labelledby="quiz-questions-title"
    >
      <div class="quiz-list-head">
        <h2 id="quiz-questions-title">
          {{ quizCopy.questionList }}
        </h2>
        <p class="quiz-meta">
          {{ quizCopy.openQuestionHint }}
        </p>
      </div>
      <ol class="quiz-rows">
        <li
          v-for="row in rows"
          :key="row.index"
        >
          <button
            type="button"
            class="quiz-row"
            :title="fillTemplate(quizCopy.openQuestionTitle, { number: row.index + 1 })"
            @click="emit('review', row.index)"
          >
            <span class="quiz-row-number">{{ row.index + 1 }}</span>
            <span
              class="quiz-row-mark"
              :class="`is-${row.mark}`"
            >
              <AppIcon :name="row.mark === 'right' ? 'check' : 'close'" />
              <span class="sr-only">{{ row.markLabel }}</span>
            </span>
            <span class="quiz-row-text"><QuizText :text="row.text" /></span>
            <span class="quiz-chip">{{ row.level }}</span>
            <AppIcon name="chevronRight" />
          </button>
        </li>
      </ol>
    </section>

    <section
      class="quiz-panel"
      aria-labelledby="quiz-export-title"
    >
      <h3 id="quiz-export-title">
        {{ quizCopy.exportTitle }}
      </h3>
      <p class="quiz-meta">
        {{ quizCopy.exportText }}
      </p>
      <div>
        <button
          type="button"
          class="button button-secondary"
          :title="quizCopy.downloadTitle"
          @click="exportResults"
        >
          <AppIcon name="download" /> {{ quizCopy.download }}
        </button>
      </div>
    </section>

    <div class="actions">
      <button
        type="button"
        class="button button-primary"
        :title="quizCopy.newQuizTitle"
        @click="emit('newQuiz')"
      >
        {{ quizCopy.newQuiz }}
      </button>
      <NuxtLink
        class="button button-secondary"
        :to="localePath('/quizzes')"
        :title="quizCopy.allQuizzes"
      >
        {{ quizCopy.allQuizzes }}
      </NuxtLink>
    </div>
  </div>
</template>
