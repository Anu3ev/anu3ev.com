<script setup lang="ts">
import { useCodeHighlighter } from '~/composables/quiz/useCodeHighlighter'
import type { QuizCodeFile } from '~~/shared/quiz/schema'

/** The question's code files, each with its file name; colours appear once Shiki has loaded in the browser. */
const props = defineProps<{ files: readonly QuizCodeFile[] }>()
const highlighted = useCodeHighlighter(() => props.files)
</script>

<template>
  <div class="quiz-code-list">
    <figure
      v-for="(file, index) in files"
      :key="file.file"
      class="quiz-code"
    >
      <figcaption class="quiz-code-file">
        {{ file.file }}
      </figcaption>
      <!-- Shiki escapes the source and returns its own <pre>; this markup comes from the quiz file, not from visitors. -->
      <!-- eslint-disable vue/no-v-html -->
      <div
        v-if="highlighted[index]"
        class="quiz-code-body"
        v-html="highlighted[index]"
      />
      <!-- eslint-enable vue/no-v-html -->
      <pre
        v-else
        class="quiz-code-body"
        tabindex="0"
      ><code>{{ file.source }}</code></pre>
    </figure>
  </div>
</template>
