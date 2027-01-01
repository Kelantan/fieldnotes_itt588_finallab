export const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "is", "it", "of", "on", "or", "that", "the", "this", "to", "with"
])

export function tokenize(text) {
  return text.toLocaleLowerCase().normalize("NFKC").match(/[\p{L}\p{N}]+/gu) || []
}

function termCounts(text) {
  const counts = new Map()
  for (const token of tokenize(text)) {
    if (!STOP_WORDS.has(token)) counts.set(token, (counts.get(token) || 0) + 1)
  }
  return counts
}

function weightedCounts(page) {
  const counts = termCounts(page.content)
  for (const [term, count] of termCounts(page.title)) {
    counts.set(term, (counts.get(term) || 0) + count * 3)
  }
  return counts
}

export function buildIndex(documents) {
  const documentFrequency = new Map()
  const indexed = documents.map((page) => {
    const terms = weightedCounts(page)
    for (const term of terms.keys()) {
      documentFrequency.set(term, (documentFrequency.get(term) || 0) + 1)
    }
    return { page, terms }
  })

  const idf = (term) => {
    const frequency = documentFrequency.get(term) || 0
    return Math.log(1 + (documents.length - frequency + 0.5) / (frequency + 0.5))
  }

  return (query) => {
    const queryTerms = termCounts(query)
    if (!queryTerms.size) return []

    const queryWeights = new Map([...queryTerms].map(([term, count]) => [
      term,
      (1 + Math.log(count)) * idf(term)
    ]))
    const queryLength = Math.sqrt([...queryWeights.values()].reduce((sum, weight) => sum + weight ** 2, 0))
    if (!queryLength) return []

    return indexed.map(({ page, terms }) => {
      let dotProduct = 0
      let documentLengthSquared = 0
      for (const [term, count] of terms) {
        const weight = (1 + Math.log(count)) * idf(term)
        documentLengthSquared += weight ** 2
        if (queryWeights.has(term)) dotProduct += weight * queryWeights.get(term)
      }
      const documentLength = Math.sqrt(documentLengthSquared)
      return {
        page,
        score: documentLength ? dotProduct / (documentLength * queryLength) : 0
      }
    }).filter((result) => result.score > 0)
      .sort((left, right) => right.score - left.score || left.page.title.localeCompare(right.page.title))
  }
}
