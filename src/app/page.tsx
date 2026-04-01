'use client';

import { useState } from 'react';

interface Article {
  title: string;
  author: string;
  time: string;
  url: string;
}

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) return;

    setLoading(true);
    setError('');
    setSearched(true);

    try {
      const res = await fetch(`/api/search?keyword=${encodeURIComponent(keyword)}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || '搜索失败');
      }

      setArticles(data.articles);
    } catch (err) {
      setError(err instanceof Error ? err.message : '搜索失败');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            微信文章标题搜索
          </h1>
          <p className="text-gray-600">
            输入关键词，搜索微信公众号文章标题
          </p>
        </div>

        {/* Search Box */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="flex gap-3">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="输入关键词，如：人工智能、职场、美食..."
              className="flex-1 px-5 py-4 text-lg border border-gray-200 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-blue-600 text-white text-lg font-medium rounded-xl hover:bg-blue-700 disabled:bg-blue-400 transition-colors shadow-sm"
            >
              {loading ? '搜索中...' : '搜索'}
            </button>
          </div>
        </form>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Results */}
        {loading && (
          <div className="text-center py-12 text-gray-500">
            <div className="inline-block animate-spin text-3xl mb-3">⟳</div>
            <p>正在搜索，请稍候...</p>
          </div>
        )}

        {!loading && searched && articles.length === 0 && !error && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-5xl mb-4">🔍</p>
            <p>未找到相关文章</p>
          </div>
        )}

        {!loading && articles.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
              <span className="text-gray-600">
                找到 <span className="font-semibold text-gray-900">{articles.length}</span> 条结果
              </span>
              <span className="text-sm text-gray-400">前10页</span>
            </div>
            <ul className="divide-y divide-gray-50">
              {articles.map((article, index) => (
                <li key={index} className="p-5 hover:bg-gray-50 transition-colors">
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block"
                  >
                    <h3 className="text-lg font-medium text-gray-900 mb-2 hover:text-blue-600 transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="bg-gray-100 px-2 py-1 rounded">
                        {article.author || '未知公号'}
                      </span>
                      <span>{article.time}</span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-gray-400 text-sm mt-10">
          数据来源：搜狗微信搜索
        </p>
      </div>
    </div>
  );
}
