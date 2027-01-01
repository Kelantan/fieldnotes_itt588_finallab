import { Controller } from "@hotwired/stimulus"
import { buildIndex, STOP_WORDS, tokenize } from "search_index"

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
