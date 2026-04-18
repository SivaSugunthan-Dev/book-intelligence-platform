import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "../api";

export default function BookDetail() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getBook(id), api.getRecommendations(id)])
      .then(([b, r]) => { setBook(b); setRecs(r); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="h-8 bg-gray-700 rounded w-1/2 mb-6 animate-pulse" />
      <div className="h-4 bg-gray-700 rounded w-full mb-2 animate-pulse" />
    </div>
  );

  if (!book) return <div className="text-center py-20 text-gray-400">Book not found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/" className="text-indigo-400 hover:text-indigo-300 text-sm mb-6 inline-block">
        ← Back to Library
      </Link>
      <div className="bg-gray-800 rounded-2xl p-6 md:p-8 mb-8">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            {book.cover_image ? (
              <img src={book.cover_image} alt={book.title}
                className="w-40 h-56 object-cover rounded-xl shadow-2xl" />
            ) : (
              <div className="w-40 h-56 bg-gradient-to-br from-indigo-800 to-purple-900 rounded-xl flex items-center justify-center">
                <span className="text-6xl">📖</span>
              </div>
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white mb-2">{book.title}</h1>
            <div className="flex flex-wrap gap-2 mb-4">
              {book.rating > 0 && (
                <span className="bg-amber-900 text-amber-200 text-xs px-3 py-1 rounded-full">
                  ⭐ {book.rating}/5
                </span>
              )}
              {book.genre && (
                <span className="bg-indigo-900 text-indigo-200 text-xs px-3 py-1 rounded-full">
                  {book.genre}
                </span>
              )}
              {book.sentiment && (
                <span className="bg-emerald-900 text-emerald-200 text-xs px-3 py-1 rounded-full">
                  Tone: {book.sentiment}
                </span>
              )}
            </div>
            {book.book_url && (
              <a href={book.book_url} target="_blank" rel="noreferrer"
                className="text-sm text-indigo-400 hover:text-indigo-300">
                🔗 View source
              </a>
            )}
          </div>
        </div>
        {book.summary && (
          <div className="mt-6 bg-indigo-900/30 border border-indigo-700/50 rounded-xl p-4">
            <h3 className="text-indigo-300 font-semibold mb-2">🤖 AI Summary</h3>
            <p className="text-gray-200 text-sm leading-relaxed">{book.summary}</p>
          </div>
        )}
        {book.description && (
          <div className="mt-4">
            <h3 className="text-gray-300 font-semibold mb-2">Description</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{book.description}</p>
          </div>
        )}
      </div>
      {recs.length > 0 && (
        <div>
          <h2 className="text-xl font-bold text-white mb-4">📚 You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {recs.map((rec) => (
              <Link key={rec.id} to={`/books/${rec.id}`}>
                <div className="bg-gray-800 rounded-xl p-4 hover:ring-2 hover:ring-indigo-500 transition-all">
                  <p className="font-medium text-white text-sm line-clamp-2 mb-1">{rec.title}</p>
                  {rec.genre && <span className="text-indigo-400 text-xs">{rec.genre.split(",")[0]}</span>}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}