import { useState, useRef } from "react";
import { api } from "../api";

const SAMPLES = [
  "What mystery books do you have?",
  "Recommend a book with positive tone",
  "Which books are rated high?",
  "Tell me about adventure books",
];

export default function QAInterface() {
  const [question, setQuestion] = useState("");
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  const ask = async (q) => {
    const text = (q || question).trim();
    if (!text) return;
    setChat((prev) => [...prev, { question: text, answer: null }]);
    setQuestion("");
    setLoading(true);
    try {
      const res = await api.askQuestion(text);
      setChat((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { question: text, ...res };
        return updated;
      });
    } catch {
      setChat((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { question: text, answer: "❌ Failed. Is backend running?", sources: [] };
        return updated;
      });
    } finally {
      setLoading(false);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 flex flex-col h-[calc(100vh-64px)]">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-white">Ask AI About Books</h1>
        <p className="text-gray-400 text-sm mt-1">Powered by RAG pipeline</p>
      </div>
      {chat.length === 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {SAMPLES.map((q) => (
            <button key={q} onClick={() => ask(q)}
              className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm px-3 py-1.5 rounded-lg border border-gray-700">
              {q}
            </button>
          ))}
        </div>
      )}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {chat.map((item, i) => (
          <div key={i} className="space-y-3">
            <div className="flex justify-end">
              <div className="bg-indigo-600 text-white rounded-2xl px-4 py-3 max-w-xs text-sm">
                {item.question}
              </div>
            </div>
            <div className="flex justify-start">
              <div className="bg-gray-800 text-gray-100 rounded-2xl px-4 py-3 max-w-lg text-sm">
                {item.answer === null ? (
                  <span className="text-gray-400">⟳ Thinking...</span>
                ) : (
                  <>
                    <p className="whitespace-pre-wrap">{item.answer}</p>
                    {item.sources?.length > 0 && (
                      <div className="mt-2 pt-2 border-t border-gray-700">
                        <p className="text-gray-500 text-xs mb-1">Sources:</p>
                        {item.sources.map((s, j) => (
                          <span key={j} className="bg-gray-700 text-gray-300 text-xs px-2 py-0.5 rounded-full mr-1">
                            📖 {s.title}
                          </span>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="flex gap-2 bg-gray-800 rounded-xl p-2 border border-gray-700">
        <input type="text" placeholder="Ask about your books..."
          value={question} onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && ask()}
          disabled={loading}
          className="flex-1 bg-transparent text-white outline-none px-2 text-sm placeholder-gray-500" />
        <button onClick={() => ask()} disabled={loading || !question.trim()}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white px-4 py-2 rounded-lg text-sm font-medium">
          Ask
        </button>
      </div>
    </div>
  );
}