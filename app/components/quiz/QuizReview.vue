<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate } from '~/i18n/quiz/messages'
import { optionLabel, rightOptionId, runQuestions, type QuizRun } from '~~/shared/quiz/run'
import type { Quiz } from '~~/shared/quiz/schema'

/** One question of a finished run with the right option, the visitor's choice and why each option is right or wrong. */
const props = defineProps<{
  quiz: Quiz
  run: QuizRun
  index: number
}>()

const emit = defineEmits<{
  back: []
  open: [index: number]
}>()

const { locale, quizCopy } = useQuizCopy()
const heading = useTemplateRef<HTMLElement>('heading')
const questions = computed(() => runQuestions({ quiz: props.quiz, run: props.run }))
const question = computed(() => questions.value[props.index])
const total = computed(() => questions.value.length)

const review = computed(() => {
  const current = question.value
  if (!current) return null
  const chosenId = props.run.answers[current.id] ?? null
  const rightId = rightOptionId(current)
  const mark = chosenId === null ? 'none' : chosenId === rightId ? 'right' : 'wrong'
  const options = (props.run.optionOrder[current.id] ?? []).flatMap((optionId) => {
    const option = current.options.find(candidate => candidate.id === optionId)
    if (!option) return []
    const stateClass = option.id === rightId ? 'is-right' : option.id === chosenId ? 'is-wrong' : ''
    return [{ option, stateClass, isRight: option.id === rightId, isChosen: option.id === chosenId, label: optionLabel({ option, locale: locale.value }) }]
  })
  const topicTitles = current.topics.map(id => props.quiz.topics.find(topic => topic.id === id)?.title[locale.value] ?? id)
  return { question: current, mark, options, topicTitles }
})

const markLabel = computed(() => review.value && { right: quizCopy.value.markRight, wrong: quizCopy.value.markWrong, none: quizCopy.value.markNoAnswer }[review.value.mark])

watch(() => props.index, () => nextTick(() => heading.value?.focus({ preventScroll: true })))
onMounted(() => heading.value?.focus({ preventScroll: true }))
</script>

<template>
  <div
    v-if="review"
    class="quiz-screen"
  >
    <div class="quiz-progress-row">
      <button
        type="button"
        class="quiz-quiet-button"
        :title="quizCopy.backToResults"
        @click="emit('back')"
      >
        <AppIcon name="left" /> {{ quizCopy.backToResults }}
      </button>
      <span class="quiz-meta">{{ fillTemplate(quizCopy.question, { number: index + 1 }) }} {{ fillTemplate(quizCopy.questionOf, { total }) }}</span>
    </div>

    <div class="quiz-question-head">
      <ul
        class="quiz-chips"
        role="list"
      >
        <li
          class="quiz-chip"
          :class="`is-${review.mark}`"
        >
          {{ markLabel }}
        </li>
        <li class="quiz-chip is-level">
          {{ quizCopy.levelNames[review.question.level] }}
        </li>
        <li
          v-for="title in review.topicTitles"
          :key="title"
          class="quiz-chip"
        >
          {{ title }}
        </li>
      </ul>
      <h2
        ref="heading"
        tabindex="-1"
      >
        <QuizText :text="review.question.question[locale]" />
      </h2>
    </div>

    <QuizCode
      v-if="review.question.code.length"
      :files="review.question.code"
    />

    <ul
      class="quiz-options"
      :aria-label="quizCopy.answerOptions"
    >
      <li
        v-for="item in review.options"
        :key="item.option.id"
        class="quiz-option is-locked"
        :class="item.stateClass"
      >
        <AppIcon
          v-if="item.isRight"
          name="check"
        />
        <AppIcon
          v-else-if="item.isChosen"
          name="close"
        />
        <span
          v-else
          class="quiz-option-spacer"
          aria-hidden="true"
        />
        <span class="quiz-option-body">
          <code
            v-if="item.option.code"
            class="quiz-inline-code"
          >{{ item.option.code }}</code>
          <span v-else><QuizText :text="item.label" /></span>
          <span
            v-if="item.option.why"
            class="quiz-meta"
          ><QuizText :text="item.option.why[locale]" /></span>
        </span>
        <span
          v-if="item.isRight"
          class="quiz-badge is-right"
        >{{ item.isChosen ? quizCopy.yourAnswerRight : quizCopy.rightAnswer }}</span>
        <span
          v-else-if="item.isChosen"
          class="quiz-badge is-wrong"
        >{{ quizCopy.yourAnswer }}</span>
      </li>
    </ul>

    <QuizExplanation
      :question="review.question"
      :heading="quizCopy.why"
    />

    <nav
      class="quiz-actions"
      :aria-label="quizCopy.questionList"
    >
      <button
        v-if="index > 0"
        type="button"
        class="button button-secondary"
        :title="fillTemplate(quizCopy.openQuestionTitle, { number: index })"
        @click="emit('open', index - 1)"
      >
        <AppIcon name="left" /> {{ fillTemplate(quizCopy.question, { number: index }) }}
      </button>
      <span
        v-else
        aria-hidden="true"
      />
      <button
        v-if="index < total - 1"
        type="button"
        class="button button-secondary"
        :title="fillTemplate(quizCopy.openQuestionTitle, { number: index + 2 })"
        @click="emit('open', index + 1)"
      >
        {{ fillTemplate(quizCopy.question, { number: index + 2 }) }} <AppIcon name="right" />
      </button>
    </nav>
  </div>
</template>
