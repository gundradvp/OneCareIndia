import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import { BLOG_POSTS } from '../data/blogsCatalog';
import { BlogIllustration } from '../components/BlogIllustration';

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((b) => b.slug === slug) ?? BLOG_POSTS[0];

  return (
    <div className="max-w-3xl mx-auto space-y-6 pb-12">
      <Link to="/blogs" className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline">
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to All Blogs
      </Link>

      <article className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <BlogIllustration theme={post.theme} category={post.category} />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {post.publishedAt}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">{post.title}</h1>
            <p className="text-sm text-slate-600">{post.excerpt}</p>
          </div>

          <div className="space-y-5">
            {post.sections.map((sec) => (
              <section key={sec.heading} className="space-y-1.5">
                <h2 className="text-base font-bold text-sky-700">{sec.heading}</h2>
                <p className="text-sm text-slate-700 leading-relaxed">{sec.body}</p>
              </section>
            ))}
          </div>

          <div className="rounded-xl bg-sky-50 border border-sky-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-slate-900">Need help planning your care in India?</p>
              <p className="text-xs text-slate-600">Request a free tele-consultation with our verified partner hospitals.</p>
            </div>
            <Link
              to="/enquiry"
              className="shrink-0 px-4 py-2 rounded-xl bg-sky-500 text-white text-xs font-semibold hover:bg-sky-600 text-center"
            >
              Book Free Consultation
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
