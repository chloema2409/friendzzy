export { avatars } from './collection.js'
export const correctIds = q => Array.isArray(q.correct) ? q.correct : [q.correct]
export const accepts = (q, answer) => correctIds(q).includes(answer)
export const covers = ['Space', 'Jungle', 'Japan', 'Ocean', 'Desert', 'Meadow']
export const times = [0, 10, 20, 30, 60]
export function validate(set) {
  if (!set || typeof set.title !== 'string' || !set.title.trim() || set.title.length > 64) return 'Give your set a title.'
  if (!Array.isArray(set.questions) || !set.questions.length || set.questions.length > 100) return 'Add 1 to 100 questions.'
  for (const [i, q] of set.questions.entries()) {
    const prefix = 'Question ' + (i + 1)
    if (!q || typeof q.text !== 'string' || !q.text.trim() || q.text.length > 240) return prefix + ' needs a question.'
    if (!Array.isArray(q.answers) || q.answers.length < 2 || q.answers.length > 4 ||
        q.answers.some(a => typeof a !== 'string' || !a.trim() || a.length > 120)) return prefix + ' needs 2 to 4 answers.'
    if (new Set(q.answers.map(a => a.toLowerCase().trim())).size !== q.answers.length) return prefix + ' has duplicate answers.'
    const ids=correctIds(q)
    if (!ids.length || ids.length>4 || ids.some(i=>!Number.isInteger(i) || !q.answers[i])) return prefix + ' needs a correct answer.'
  }
}
export function points(streak) {
  return streak ? 100 + Math.min(5, streak - 1) * 10 : 0
}
export function shuffle(array) {
  const copy = array.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
