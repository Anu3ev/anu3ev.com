<script setup lang="ts">
import { useQuizCopy } from '~/composables/quiz/useQuizCopy'
import { fillTemplate, questionsLabel } from '~/i18n/quiz/messages'
import { levelsWithQuestions, questionsForLevels } from '~~/shared/quiz/run'
import { quizzes } from '~~/shared/quiz/registry'

const { localePath } = useLocale()
const { locale, quizCopy } = useQuizCopy()
const siteUrl = useSiteOrigin()

/** One tile per quiz: its size, the questions per level and the topics it covers. */
const tiles = computed(() => quizzes.map((quiz) => {
  const levels = levelsWithQuestions(quiz).map(level => ({
    name: quizCopy.value.levelNames[level],
    count: questionsForLevels({ quiz, levels: [level] }).length
  }))
  const versions = [...new Set(quiz.questions.map(question => question.verifiedWith.vue).filter(Boolean))]
  return {
    slug: quiz.slug,
    title: quiz.title[locale.value],
    description: quiz.description[locale.value],
    questionsCount: questionsLabel({ count: quiz.questions.length, locale: locale.value }),
    levels,
    topics: quiz.topics.filter(topic => quiz.questions.some(question => question.topics.includes(topic.id))).map(topic => topic.title[locale.value]),
    checkedOn: versions.length === 1 ? fillTemplate(quizCopy.value.checkedOn, { versions: `${quiz.technology} ${versions[0]}` }) : ''
  }
}))

usePageSeo({
  title: () => quizCopy.value.quizzes,
  description: () => quizCopy.value.quizzesIntro,
  schema: () => [{
    '@context': 'https://schema.org', '@type': 'CollectionPage',
    'name': quizCopy.value.quizzes, 'description': quizCopy.value.quizzesIntro,
    'mainEntity': {
      '@type': 'ItemList',
      'itemListElement': tiles.value.map((tile, index) => ({ '@type': 'ListItem', 'position': index + 1, 'url': `${siteUrl}${localePath(`/quizzes/${tile.slug}`)}`, 'name': tile.title }))
    }
  }]
})
</script>

<template>
  <div class="quiz-page">
    <header class="quiz-heading">
      <h1>{{ quizCopy.quizzes }}<span class="accent-period">.</span></h1>
      <p>{{ quizCopy.quizzesIntro }}</p>
    </header>

    <section
      v-for="tile in tiles"
      :key="tile.slug"
      class="quiz-tile"
      :aria-labelledby="`quiz-tile-${tile.slug}`"
    >
      <div class="quiz-tile-head">
        <h2 :id="`quiz-tile-${tile.slug}`">
          {{ tile.title }}
        </h2>
        <p
          v-if="tile.checkedOn"
          class="quiz-meta"
        >
          {{ tile.checkedOn }}
        </p>
      </div>
      <p>{{ tile.description }}</p>
      <p class="quiz-tile-facts">
        <span>{{ tile.questionsCount }}</span>
        <span
          v-for="level in tile.levels"
          :key="level.name"
        >{{ level.name }}: {{ level.count }}</span>
      </p>
      <ul
        class="quiz-chips"
        role="list"
      >
        <li
          v-for="topic in tile.topics"
          :key="topic"
          class="quiz-chip"
        >
          {{ topic }}
        </li>
      </ul>
      <div>
        <NuxtLink
          class="button button-primary"
          :to="localePath(`/quizzes/${tile.slug}`)"
          :title="tile.title"
        >
          {{ fillTemplate(quizCopy.openQuiz, { title: tile.title }) }} <AppIcon name="right" />
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
