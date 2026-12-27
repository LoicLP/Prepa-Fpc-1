export default function ArticleIntrouvable() {
  return (
    <section className="min-h-screen flex items-center justify-center px-5 pt-[96px] pb-16">
      <div className="text-center max-w-lg">
        <p className="text-[7rem] sm:text-[9rem] font-extrabold tracking-[-0.05em] leading-none mb-4 select-none">4<span className="text-red-600">0</span>4</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">Article introuvable</h1>
        <p className="text-black/50 font-medium mb-9">Cet article n&apos;existe pas ou a été supprimé.</p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <a href="/blog" className="inline-flex items-center gap-2 bg-[#0d0d0d] hover:bg-black/85 text-white font-bold px-6 py-3.5 rounded-full transition">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7"/></svg>
            Retour au blog
          </a>
          <a href="/" className="inline-flex items-center font-bold px-6 py-3.5 rounded-full ring-1 ring-black/10 hover:bg-black/5 transition">Accueil</a>
        </div>
      </div>
    </section>
  )
}
