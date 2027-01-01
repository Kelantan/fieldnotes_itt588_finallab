import { buildIndex, STOP_WORDS, tokenize } from "./search_index.js"

const main = document.querySelector("[data-api-base-url]")
const API_BASE_URL = main.dataset.apiBaseUrl
const apiBaseUrl = main.dataset.apiBaseUrl.replace(/\/+$/, "")
const documentsUrl = `${apiBaseUrl}/api/documents`
const input = document.querySelector('[data-search-target="input"]')
const heading = document.querySelector('[data-search-target="heading"]')
const count = document.querySelector('[data-search-target="count"]')
const resultsElement = document.querySelector('[data-search-target="results"]')
const empty = document.querySelector('[data-search-target="empty"]')
const notice = document.querySelector('[data-search-target="notice"]')
const addForm = document.querySelector('[data-search-target="addForm"]')
const addButton = document.querySelector('[data-search-target="addButton"]')

let documents = []
let rank = () => []

function showNotice(message, isError = false) {
  notice.textContent = message
  notice.hidden = false
  notice.classList.toggle("form-errors", isError)
}

function makeSnippet(content, query) {
  const text = content.replace(/\s+/g, " ").trim()
  const terms = tokenize(query).filter((term) => !STOP_WORDS.has(term))
  const normalized = text.toLocaleLowerCase()
  const positions = terms.map((term) => normalized.indexOf(term)).filter((position) => position >= 0)
  const start = Math.max(0, (positions.length ? Math.min(...positions) : 0) - 48)
  const excerpt = text.slice(start, start + 180)
  return `${start > 0 ? "… " : ""}${excerpt}${start + 180 < text.length ? "…" : ""}`
}

function createCard(page, score, query) {
  const card = document.createElement("article")
  card.className = "result-card"

  const meta = document.createElement("div")
  meta.className = "card-meta"
  const domain = document.createElement("span")
  domain.className = "domain"
  domain.textContent = new URL(page.url).hostname.replace(/^www\./, "")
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
  snippet.textContent = makeSnippet(page.content, query)

  const url = document.createElement("p")
  url.className = "card-url"
  url.textContent = page.url

  card.append(meta, title, snippet, url)
  return card
}

function render(query) {
  const results = query.trim()
    ? rank(query)
    : documents.map((page) => ({ page, score: null }))
  heading.textContent = query.trim()
    ? `Results for “${query.trim()}”`
    : "A few good places to start"
  count.replaceChildren()
  const dot = document.createElement("span")
  dot.className = "count-dot"
  count.append(dot, document.createTextNode(query.trim()
    ? `${results.length} matching ${results.length === 1 ? "page" : "pages"}`
    : `${documents.length} pages indexed`))
  resultsElement.replaceChildren(...results.map(({ page, score }) => createCard(page, score, query)))
  empty.hidden = results.length > 0
}

async function loadIndex() {
  if (!API_BASE_URL.startsWith("__")) {
    const response = await fetch(documentsUrl, { headers: { Accept: "application/json" } })
    if (!response.ok) throw new Error(`Index request failed (${response.status})`)
    documents = await response.json()
    rank = buildIndex(documents)
    render(input.value)
    return
  }

  throw new Error("The Rails API URL is not configured in the GitHub Pages deployment.")
}

document.querySelector('[data-search-target="searchForm"]').addEventListener("submit", (event) => {
  event.preventDefault()
  input.focus()
  render(input.value)
})
input.addEventListener("input", () => render(input.value))
document.querySelector(".suggestions").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-query]")
  if (!button) return
  input.value = button.dataset.query
  render(input.value)
  input.focus()
})
addForm.addEventListener("submit", async (event) => {
  event.preventDefault()
  addButton.disabled = true
  notice.hidden = true
  const formData = new FormData(addForm)
  const documentData = Object.fromEntries(formData.entries())

  try {
    const response = await fetch(documentsUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ document: documentData })
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.errors?.join(" ") || `Could not add page (${response.status})`)

    documents.push(result)
    rank = buildIndex(documents)
    addForm.reset()
    render(input.value)
    showNotice("Page added to the index.")
  } catch (error) {
    showNotice(error.message, true)
  } finally {
    addButton.disabled = false
  }
})

loadIndex().catch((error) => {
  count.textContent = "Index unavailable"
  resultsElement.replaceChildren()
  showNotice(`${error.message} Check the Pages deployment configuration and backend availability.`, true)
})
