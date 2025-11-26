'use client';

import { useState } from 'react';

export default function Home() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-900 text-white">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex flex-col gap-8">
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
          NYC City Bike Analyst
        </h1>

        <form onSubmit={handleSubmit} className="w-full max-w-2xl flex gap-4">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a question about NYC bike trips..."
            className="flex-1 p-4 rounded-lg bg-gray-800 border border-gray-700 focus:outline-none focus:border-blue-500 transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-bold transition-colors disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Ask'}
          </button>
        </form>

        {error && (
          <div className="w-full max-w-2xl p-4 bg-red-900/50 border border-red-700 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {result && (
          <div className="w-full max-w-4xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="p-4 bg-gray-800/50 rounded-lg border border-gray-700">
              <h3 className="text-sm text-gray-400 mb-2">Generated SQL:</h3>
              <code className="block bg-black/30 p-2 rounded text-green-400 text-xs overflow-x-auto">
                {result.sql}
              </code>
            </div>

            <div className="overflow-x-auto rounded-lg border border-gray-700">
              <table className="w-full text-left text-sm text-gray-300">
                <thead className="bg-gray-800 text-xs uppercase text-gray-400">
                  <tr>
                    {result.answer.length > 0 && Object.keys(result.answer[0]).map((key) => (
                      <th key={key} className="px-6 py-3">{key}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.answer.map((row, i) => (
                    <tr key={i} className="border-b border-gray-700 bg-gray-900 hover:bg-gray-800">
                      {Object.values(row).map((val, j) => (
                        <td key={j} className="px-6 py-4 font-medium whitespace-nowrap">
                          {val}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {result.answer.length === 0 && (
                <div className="p-8 text-center text-gray-500">No results found</div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
