import os
import hashlib
import chromadb
from sentence_transformers import SentenceTransformer

# Using Google Gemini via REST (most compatible way)
import urllib.request
import json

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

# Embedding model (runs locally)
embedding_model = SentenceTransformer("all-MiniLM-L6-v2")

# ChromaDB
chroma_client = chromadb.PersistentClient(path="./chroma_db")
collection = chroma_client.get_or_create_collection(
    name="books",
    metadata={"heuristic": "cosine"},
)

# Cache
_cache = {}


def _cache_key(text):
    return hashlib.md5(text.encode()).hexdigest()


def _call_gemini(prompt, max_tokens=800):
    """Call Gemini API using direct HTTP request - most compatible."""
    key = _cache_key(prompt)
    if key in _cache:
        return _cache[key]

    try:
        payload = json.dumps({
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"maxOutputTokens": max_tokens}
        }).encode("utf-8")

        req = urllib.request.Request(
            f"{GEMINI_URL}?key={GEMINI_API_KEY}",
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST"
        )

        with urllib.request.urlopen(req, timeout=30) as response:
            data = json.loads(response.read().decode("utf-8"))
            result = data["candidates"][0]["content"]["parts"][0]["text"].strip()
            _cache[key] = result
            return result

    except Exception as e:
        return f"AI Error: {str(e)}"


def generate_summary(title, description):
    if not description:
        return ""
    prompt = (
        f"Write a concise 2-3 sentence summary for the book '{title}'.\n"
        f"Description: {description[:1000]}\n"
        "Reply with only the summary, no extra text."
    )
    return _call_gemini(prompt, max_tokens=200)


def classify_genre(title, description):
    if not description:
        return ""
    prompt = (
        f"Classify the genre of the book '{title}'.\n"
        f"Description: {description[:800]}\n"
        "Reply with 1-3 genres only, comma-separated "
        "(e.g. Fiction, Mystery, Thriller). No extra explanation."
    )
    return _call_gemini(prompt, max_tokens=50)


def analyze_sentiment(description):
    if not description:
        return ""
    prompt = (
        f"Analyze the overall tone of this book description in one word "
        f"(Positive/Negative/Neutral/Dark/Uplifting/Suspenseful/Romantic):\n"
        f"{description[:600]}\nReply with one word only."
    )
    result = _call_gemini(prompt, max_tokens=10)
    return result[:50]


def get_recommendations(book_title, genre, all_books):
    if not all_books:
        return []
    same_genre = [
        b for b in all_books
        if b["title"] != book_title
        and genre
        and any(
            g.strip().lower() in (b.get("genre") or "").lower()
            for g in genre.split(",")
        )
    ]
    return same_genre[:3] if same_genre else all_books[:3]


def smart_chunk(text, chunk_size=400, overlap=50):
    sentences = text.replace("\n", " ").split(". ")
    chunks = []
    current_chunk = []
    current_len = 0

    for sentence in sentences:
        words = sentence.split()
        if current_len + len(words) > chunk_size and current_chunk:
            chunks.append(". ".join(current_chunk) + ".")
            overlap_sentences = []
            overlap_len = 0
            for s in reversed(current_chunk):
                overlap_len += len(s.split())
                if overlap_len >= overlap:
                    break
                overlap_sentences.insert(0, s)
            current_chunk = overlap_sentences
            current_len = sum(len(s.split()) for s in current_chunk)
        current_chunk.append(sentence)
        current_len += len(words)

    if current_chunk:
        chunks.append(". ".join(current_chunk))

    return [c for c in chunks if c.strip()]


def index_book(book_id, title, description):
    text = f"Title: {title}\n\n{description}"
    chunks = smart_chunk(text)
    if not chunks:
        return []

    embeddings = embedding_model.encode(chunks).tolist()
    ids = [f"book_{book_id}_chunk_{i}" for i in range(len(chunks))]
    metadatas = [
        {"book_id": book_id, "title": title, "chunk_index": i}
        for i in range(len(chunks))
    ]

    collection.upsert(
        ids=ids,
        embeddings=embeddings,
        documents=chunks,
        metadatas=metadatas,
    )
    return chunks


def rag_query(question, top_k=5):
    question_embedding = embedding_model.encode([question]).tolist()[0]

    count = collection.count()
    if count == 0:
        return {
            "answer": "No books indexed yet. Please scrape some books first.",
            "sources": [],
        }

    results = collection.query(
        query_embeddings=[question_embedding],
        n_results=min(top_k, count),
        include=["documents", "metadatas", "distances"],
    )

    if not results["documents"] or not results["documents"][0]:
        return {"answer": "Could not find relevant books.", "sources": []}

    chunks = results["documents"][0]
    metadatas = results["metadatas"][0]

    context_parts = []
    sources = []
    seen_books = set()

    for chunk, meta in zip(chunks, metadatas):
        title = meta.get("title", "Unknown")
        context_parts.append(f"[Book: {title}]\n{chunk}")
        if title not in seen_books:
            sources.append({"title": title, "book_id": meta.get("book_id")})
            seen_books.add(title)

    context = "\n\n---\n\n".join(context_parts)

    prompt = (
        "You are a helpful book assistant. Answer the user's question "
        "using ONLY the context below. Cite the book title(s) used.\n\n"
        f"Context:\n{context}\n\n"
        f"Question: {question}\n\nAnswer (with citations):"
    )

    answer = _call_gemini(prompt, max_tokens=600)
    return {"answer": answer, "sources": sources}