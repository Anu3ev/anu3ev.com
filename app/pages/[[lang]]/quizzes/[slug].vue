<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { useQuizRun } from '~/composables/quiz/useQuizRun'
import { questionsLabel } from '~/i18n/quiz/messages'
import { findQuiz } from '~~/shared/quiz/registry'

const route = useRoute()
const { localePath } = useLocale()
const { locale, quizCopy } = useQuizCopy()
const siteUrl = useSiteOrigin()
const quiz = findQuiz(String(route.params.slug))
if (!quiz) throw createError({ statusCode: 404, statusMessage: 'Quiz not found' })

const { run, screen, reviewIndex, wasOutdated, currentQuestion, start, answer, goTo, finish, review, leave, clear } = useQuizRun(quiz)
const title = computed(() => quiz.title[locale.value])
const unfinishedRun = computed(() => run.value && !run.value.finishedAt ? run.value : null)

/** Search engines read the prerendered start screen; the description names the size and the levels, never the answers. */
const description = computed(() => `${quiz.description[locale.value]} ${questionsLabel({ count: quiz.questions.length, locale: locale.value })}.`)

usePageSeo({
  title,
  description,
  parent: () => ({ name: quizCopy.value.quizzes, url: `${siteUrl}${localePath('/quizzes')}` }),
  schema: () => [{
    '@context': 'https://schema.org', '@type': 'Quiz',
    'name': title.value, 'description': description.value,
    'inLanguage': locale.value,
    'about': { '@type': 'Thing', 'name': quiz.technology },
    'educationalLevel': ['Junior', 'Middle', 'Senior']
  }]
})

/** A new screen starts at the top of the page; the screen itself moves focus to its heading. */
watch([screen, () => run.value?.currentIndex, reviewIndex], () => {
  if (import.meta.client) window.scrollTo({ top: 0 })
})
</script>

<template>
  <div class="quiz-page">
    <template v-if="screen === 'start' || !run">
      <header class="quiz-heading">
        <nav
          class="quiz-crumbs"
          :aria-label="quizCopy.quizzes"
        >
          <NuxtLink
            :to="localePath('/quizzes')"
            :title="quizCopy.allQuizzes"
          >{{ quizCopy.quizzes }}</NuxtLink>
          <span aria-hidden="true">/</span>
          <span>{{ quiz.technology }}</span>
        </nav>
        <h1>{{ title }}<span class="accent-period">.</span></h1>
        <p>{{ description }}</p>
      </header>
      <QuizStart
        :quiz="quiz"
        :saved-run="unfinishedRun"
        :was-outdated="wasOutdated"
        @start="start"
        @continue="screen = 'question'"
        @start-over="clear"
      />
    </template>

    <template v-else>
      <!-- The results screen has its own visible h1; the question and review screens name the page for screen readers. -->
      <h1
        v-if="screen !== 'results'"
        class="sr-only"
      >
        {{ title }}
      </h1>
      <QuizQuestion
        v-if="screen === 'question' && currentQuestion"
        :quiz="quiz"
        :run="run"
        :question="currentQuestion"
        @answer="answer"
        @go="goTo"
        @finish="finish"
        @leave="leave"
      />
      <QuizResults
        v-else-if="screen === 'results'"
        :quiz="quiz"
        :run="run"
        @review="review"
        @new-quiz="clear"
      />
      <QuizReview
        v-else-if="screen === 'review'"
        :quiz="quiz"
        :run="run"
        :index="reviewIndex"
        @back="screen = 'results'"
        @open="review"
      />
    </template>
  </div>
</template>
