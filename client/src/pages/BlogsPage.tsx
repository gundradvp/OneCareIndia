import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, ChevronRight, Search } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogsCatalog';
import { BlogIllustration } from '../components/BlogIllustration';
import { useI18n } from '../lib/i18n';

export function BlogsPage() {
  const { t } = useI18n();
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');

  const categories = Array.from(new Set(BLOG_POSTS.map((b) => b.category)));
  const filtered = BLOG_POSTS.filter((b) => {
    if (category && b.category !== category) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return b.title.toLowerCase().includes(q) || b.excerpt.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-10">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div>
          <h1 className="text-xl font-bold text-sky-600">{t('medicalTravelBlogs')}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Practical, reliable information for patients travelling to India for treatment.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchArticles')}
              className="rounded-lg border border-sky-400 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-sky-400 px-3 py-1.5 text-xs bg-white"
          >
            <option value="">{t('allTopics')}</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((post) => (
          <article
            key={post.slug}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <BlogIllustration theme={post.theme} category={post.category} />
              <div className="p-4 space-y-2">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <Clock className="w-3 h-3" />
                  <span>{post.readTime}</span>
                  <span>•</span>
                  <span>{post.publishedAt}</span>
                </div>
                <h2 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                  {post.title}
                </h2>
                <p className="text-xs text-slate-600 line-clamp-2">{post.excerpt}</p>
              </div>
            </div>
            <div className="px-4 pb-4 pt-1">
              <Link
                to={`/blogs/${post.slug}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
              >
                {t('readMore')} <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
