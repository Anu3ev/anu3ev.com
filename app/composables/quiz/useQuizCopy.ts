import { quizMessages } from '~/i18n/quiz/messages'

/** Quiz interface text in the page's language, next to the language itself for picking quiz JSON texts. */
export function useQuizCopy() {
  const { locale } = useLocale()
  const quizCopy = computed(() => quizMessages[locale.value])
  return { locale, quizCopy }
}
