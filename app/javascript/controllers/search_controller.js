import { Controller } from "@hotwired/stimulus"

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
  "is", "it", "of", "on", "or", "that", "the", "this", "to", "with"
])

function tokenize(text) {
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

function buildIndex(documents) {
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

export default class extends Controller {
  static targets = ["input", "heading", "count", "results", "empty"]
  static values = { documentsUrl: String }

  async connect() {
    try {
      const response = await fetch(this.documentsUrlValue, {
        headers: { Accept: "application/json" }
      })
      if (!response.ok) throw new Error(`Index request failed (${response.status})`)

      this.documents = await response.json()
      this.rank = buildIndex(this.documents)
      this.render(this.inputTarget.value)
    } catch (error) {
      this.countTarget.textContent = "Index unavailable"
      this.resultsTarget.replaceChildren()
      const message = document.createElement("p")
      message.className = "empty-state"
      message.textContent = "Could not load the index. Refresh the page to try again."
      this.resultsTarget.append(message)
      console.error("Could not load the document index:", error)
    }
  }

  search() {
    if (this.rank) this.render(this.inputTarget.value)
  }

  submit(event) {
    event.preventDefault()
    this.inputTarget.focus()
    this.render(this.inputTarget.value)
  }

  suggest(event) {
    this.inputTarget.value = event.currentTarget.dataset.query
    this.render(this.inputTarget.value)
    this.inputTarget.focus()
  }

  render(query) {
    const results = query.trim() ? this.rank(query) : this.documents.map((page) => ({ page, score: null }))
    this.headingTarget.textContent = query.trim() ? `Results for “${query.trim()}”` : "A few good places to start"
    const countLabel = query.trim()
      ? `${results.length} matching ${results.length === 1 ? "page" : "pages"}`
      : `${this.documents.length} pages indexed`
    this.countTarget.textContent = countLabel
    const dot = document.createElement("span")
    dot.className = "count-dot"
    this.countTarget.prepend(dot)
    this.resultsTarget.replaceChildren(...results.map(({ page, score }) => this.createCard(page, score, query)))
    this.emptyTarget.hidden = results.length > 0
  }

  createCard(page, score, query) {
    const card = document.createElement("article")
    card.className = "result-card"

    const meta = document.createElement("div")
    meta.className = "card-meta"
    const domain = document.createElement("span")
    domain.className = "domain"
    try {
      domain.textContent = new URL(page.url).hostname.replace(/^www\./, "")
    } catch {
      domain.textContent = "web page"
    }
    meta.append(domain)
    if (score !== null) {
      const relevance = document.createElement("span")
      relevance.className = "relevance"
      relevance.textContent = `${Math.round(score * 100)}% match`
      meta.append(relevance)
    }

    const title = document.createElement("h3")
    const link = document.createElement("a")
    link.href = page.url
    link.target = "_blank"
    link.rel = "noopener noreferrer"
    link.textContent = page.title
    title.append(link)

    const snippet = document.createElement("p")
    snippet.className = "snippet"
    snippet.textContent = this.makeSnippet(page.content, query)

    const url = document.createElement("p")
    url.className = "card-url"
    url.textContent = page.url

    card.append(meta, title, snippet, url)
    return card
  }

  makeSnippet(content, query) {
    const text = content.replace(/\s+/g, " ").trim()
    const terms = tokenize(query).filter((term) => !STOP_WORDS.has(term))
    const normalized = text.toLocaleLowerCase()
    const matchPositions = terms.map((term) => normalized.indexOf(term)).filter((position) => position >= 0)
    const start = Math.max(0, (matchPositions.length ? Math.min(...matchPositions) : 0) - 48)
    const excerpt = text.slice(start, start + 180)
    return `${start > 0 ? "… " : ""}${excerpt}${start + 180 < text.length ? "…" : ""}`
  }
}
