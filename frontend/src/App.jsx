import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import BookDetail from "./pages/BookDetail";
import QAInterface from "./pages/QAInterface";

function Navbar() {
  const loc = useLocation();
  const linkClass = (path) =>
    `px-4 py-2 rounded-lg font-medium transition-colors ${
      loc.pathname === path
        ? "bg-indigo-600 text-white"
        : "text-gray-300 hover:text-white hover:bg-white/10"
    }`;
  return (
    <nav className="bg-gray-900 border-b border-gray-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">📚</span>
          <span className="text-white font-bold text-lg">BookIntel</span>
        </Link>
        <div className="flex gap-2">
          <Link to="/" className={linkClass("/")}>Dashboard</Link>
          <Link to="/qa" className={linkClass("/qa")}>Ask AI</Link>
        </div>
      </div>
    </nav>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-950 text-gray-100">
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/qa" element={<QAInterface />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}