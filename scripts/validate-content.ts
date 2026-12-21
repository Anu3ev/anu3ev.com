import { readFileSync, readdirSync } from 'node:fs'
import { readContentInventory } from './lib/content'
import { quizSchema } from '../shared/quiz/schema'

const { projects, posts, excluded } = readContentInventory()
console.log(`Content valid: ${projects.filter(project => project.isPublic).length} project translations, ${posts.filter(post => post.isPublic).length} article translations, ${excluded.length} drafts/future entries excluded.`)

/** Every quiz file must match the schema: one right option, both languages, docs links and known topics. */
const quizFiles = readdirSync('content/quizzes').filter(file => file.endsWith('.json'))
const quizQuestionCount = quizFiles
  .map(file => quizSchema.parse(JSON.parse(readFileSync(`content/quizzes/${file}`, 'utf8'))).questions.length)
  .reduce((sum, count) => sum + count, 0)
console.log(`Quizzes valid: ${quizFiles.length} quiz files, ${quizQuestionCount} questions.`)
