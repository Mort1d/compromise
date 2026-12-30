import { keepTags as keep } from '../../_lib.js'
import { matchCase } from '../../../1-one/change/api/lib/_case.js'

// new words have no chunk, and .nouns() needs one to find them again
const setChunk = function (m) {
  m.docs.forEach(terms => {
    terms.forEach(term => {
      term.chunk = 'Noun'
    })
  })
  return m
}

// a plural possessive keeps its apostrophe in the whitespace - "dogs' bowls"
const hasApostrophe = term => /^['’] /.test(term.post)

// "spencer's" or "the boys'" - these do not inflect
const isPossessive = root => root.has('#Poss') || root.docs.some(terms => terms.some(hasApostrophe))

// an acronym, already pluralized - 'CDs'
const isPluralAcronym = root => /^\p{Lu}{2,}s$/u.test(root.text('trim'))

// these stay as they are, and so do the words around them - "boys'", 'CDs', 'cats/dogs'
const isFixed = root => isPossessive(root) || isPluralAcronym(root) || root.text().includes('/')

// the words of a noun, without any punctuation - 'song "Lakota"' -> ['song', 'Lakota']
const getWords = (root, form) => (root.docs[0] || []).map(term => term[form]).filter(Boolean)

// swap the inflected words, and return them. Only the last word of 'song "Lakota"' has a
// new form, so the others keep their quotes, brackets, hyphens and tags
const replaceRoot = function (m, root, words, str) {
  let found = m.match(root)
  const head = words.slice(0, -1).join(' ') + ' '
  // a contraction is replaced as one
  const isSame = found.terms().length === words.length && found.text('normal') === root.text('normal')
  if (isSame && words.length > 1 && str.startsWith(head)) {
    found = found.lastTerm()
    str = str.slice(head.length)
  }
  return found.replaceWith(str, keep)
}

export { getWords, replaceRoot, matchCase, setChunk, hasApostrophe, isPossessive, isFixed }
