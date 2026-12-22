<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate } from '~/i18n/quiz/messages'
import { optionLabel, rightOptionId, type QuizRun } from '~~/shared/quiz/run'
import type { Quiz, QuizQuestion } from '~~/shared/quiz/schema'

/**
 * One question of a run. In `instant` mode the first choice is final and the result shows at once;
 * in `end` mode the choice can change, and a grid of numbers opens any question of the run.
 */
const props = defineProps<{
  quiz: Quiz
  run: QuizRun
  question: QuizQuestion
}>()

const emit = defineEmits<{
  answer: [optionId: string]
  go: [index: number]
  finish: []
  leave: []
}>()

const { locale, quizCopy } = useQuizCopy()
const heading = useTemplateRef<HTMLElement>('heading')
const index = computed(() => props.run.currentIndex)
const total = computed(() => props.run.questionIds.length)
const isLast = computed(() => index.value === total.value - 1)
const isInstant = computed(() => props.run.settings.reveal === 'instant')
const chosenId = computed(() => props.run.answers[props.question.id] ?? null)
const isLocked = computed(() => isInstant.value && chosenId.value !== null)
const rightId = computed(() => rightOptionId(props.question))
const answeredCount = computed(() => Object.keys(props.run.answers).length)
const levelName = computed(() => quizCopy.value.levelNames[props.question.level])
const topicTitles = computed(() => props.question.topics.map(id => props.quiz.topics.find(topic => topic.id === id)?.title[locale.value] ?? id))

/** Options in the run's order, with the state the instant result shows. */
const options = computed(() => (props.run.optionOrder[props.question.id] ?? []).flatMap((optionId) => {
  const option = props.question.options.find(candidate => candidate.id === optionId)
  if (!option) return []
  const isChosen = option.id === chosenId.value
  const isRight = option.id === rightId.value
  const result = isLocked.value && isRight ? 'is-right' : isLocked.value && isChosen ? 'is-wrong' : ''
  return [{ option, isChosen, isRight, label: optionLabel({ option, locale: locale.value }), stateClass: result || (isChosen ? 'is-chosen' : '') }]
}))

const navigator = computed(() => props.run.questionIds.map((id, position) => ({
  position,
  isCurrent: position === index.value,
  isAnswered: Boolean(props.run.answers[id]),
  title: fillTemplate(props.run.answers[id] ? quizCopy.value.questionAnswered : quizCopy.value.questionNotAnswered, { number: position + 1 })
})))

/** The heading takes focus on every new question, so keyboard and screen reader users start reading there. */
watch(() => props.question.id, () => nextTick(() => heading.value?.focus({ preventScroll: true })))
onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <div class="quiz-screen">
    <div class="quiz-progress">
      <div class="quiz-progress-row">
        <span><strong>{{ fillTemplate(quizCopy.question, { number: index + 1 }) }}</strong> <span class="quiz-meta">{{ fillTemplate(quizCopy.questionOf, { total }) }}</span></span>
        <button
          type="button"
          class="quiz-quiet-button"
          :title="quizCopy.leaveQuizTitle"
          @click="emit('leave')"
        >
          {{ quizCopy.leaveQuiz }}
        </button>
      </div>
      <progress
        class="quiz-bar"
        :max="total"
        :value="index + 1"
        :aria-label="quizCopy.progressLabel"
      />
    </div>

    <div class="quiz-question-head">
      <ul
        class="quiz-chips"
        role="list"
      >
        <li class="quiz-chip is-level">
          {{ levelName }}
        </li>
        <li
          v-for="title in topicTitles"
          :key="title"
          class="quiz-chip"
        >
          {{ title }}
        </li>
      </ul>
      <h2
        :id="`question-${question.id}`"
        ref="heading"
        tabindex="-1"
      >
        <QuizText :text="question.question[locale]" />
      </h2>
    </div>

    <QuizCode
      v-if="question.code.length"
      :files="question.code"
    />

    <div
      class="quiz-options"
      role="radiogroup"
      :aria-labelledby="`question-${question.id}`"
    >
      <label
        v-for="item in options"
        :key="item.option.id"
        class="quiz-option"
        :class="[item.stateClass, { 'is-locked': isLocked }]"
      >
        <input
          type="radio"
          :name="`answer-${question.id}`"
          :value="item.option.id"
          :checked="item.isChosen"
          :disabled="isLocked"
          :title="item.label"
          @change="emit('answer', item.option.id)"
        >
        <span class="quiz-option-body">
          <code
            v-if="item.option.code"
            class="quiz-inline-code"
          >{{ item.option.code }}</code>
          <span v-else><QuizText :text="item.label" /></span>
          <span
            v-if="isLocked && (item.isRight || item.isChosen) && item.option.why"
            class="quiz-meta"
          ><QuizText :text="item.option.why[locale]" /></span>
        </span>
        <span
          v-if="isLocked && item.isRight"
          class="quiz-badge is-right"
        ><AppIcon name="check" />{{ item.isChosen ? quizCopy.yourAnswerRight : quizCopy.rightAnswer }}</span>
        <span
          v-else-if="isLocked && item.isChosen"
          class="quiz-badge is-wrong"
        ><AppIcon name="close" />{{ quizCopy.yourAnswer }}</span>
      </label>
    </div>

    <div aria-live="polite">
      <QuizExplanation
        v-if="isLocked"
        :question="question"
        :heading="chosenId === rightId ? quizCopy.verdictRight : quizCopy.verdictWrong"
        :verdict="chosenId === rightId ? 'right' : 'wrong'"
      />
    </div>

    <nav
      v-if="!isInstant"
      class="quiz-navigator"
      :aria-label="quizCopy.questionList"
    >
      <p class="quiz-meta">
        {{ fillTemplate(quizCopy.answeredOf, { answered: answeredCount, total }) }}
      </p>
      <div class="quiz-navigator-grid">
        <button
          v-for="cell in navigator"
          :key="cell.position"
          type="button"
          :class="{ 'is-current': cell.isCurrent, 'is-answered': cell.isAnswered }"
          :aria-current="cell.isCurrent ? 'step' : undefined"
          :aria-label="cell.title"
          :title="cell.title"
          @click="emit('go', cell.position)"
        >
          {{ cell.position + 1 }}
        </button>
      </div>
    </nav>

    <div class="quiz-actions">
      <button
        v-if="!isInstant && index > 0"
        type="button"
        class="button button-secondary"
        :title="quizCopy.previousTitle"
        @click="emit('go', index - 1)"
      >
        <AppIcon name="left" /> {{ quizCopy.previous }}
      </button>
      <span
        v-else
        aria-hidden="true"
      />
      <div class="quiz-actions-end">
        <p
          v-if="!isInstant && isLast && answeredCount < total"
          class="quiz-meta"
        >
          {{ quizCopy.unansweredNote }}
        </p>
        <button
          v-if="isLast"
          type="button"
          class="button button-primary"
          :disabled="isInstant && !chosenId"
          :title="isInstant && !chosenId ? quizCopy.chooseAnswerFirst : quizCopy.finishTitle"
          @click="emit('finish')"
        >
          {{ isInstant ? quizCopy.seeResult : quizCopy.finish }} <AppIcon name="right" />
        </button>
        <button
          v-else
          type="button"
          class="button button-primary"
          :disabled="isInstant && !chosenId"
          :title="isInstant && !chosenId ? quizCopy.chooseAnswerFirst : quizCopy.nextTitle"
          @click="emit('go', index + 1)"
        >
          {{ quizCopy.next }} <AppIcon name="right" />
        </button>
      </div>
    </div>
  </div>
</template>
