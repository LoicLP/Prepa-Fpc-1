import { notFound } from 'next/navigation'
import { lireArticle, contenuArticle } from '../../../../lib/articles'
import { CompteurVue, Votes, AppelInscription } from './interactions'
import Couverture from '../couverture'

const colorMap = {
  blue: { bg: 'from-blue-50 to-indigo-50', text: 'text-blue-600', pill: 'bg-blue-600/10', icon: 'text-blue-200' },
  amber: { bg: 'from-amber-50 to-orange-50', text: 'text-amber-600', pill: 'bg-amber-600/10', icon: 'text-amber-200' },
  emerald: { bg: 'from-emerald-50 to-green-50', text: 'text-emerald-600', pill: 'bg-emerald-600/10', icon: 'text-emerald-200' },
  purple: { bg: 'from-purple-50 to-fuchsia-50', text: 'text-purple-600', pill: 'bg-purple-600/10', icon: 'text-purple-200' },
  rose: { bg: 'from-rose-50 to-pink-50', text: 'text-rose-600', pill: 'bg-rose-600/10', icon: 'text-rose-200' },
  red: { bg: 'from-red-50 to-rose-50', text: 'text-red-600', pill: 'bg-red-600/10', icon: 'text-red-200' }
}

export default async function ArticlePage({ params }) {
  const { slug } = await params
  const article = await lireArticle(slug)
  if (!article) notFound()

  const colors = colorMap[article.category_color] || colorMap.blue

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.date,
    author: { '@type': 'Organization', name: 'Prépa FPC', url: 'https://www.prepa-fpc.fr' },
    publisher: { '@type': 'Organization', name: 'Prépa FPC', url: 'https://www.prepa-fpc.fr' },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://www.prepa-fpc.fr/blog/${article.slug}` },
    ...(article.image_url && { image: article.image_url }),
  }

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-6 pt-[110px] md:pt-[140px] pb-16 sm:pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <CompteurVue slug={article.slug} />
      <a href="/blog" className="inline-flex items-center gap-2 text-sm font-bold text-black/45 hover:text-red-600 transition mb-9">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7"/></svg> Retour au blog
      </a>

      <div className="mb-10">
        <span className={`${colors.text} ${colors.pill} inline-block font-extrabold text-[11px] uppercase tracking-wider mb-4 px-2.5 py-1 rounded-full`}>{article.category}</span>
        <h1 className="text-3xl sm:text-[2.6rem] font-extrabold tracking-[-0.03em] leading-[1.12] mb-5">{article.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-sm text-black/45 font-semibold">
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            {new Date(article.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            {article.reading_time}
          </span>
          <span className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            {article.views || 0} vue{(article.views || 0) > 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {article.image_url ? (
        <Couverture src={article.image_url} alt={article.title} width={768} height={320} sizes="(min-width: 768px) 720px, 100vw" preload className="w-full h-64 sm:h-80 object-cover rounded-[28px] mb-12 ring-1 ring-black/[0.06]" />
      ) : (
        <div className={`h-64 sm:h-80 bg-gradient-to-br ${colors.bg} rounded-[28px] flex items-center justify-center mb-12 ring-1 ring-black/[0.06]`}>
          <svg className={`w-20 h-20 ${colors.icon}`} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
        </div>
      )}

      <div className={`max-w-none
        [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:tracking-tight [&_h2]:mt-12 [&_h2]:mb-5 [&_h2]:pb-3 [&_h2]:border-b [&_h2]:border-black/[0.08]
        [&_h3]:text-lg [&_h3]:font-bold [&_h3]:mt-8 [&_h3]:mb-3
        [&_p]:text-black/60 [&_p]:font-medium [&_p]:leading-relaxed [&_p]:mb-5
        [&_hr]:my-10 [&_hr]:border-black/[0.08]
        [&_ul]:my-6 [&_ul]:space-y-2 [&_ul]:list-none [&_ul]:pl-0
        [&_li]:relative [&_li]:pl-7 [&_li]:text-black/60 [&_li]:font-medium [&_li]:leading-relaxed [&_li]:before:content-['▸'] [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:text-red-400 [&_li]:before:font-bold
        [&_blockquote]:border-l-4 [&_blockquote]:border-red-300 [&_blockquote]:bg-red-50/50 [&_blockquote]:rounded-r-xl [&_blockquote]:pl-6 [&_blockquote]:pr-6 [&_blockquote]:py-4 [&_blockquote]:my-6 [&_blockquote]:italic [&_blockquote]:text-black/70 [&_blockquote_p]:mb-0 [&_blockquote_p]:text-black/70
        [&_mark]:bg-red-100 [&_mark]:text-inherit [&_mark]:px-1 [&_mark]:py-0.5 [&_mark]:rounded
        [&_a]:text-red-600 [&_a]:font-bold [&_a]:underline [&_a]:decoration-red-200 [&_a]:underline-offset-2 hover:[&_a]:decoration-red-400 [&_a]:transition
        [&_strong]:text-black/80
      `} dangerouslySetInnerHTML={{__html: contenuArticle(article.content)}}></div>

      <Votes slug={article.slug} />
      <AppelInscription />
    </article>
  )
}
