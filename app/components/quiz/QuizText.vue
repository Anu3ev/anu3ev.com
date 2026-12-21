<script setup lang="ts">
import { splitInlineCode } from '~~/shared/quiz/run'

/** Quiz text with `inline code` in backticks; the parts render as text and `<code>`, never as HTML. */
const props = defineProps<{ text: string }>()
const parts = computed(() => splitInlineCode(props.text))
</script>

<template>
  <template
    v-for="(part, index) in parts"
    :key="index"
  >
    <code
      v-if="part.isCode"
      class="quiz-inline-code"
    >{{ part.text }}</code>
    <span v-else>{{ part.text }}</span>
  </template>
</template>
