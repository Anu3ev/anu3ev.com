<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate } from '~/i18n/quiz/messages'
import { formatVerifiedWith } from '~~/shared/quiz/run'
import type { QuizQuestion } from '~~/shared/quiz/schema'

/** Why the right answer is right: the explanation, the docs links and the versions the answer was checked on. */
defineProps<{
  question: QuizQuestion
  /** Shown as the heading: "Right." / "Wrong." after an instant answer, "Why" in the review. */
  heading: string
  verdict?: 'right' | 'wrong'
}>()

const { locale, quizCopy } = useQuizCopy()
</script>

<template>
  <section class="quiz-panel">
    <h3
      class="quiz-verdict"
      :class="verdict && `is-${verdict}`"
    >
      <AppIcon
        v-if="verdict === 'right'"
        name="check"
      />
      <AppIcon
        v-else-if="verdict === 'wrong'"
        name="close"
      />
      {{ heading }}
    </h3>
    <p><QuizText :text="question.explanation[locale]" /></p>
    <div class="quiz-links">
      <a
        v-for="link in question.docs"
        :key="link.url"
        class="text-link"
        :href="link.url"
        target="_blank"
        rel="noopener noreferrer"
        :title="quizCopy.docsTitle"
      >{{ link.title[locale] }} <AppIcon name="arrow" /></a>
      <span class="quiz-checked"><AppIcon name="check" />{{ fillTemplate(quizCopy.checkedOn, { versions: formatVerifiedWith(question.verifiedWith) }) }}</span>
    </div>
  </section>
</template>
