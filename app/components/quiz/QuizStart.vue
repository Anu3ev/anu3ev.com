<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate, questionsLabel } from '~/i18n/quiz/messages'
import { availableSizes, levelsWithQuestions, questionsForLevels, type QuizRevealMode, type QuizRun, type QuizSettings } from '~~/shared/quiz/run'
import type { Quiz, QuizLevel } from '~~/shared/quiz/schema'

/**
 * The quiz's start screen: levels, number of questions and when to show answers.
 * The count buttons follow the ticked levels: only sizes smaller than the questions available, plus "All".
 */
const props = defineProps<{
  quiz: Quiz
  /** An unfinished saved run, offered for continuing. */
  savedRun: QuizRun | null
  wasOutdated: boolean
}>()

const emit = defineEmits<{
  start: [settings: QuizSettings]
  continue: []
  startOver: []
}>()

const { locale, quizCopy } = useQuizCopy()
const levels = levelsWithQuestions(props.quiz)
const chosenLevels = ref<QuizLevel[]>([...levels])
const wantedCount = ref<number | 'all'>(10)
const reveal = ref<QuizRevealMode>('instant')

const available = computed(() => questionsForLevels({ quiz: props.quiz, levels: chosenLevels.value }).length)
const sizes = computed(() => availableSizes(available.value))
/** A size that the new level choice no longer offers falls back to "All". */
const count = computed(() => wantedCount.value !== 'all' && sizes.value.includes(wantedCount.value) ? wantedCount.value : 'all')
const hasLevels = computed(() => chosenLevels.value.length > 0)

/** One card per level that has questions: its count and the topics it asks about most. */
const levelCards = computed(() => levels.map((level) => {
  const questions = questionsForLevels({ quiz: props.quiz, levels: [level] })
  const topicCounts = new Map<string, number>()
  for (const question of questions) for (const topic of question.topics) topicCounts.set(topic, (topicCounts.get(topic) ?? 0) + 1)
  const topTopics = [...topicCounts.entries()].sort((first, second) => second[1] - first[1]).slice(0, 4)
  const topicTitles = topTopics.map(([id]) => props.quiz.topics.find(topic => topic.id === id)?.title[locale.value] ?? id)
  return { level, name: quizCopy.value.levelNames[level], about: `${questionsLabel({ count: questions.length, locale: locale.value })}. ${topicTitles.join(', ')}.` }
}))

const countOptions = computed(() => [
  ...sizes.value.map((size): { value: number | 'all', label: string } => ({ value: size, label: String(size) })),
  { value: 'all' as const, label: fillTemplate(quizCopy.value.countAll, { count: available.value }) }
])

const revealOptions = computed(() => [
  { value: 'instant' as const, name: quizCopy.value.revealInstant, about: quizCopy.value.revealInstantAbout },
  { value: 'end' as const, name: quizCopy.value.revealEnd, about: quizCopy.value.revealEndAbout }
])

const summary = computed(() => {
  const total = count.value === 'all' ? available.value : count.value
  const levelNames = chosenLevels.value.map(level => quizCopy.value.levelNames[level]).join(', ')
  return `${questionsLabel({ count: total, locale: locale.value })} · ${levelNames}`
})

const resumeText = computed(() => props.savedRun && fillTemplate(quizCopy.value.resume, { current: props.savedRun.currentIndex + 1, total: props.savedRun.questionIds.length }))

function submit() {
  if (!hasLevels.value) return
  emit('start', { levels: levels.filter(level => chosenLevels.value.includes(level)), count: count.value, reveal: reveal.value })
}
</script>

<template>
  <div class="quiz-screen">
    <div
      v-if="savedRun"
      class="quiz-notice"
      role="status"
    >
      <p>{{ resumeText }}</p>
      <div class="actions">
        <button
          type="button"
          class="button button-primary"
          :title="quizCopy.continueTitle"
          @click="emit('continue')"
        >
          {{ quizCopy.continue }}
        </button>
        <button
          type="button"
          class="button button-secondary"
          :title="quizCopy.startOverTitle"
          @click="emit('startOver')"
        >
          {{ quizCopy.startOver }}
        </button>
      </div>
    </div>
    <p
      v-else-if="wasOutdated"
      class="quiz-notice"
      role="status"
    >
      {{ quizCopy.outdated }}
    </p>

    <form
      class="quiz-form"
      @submit.prevent="submit"
    >
      <fieldset class="quiz-field">
        <legend>{{ quizCopy.levels }}</legend>
        <div class="quiz-levels">
          <label
            v-for="card in levelCards"
            :key="card.level"
            class="quiz-check"
            :class="{ 'is-on': chosenLevels.includes(card.level) }"
          >
            <input
              v-model="chosenLevels"
              type="checkbox"
              :value="card.level"
              :title="card.name"
            >
            <span class="quiz-check-text">
              <strong>{{ card.name }}</strong>
              <span class="quiz-meta">{{ card.about }}</span>
            </span>
          </label>
        </div>
      </fieldset>

      <fieldset class="quiz-field">
        <legend>{{ quizCopy.countLegend }}</legend>
        <div
          v-if="hasLevels"
          class="quiz-segments"
        >
          <label
            v-for="option in countOptions"
            :key="option.value"
            class="quiz-segment"
            :class="{ 'is-on': option.value === count }"
          >
            <input
              class="sr-only"
              type="radio"
              name="quiz-count"
              :checked="option.value === count"
              :title="option.label"
              @change="wantedCount = option.value"
            >{{ option.label }}</label>
        </div>
        <p
          v-else
          class="quiz-meta"
        >
          {{ quizCopy.chooseLevelFirst }}
        </p>
      </fieldset>

      <fieldset class="quiz-field">
        <legend>{{ quizCopy.revealLegend }}</legend>
        <div class="quiz-reveal">
          <label
            v-for="option in revealOptions"
            :key="option.value"
            class="quiz-check"
            :class="{ 'is-on': option.value === reveal }"
          >
            <input
              v-model="reveal"
              type="radio"
              name="quiz-reveal"
              :value="option.value"
              :title="option.name"
            >
            <span class="quiz-check-text">
              <strong>{{ option.name }}</strong>
              <span class="quiz-meta">{{ option.about }}</span>
            </span>
          </label>
        </div>
      </fieldset>

      <div class="quiz-submit">
        <p
          v-if="!hasLevels"
          class="quiz-error"
          role="alert"
        >
          {{ quizCopy.noLevelHint }}
        </p>
        <div class="actions">
          <button
            type="submit"
            class="button button-primary"
            :disabled="!hasLevels"
            :title="hasLevels ? quizCopy.startQuizTitle : quizCopy.noLevelHint"
          >
            {{ quizCopy.startQuiz }} <AppIcon name="right" />
          </button>
          <span
            v-if="hasLevels"
            class="quiz-meta"
          >{{ summary }}</span>
        </div>
        <p class="quiz-meta">
          {{ quizCopy.savedNote }}
        </p>
      </div>
    </form>
  </div>
</template>
