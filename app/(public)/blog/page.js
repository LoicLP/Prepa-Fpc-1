import { listerArticles } from '../../../lib/articles'
import ListeArticles from './liste'

// Rendu à chaque visite : un article publié dans /admin apparaît tout de suite.
export const dynamic = 'force-dynamic'

export default async function BlogPage() {
  const articles = await listerArticles()

  return (
    <>
      {/* ===================== EN-TÊTE ===================== */}
      <section className="relative px-5 pt-[110px] md:pt-[150px] pb-4 text-center">
        <div className="relative z-10 max-w-3xl mx-auto">
          <h1 className="text-[2.4rem] sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] leading-[1.08]">
            Toutes les clés pour <span className="surligne">réussir le concours FPC</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-black/55 font-medium leading-relaxed">
            Actualités, conseils et astuces pour réussir au mieux votre sélection d&apos;entrée en IFSI.
          </p>
        </div>
      </section>

      {/* ===================== ARTICLES ===================== */}
      <section className="relative overflow-hidden px-5 pt-10 pb-16 sm:pt-12 sm:pb-24">
        {/* Décorations */}
        <div aria-hidden="true" className="absolute top-32 -left-24 w-80 h-64 bg-red-500/[0.06] rounded-full blur-3xl pointer-events-none"></div>
        <div aria-hidden="true" className="absolute bottom-24 -right-20 w-72 h-56 bg-indigo-500/[0.05] rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative max-w-6xl mx-auto">
          <ListeArticles articles={articles} />
        </div>
      </section>
    </>
  )
}
