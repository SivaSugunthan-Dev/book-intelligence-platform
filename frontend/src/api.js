const BASE = "http://localhost:8000/api";

export const api = {
  getBooks: () => fetch(`${BASE}/books/`).then((r) => r.json()),
  getBook: (id) => fetch(`${BASE}/books/${id}/`).then((r) => r.json()),
  getRecommendations: (id) => fetch(`${BASE}/books/${id}/recommend/`).then((r) => r.json()),
  askQuestion: (question) =>
    fetch(`${BASE}/books/ask/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question }),
    }).then((r) => r.json()),
  scrapeBooks: (pages = 1) =>
    fetch(`${BASE}/books/scrape/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pages }),
    }).then((r) => r.json()),
  getChatHistory: () => fetch(`${BASE}/chat/`).then((r) => r.json()),
};