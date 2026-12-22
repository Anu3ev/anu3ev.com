import AxeBuilder from '@axe-core/playwright'
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { availableSizes, levelsWithQuestions, questionsForLevels } from '../../shared/quiz/run'
import { findQuiz } from '../../shared/quiz/registry'
import { expect, test } from './fixtures'

const quiz = findQuiz('vue')
if (!quiz) throw new Error('The Vue quiz must be published')
const levels = levelsWithQuestions(quiz)
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** Count button labels the start screen must show for these levels: smaller sizes, then "All (N)". */
function expectedCountLabels(chosen: typeof levels) {
  const available = questionsForLevels({ quiz: quiz!, levels: chosen }).length
  return [...availableSizes(available).map(String), `All (${available})`]
}

async function startQuiz(page: Page, { reveal }: { reveal: 'Right after each answer' | 'At the end' }) {
  await page.goto('/quizzes/vue/')
  await page.getByRole('radio', { name: reveal }).check()
  await page.getByRole('button', { name: 'Start the quiz' }).click()
  await expect(page.getByText(/^Question 1$/)).toBeVisible()
}

/** Answers every question with its first option in instant mode and opens the result; bounded by the run size. */
async function answerAllInstantly(page: Page) {
  const total = Number((await page.locator('.quiz-progress-row .quiz-meta').innerText()).replace(/\D/g, ''))
  for (let index = 0; index < total; index++) {
    await page.locator('.quiz-option').first().click()
    await expect(page.locator('.quiz-panel')).toBeVisible()
    const isLast = index === total - 1
    await page.getByRole('button', { name: isLast ? 'See the result' : 'Next question' }).click()
  }
  return total
}

test('the quizzes page links every quiz in both languages', async ({ page }) => {
  await page.goto('/quizzes/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quizzes.')
  await page.getByRole('link', { name: /Start the Vue\.js quiz/ }).click()
  await expect(page).toHaveURL(/\/quizzes\/vue\/$/)

  await page.goto('/ru/quizzes/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Квизы.')
  await expect(page.getByRole('navigation', { name: 'Основная навигация' }).getByRole('link', { name: 'Квизы' })).toHaveAttribute('aria-current', 'page')
})

test('count buttons follow the ticked levels, and Start needs at least one level', async ({ page }) => {
  await page.goto('/quizzes/vue/')
  const countButtons = page.locator('.quiz-segment')
  await expect(countButtons).toHaveText(expectedCountLabels(levels))

  const [firstLevel, ...otherLevels] = levels
  for (const level of otherLevels) await page.getByRole('checkbox', { name: new RegExp(level, 'i') }).uncheck()
  await expect(countButtons).toHaveText(expectedCountLabels(firstLevel ? [firstLevel] : []))

  if (firstLevel) await page.getByRole('checkbox', { name: new RegExp(firstLevel, 'i') }).uncheck()
  await expect(page.getByRole('button', { name: 'Start the quiz' })).toBeDisabled()
  await expect(page.getByRole('alert')).toHaveText('Choose at least one level to start.')
})

test('instant mode locks each answer, shows why, and survives a reload', async ({ page }) => {
  await startQuiz(page, { reveal: 'Right after each answer' })
  await page.locator('.quiz-option').first().click()

  await expect(page.locator('.quiz-verdict')).toHaveText(/Right\.|Wrong\./)
  await expect(page.locator('.quiz-option input').first()).toBeDisabled()
  await expect(page.locator('.quiz-checked')).toContainText('Checked on Vue')
  await expect(page.locator('.quiz-links a').first()).toHaveAttribute('href', /^https:\/\//)

  await page.reload()
  await expect(page.getByText(/^Question 1$/)).toBeVisible()
  await expect(page.locator('.quiz-panel')).toBeVisible()
})

test('on a phone, every next question opens at the top with its heading in view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await startQuiz(page, { reveal: 'Right after each answer' })

  for (let questionNumber = 2; questionNumber <= 3; questionNumber++) {
    await page.locator('.quiz-option').first().click()
    const next = page.getByRole('button', { name: 'Next question' })
    await next.scrollIntoViewIfNeeded()
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)

    await next.click()
    await expect(page.getByText(new RegExp(`^Question ${questionNumber}$`))).toBeInViewport()
    expect(await page.evaluate(() => scrollY)).toBe(0)
    await expect(page.locator('.quiz-question-head h2')).toBeFocused()
  }
})

test('the result lists every question, opens the review and exports the answers as JSON', async ({ page }) => {
  await startQuiz(page, { reveal: 'Right after each answer' })
  const total = await answerAllInstantly(page)

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your result.')
  await expect(page.locator('.quiz-score-number')).toHaveText(new RegExp(`of ${total}$`))
  await expect(page.locator('.quiz-row')).toHaveCount(total)

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download JSON' }).click()
  const file = await (await download).path()
  const exported = JSON.parse(readFileSync(file, 'utf8')) as { quiz: string, questions: { correctAnswer: string, docs: string[] }[] }
  expect(exported.quiz).toBe('Vue.js quiz')
  expect(exported.questions).toHaveLength(total)
  expect(exported.questions.every(question => question.correctAnswer && question.docs.length > 0)).toBe(true)

  await page.locator('.quiz-row').first().click()
  await expect(page.getByRole('heading', { level: 3, name: 'Why' })).toBeVisible()
  await expect(page.locator('.quiz-badge.is-right')).toHaveCount(1)
  await page.getByRole('button', { name: 'Back to results' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your result.')
})

test('end mode keeps answers open to change and offers every question in a grid', async ({ page }) => {
  await startQuiz(page, { reveal: 'At the end' })
  const firstOption = page.locator('.quiz-option').first()
  const secondOption = page.locator('.quiz-option').nth(1)

  await firstOption.click()
  await expect(page.locator('.quiz-panel')).toHaveCount(0)
  await secondOption.click()
  await expect(secondOption).toHaveClass(/is-chosen/)
  await expect(page.getByRole('navigation', { name: 'Questions' }).getByRole('button')).toHaveCount(Number((await page.locator('.quiz-progress-row .quiz-meta').innerText()).replace(/\D/g, '')))
})

test('a saved run is offered again after leaving, and Start over clears it', async ({ page }) => {
  await startQuiz(page, { reveal: 'Right after each answer' })
  await page.getByRole('button', { name: 'Leave quiz' }).click()

  const notice = page.locator('.quiz-notice')
  await expect(notice).toHaveAttribute('role', 'status')
  await expect(notice).toContainText('You have a quiz in progress: question 1')
  await page.getByRole('button', { name: 'Start over' }).click()
  await expect(notice).toHaveCount(0)
})

test('quiz screens have no WCAG A or AA violations and do not scroll sideways on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/quizzes/vue/')
  expect((await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()).violations).toEqual([])

  await page.getByRole('button', { name: 'Start the quiz' }).click()
  await page.locator('.quiz-option').first().click()
  await expect(page.locator('.quiz-panel')).toBeVisible()
  expect((await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()).violations).toEqual([])

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})
