import { Link } from "wouter";
import { articles } from "@/data/articlesData";

export default function InsightsPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <Link to="/">
            <img
              src="/belter-logo.svg"
              alt="Belter"
              className="h-10 w-auto hover:opacity-80 transition-opacity"
            />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-gradient text-white py-16 relative overflow-hidden">
        {/* Decorative orange accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-highlight-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-highlight-500/10 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <span className="inline-block px-3 py-1 text-sm font-medium bg-highlight-500 text-white rounded-full mb-4">
            Wisdom Reimagined
          </span>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Insights</h1>
          <p className="text-xl text-blue-100 max-w-2xl">
            Timeless wisdom, reimagined for the modern world. Explore our collection of elaborated nursery rhymes and discover lessons that still resonate today.
          </p>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {articles.map((article) => (
              <Link
                key={article.slug}
                to={`/insights/${article.slug}`}
                className="group bg-white rounded-xl border border-slate-200 overflow-hidden card-hover"
              >
                {/* Orange accent bar */}
                <div className="h-1 bg-gradient-to-r from-highlight-500 to-highlight-400" />

                <div className="p-6">
                  <div className="flex items-center gap-3 text-sm text-slate-500 mb-3">
                    <time dateTime={article.publishedAt}>
                      {new Date(article.publishedAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </time>
                    <span>·</span>
                    <span>{article.readTime}</span>
                  </div>

                  <h2 className="text-xl font-semibold text-slate-900 group-hover:text-primary-600 transition-colors mb-3">
                    {article.title}
                  </h2>

                  <p className="text-slate-600 line-clamp-3">
                    {article.summary}
                  </p>

                  <div className="mt-4 inline-flex items-center gap-2 text-highlight-600 font-medium text-sm group-hover:gap-3 transition-all">
                    Read more
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <img
              src="/belter-logo-white.svg"
              alt="Belter"
              className="h-8 w-auto opacity-80"
            />
            <p className="text-sm">
              © {new Date().getFullYear()} Belter POC. A demonstration of the Insight Widget.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
