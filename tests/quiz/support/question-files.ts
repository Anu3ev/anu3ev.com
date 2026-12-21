import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { z } from 'zod'
import { quizQuestionSchema, quizSchema, type QuizQuestion } from '../../../shared/quiz/schema'

const projectRoot = resolve(import.meta.dirname, '../../..')
/** Git-ignored; inside the project so the files resolve `vue`, `pinia` and `vue-router` from its node_modules. */
const generatedRoot = join(projectRoot, 'tests/quiz/.generated')

/** How long one vue-tsc run may take, in milliseconds. */
export const TYPE_CHECK_TIMEOUT = 60_000

/**
 * Questions of one quiz: the published file plus any work-in-progress parts in `content/quizzes/.parts/<slug>/`,
 * each part being a JSON array of questions. Parts are merged into the quiz file before release.
 */
export function readQuizQuestions(slug = 'vue'): QuizQuestion[] {
  const quizPath = join(projectRoot, `content/quizzes/${slug}.json`)
  const quiz = quizSchema.parse(JSON.parse(readFileSync(quizPath, 'utf8')))
  const partsDir = join(projectRoot, `content/quizzes/.parts/${slug}`)
  if (!existsSync(partsDir)) return quiz.questions

  const parts = readdirSync(partsDir).filter(file => file.endsWith('.json')).sort()
  const partQuestions = parts.flatMap(file => z.array(quizQuestionSchema).parse(JSON.parse(readFileSync(join(partsDir, file), 'utf8'))))
  return [...quiz.questions, ...partQuestions]
}

/** The question with this id; a missing id is a broken test, not a skipped one. */
export function questionById(id: string, slug = 'vue') {
  const question = readQuizQuestions(slug).find(candidate => candidate.id === id)
  if (!question) throw new Error(`Question ${id} is not in quiz ${slug}`)
  return question
}

/** A text swap applied to one file; `from` must appear exactly once so a stale test cannot pass by doing nothing. */
export interface SourceReplacement {
  file: string
  from: string
  to: string
}

/**
 * Writes the question's code files, exactly as the quiz shows them, into `tests/quiz/.generated/<id>[/<variant>]/`.
 * `replacements` fill a placeholder with one option's code; `extraFiles` add test-only files such as a type check.
 * Returns the folder path.
 */
export function writeQuestionFiles({ id, variant = 'as-shown', replacements = [], extraFiles = {}, slug = 'vue' }: {
  id: string
  variant?: string
  replacements?: SourceReplacement[]
  extraFiles?: Record<string, string>
  slug?: string
}) {
  const question = questionById(id, slug)
  const folder = join(generatedRoot, id, variant)
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })

  for (const codeFile of question.code) {
    const source = replacements
      .filter(replacement => replacement.file === codeFile.file)
      .reduce((current, replacement) => replaceOnce({ source: current, ...replacement }), codeFile.source)
    writeSourceFile({ folder, file: codeFile.file, source })
  }
  for (const [file, source] of Object.entries(extraFiles)) writeSourceFile({ folder, file, source })

  const unknownTargets = replacements.filter(replacement => !question.code.some(codeFile => codeFile.file === replacement.file))
  if (unknownTargets.length) throw new Error(`Question ${id} has no file ${unknownTargets.map(target => target.file).join(', ')}`)
  return folder
}

/** Imports one generated file; Vitest compiles `.vue` files with @vitejs/plugin-vue. */
export async function importGeneratedFile<Module = Record<string, unknown>>(folder: string, file: string): Promise<Module> {
  return import(/* @vite-ignore */ pathToFileURL(join(folder, file)).href) as Promise<Module>
}

/**
 * Runs `vue-tsc --noEmit` with strict settings on a generated folder.
 * Expected type errors in the checks are marked with `@ts-expect-error`, so a matching folder prints nothing and exits with 0.
 */
export function typeCheckFolder(folder: string) {
  writeFileSync(join(folder, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', strict: true, noEmit: true, skipLibCheck: true, lib: ['ES2022', 'DOM'], types: [] },
    include: ['./**/*.vue', './**/*.ts']
  }))
  const typeCheck = spawnSync(join(projectRoot, 'node_modules/.bin/vue-tsc'), ['--noEmit', '-p', join(folder, 'tsconfig.json')], { encoding: 'utf8', cwd: projectRoot })
  return { output: `${typeCheck.stdout}${typeCheck.stderr}`, status: typeCheck.status }
}

/** Vitest config for a child run: the question's spec files need SFC compilation and a DOM. */
const childVitestConfig = `import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({ plugins: [vue()], test: { environment: 'jsdom', include: ['**/*.spec.{js,ts}', '**/*.test.{js,ts}'] } })
`

/**
 * For questions whose code is itself a test file: writes the question (one variant) and runs its spec files in a
 * separate Vitest process, exactly as a reader would run them. Only that way can a test prove `vi.mock` hoisting or a
 * failing assertion. Vitest variables of the outer run are removed so the child starts as a normal run.
 * Returns whether the child run passed and its whole output for the assertion message.
 */
export function runQuestionSpecs({ id, variant = 'as-shown', replacements = [], extraFiles = {} }: {
  id: string
  variant?: string
  replacements?: SourceReplacement[]
  extraFiles?: Record<string, string>
}) {
  const folder = writeQuestionFiles({ id, variant, replacements, extraFiles: { 'vitest.config.mjs': childVitestConfig, ...extraFiles } })
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith('VITEST')))
  const run = spawnSync(join(projectRoot, 'node_modules/.bin/vitest'), ['run', '--root', folder], { encoding: 'utf8', env, cwd: folder })
  return { passed: run.status === 0, output: `${run.stdout}${run.stderr}` }
}

/** The text of one option: its code or its English text. */
export function optionText({ id, optionId }: { id: string, optionId: string }) {
  const option = questionById(id).options.find(candidate => candidate.id === optionId)
  if (!option) throw new Error(`Question ${id} has no option ${optionId}`)
  return option.code ?? option.text?.en ?? ''
}

/** The id of the option the quiz marks as right. */
export function rightOptionOf(id: string) {
  const right = questionById(id).options.find(option => option.correct)
  if (!right) throw new Error(`Question ${id} has no right option`)
  return right.id
}

function replaceOnce({ source, from, to, file }: SourceReplacement & { source: string }) {
  const count = source.split(from).length - 1
  if (count !== 1) throw new Error(`Expected "${from}" once in ${file}, found ${count} times`)
  return source.replace(from, () => to)
}

function writeSourceFile({ folder, file, source }: { folder: string, file: string, source: string }) {
  const target = join(folder, file)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, source.endsWith('\n') ? source : `${source}\n`)
}
