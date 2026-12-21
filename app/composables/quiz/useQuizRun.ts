import { StorageSerializers, useLocalStorage } from '@vueuse/core'
import { createRun, quizFingerprint, runQuestions, type QuizRun, type QuizSettings } from '~~/shared/quiz/run'
import type { Quiz } from '~~/shared/quiz/schema'

/** Which screen of the quiz page is open; not saved, so a reload opens the screen that fits the saved run. */
export type QuizScreen = 'start' | 'question' | 'results' | 'review'

/**
 * The state of one quiz on this page: the saved run in localStorage and the open screen.
 *
 * The page is prerendered, and the server has no localStorage, so the saved run is read only after mount
 * (`initOnMounted`); until then the start screen shows, which is also what search engines get.
 * A run built from other questions (another fingerprint) is dropped and `wasOutdated` tells the start screen to say so.
 */
export function useQuizRun(quiz: Quiz) {
  const fingerprint = quizFingerprint(quiz)
  const savedRun = useLocalStorage<QuizRun | null>(`anu3ev-quiz-${quiz.slug}`, null, {
    serializer: StorageSerializers.object,
    initOnMounted: true
  })
  const screen = ref<QuizScreen>('start')
  const reviewIndex = ref(0)
  const wasOutdated = ref(false)
  const run = computed(() => savedRun.value?.fingerprint === fingerprint ? savedRun.value : null)
  const questions = computed(() => run.value ? runQuestions({ quiz, run: run.value }) : [])
  const currentQuestion = computed(() => questions.value[run.value?.currentIndex ?? 0])

  /** Runs once the saved value arrives after mount: drop a stale run, then open the screen that fits the saved one. */
  const stopRestore = watch(savedRun, (stored) => {
    if (!stored) return
    stopRestore()
    if (stored.fingerprint !== fingerprint) {
      savedRun.value = null
      wasOutdated.value = true
      return
    }
    screen.value = stored.finishedAt ? 'results' : 'question'
  })

  function start(settings: QuizSettings) {
    savedRun.value = createRun({ quiz, settings })
    wasOutdated.value = false
    screen.value = 'question'
  }

  /** Saves the chosen option; in `instant` mode the first answer is final. */
  function answer(optionId: string) {
    const current = run.value
    const question = currentQuestion.value
    if (!current || !question) return
    if (current.settings.reveal === 'instant' && current.answers[question.id]) return
    savedRun.value = { ...current, answers: { ...current.answers, [question.id]: optionId } }
  }

  function goTo(index: number) {
    const current = run.value
    if (!current || index < 0 || index >= current.questionIds.length) return
    savedRun.value = { ...current, currentIndex: index }
  }

  function finish() {
    const current = run.value
    if (!current) return
    savedRun.value = { ...current, finishedAt: new Date().toISOString() }
    screen.value = 'results'
  }

  function review(index: number) {
    reviewIndex.value = index
    screen.value = 'review'
  }

  /** Back to the start screen; the run stays saved so the start screen can offer to continue it. */
  function leave() {
    screen.value = 'start'
  }

  function clear() {
    savedRun.value = null
    screen.value = 'start'
  }

  return { run, screen, reviewIndex, wasOutdated, currentQuestion, start, answer, goTo, finish, review, leave, clear }
}
