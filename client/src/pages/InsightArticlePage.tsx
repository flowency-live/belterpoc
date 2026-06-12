import { Link, useParams } from "wouter";
import { getArticleBySlug } from "@/data/articlesData";
import { InsightActionBar } from "@/components/insight-widget";

export default function InsightArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = slug ? getArticleBySlug(slug) : undefined;

  if (!article) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Article Not Found</h1>
          <p className="text-slate-600 mb-6">The article you're looking for doesn't exist.</p>
          <Link to="/" className="text-primary-600 hover:underline font-medium">
            ← Back to Insights
          </Link>
        </div>
      </div>
    );
  }

  const articleUrl = typeof window !== "undefined" ? window.location.href : "";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 no-print">
        <div className="max-w-4xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/">
            <img
              src="/belter-logo.svg"
              alt="Belter"
              className="h-9 w-auto hover:opacity-80 transition-opacity"
            />
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-highlight-600 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            All Insights
          </Link>
        </div>
      </header>

      {/* Article */}
      <article className="py-12" data-print-region>
        <div className="max-w-4xl mx-auto px-6">
          {/* Print Header - only visible when printing */}
          <div className="print-header">
            <img
              src="/belter-logo.svg"
              alt="Belter"
              className="print-header__logo"
            />
            <span className="print-header__url">belter.io/insights/{article.slug}</span>
          </div>

          {/* Orange accent line */}
          <div className="w-16 h-1 bg-highlight-500 mb-6 no-print" />

          {/* Meta */}
          <div className="flex items-center gap-3 text-sm text-slate-500 mb-4">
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

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
            {article.title}
          </h1>

          {/* Summary */}
          <p className="text-xl text-slate-600 mb-8 leading-relaxed border-l-4 border-highlight-500 pl-4 bg-gradient-to-r from-highlight-50 to-transparent py-2">
            {article.summary}
          </p>

          {/* Action Bar */}
          <div className="mb-10 no-print">
            <InsightActionBar article={{ slug: article.slug, title: article.title }} />
          </div>

          {/* Body */}
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: article.bodyHtml }}
          />

          {/* Print Footer - only visible when printing */}
          <div className="print-footer">
            <p>
              <strong>BELTER</strong> | belter.io | © {new Date().getFullYear()} All rights reserved
            </p>
            <p style={{ marginTop: "0.25rem" }}>
              This document was generated from: {articleUrl}
            </p>
          </div>
        </div>
      </article>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 no-print">
        <div className="max-w-4xl mx-auto px-6">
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
