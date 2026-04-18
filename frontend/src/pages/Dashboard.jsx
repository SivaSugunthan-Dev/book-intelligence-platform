import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

function BookCard({ book }) {
  return (
    <Link to={`/books/${book.id}`}>
      <div className="bg-gray-800 rounded-xl overflow-hidden hover:ring-2 hover:ring-indigo-500 transition-all hover:-translate-y-1 cursor-pointer h-full flex flex-col">
        <div className="relative">
          {book.cover_image ? (
            <img src={book.cover_image} alt={book.title}
              className="w-full h-52 object-cover"
              onError={(e) => { e.target.style.display = "none"; }} />
          ) : (
            <div className="w-full h-52 bg-gradient-to-br from-indigo-800 to-purple-900 flex items-center justify-center">
              <span className="text-5xl">📖</span>
            </div>
          )}
          {book.genre && (
            <span className="absolute top-2 right-2 bg-indigo-600 text-white text-xs px-2 py-1 rounded-full">
              {book.genre.split(",")[0].trim()}
            </span>
          )}
        </div>
        <div className="p-4 flex flex-col gap-2 flex-1">
          <h3 className="font-semibold text-white line-clamp-2">{book.title}</h3>
          {book.rating > 0 && (
            <span className="text-yellow-400 text-sm">
              {"★".repeat(Math.round(book.rating))}{"☆".repeat(5 - Math.round(book.rating))}
              <span className="text-gray-400 ml-1">{book.rating?.toFixed(1)}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default function Dashboard() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scraping, setScraping] = useState(false);
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");

  const load = () => {
    setLoading(true);
    api.getBooks()
      .then(setBooks)
      .catch(() => setMsg("❌ Cannot connect to backend. Make sure it is running."))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleScrape = async () => {
    setScraping(true);
    setMsg("⏳ Scraping books... please wait 1-2 minutes.");
    try {
      const res = await api.scrapeBooks(2);
      setMsg(`✅ Scraped ${res.scraped} books, saved ${res.saved} new ones.`);
      load();
    } catch {
      setMsg("❌ Scraping failed. Check backend logs.");
    } finally {
      setScraping(false);
    }
  };

  const filtered = books.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    (b.genre || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">📚 Book Library</h1>
        <p className="text-gray-400">AI-powered book intelligence platform</p>
      </div>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input type="text" placeholder="Search books..."
          value={search} onChange={(e) => setSearch(e.target.value)}
          className="flex-1 bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500" />
        <button onClick={handleScrape} disabled={scraping}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-medium px-5 py-2.5 rounded-lg flex items-center gap-2">
          {scraping ? "⟳ Scraping..." : "🔍 Scrape Books"}
        </button>
        <Link to="/qa" className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-lg text-center">
          💬 Ask AI
        </Link>
      </div>
      {msg && (
        <div className="mb-5 bg-gray-800 border border-gray-600 text-gray-200 rounded-lg px-4 py-3 text-sm">
          {msg}
        </div>
      )}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {[...Array(10)].map((_, i) => <div key={i} className="bg-gray-800 rounded-xl h-64 animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">📚</p>
          <p className="text-gray-400 text-lg">No books yet.</p>
          <p className="text-gray-500 text-sm mt-2">Click "Scrape Books" to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map((book) => <BookCard key={book.id} book={book} />)}
        </div>
      )}
    </div>
  );
}