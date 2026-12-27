'use client'
// Parties de l'article qui dépendent du visiteur : compteur de vues, votes et
// appel à l'inscription. Tout le reste est rendu par le serveur.
import { useState, useEffect } from 'react'
import { supabase } from '../../../../lib/supabase'

export function CompteurVue({ slug }) {
  useEffect(() => {
    supabase.rpc('compter_vue_article', { p_slug: slug }).then(() => {})
  }, [slug])
  return null
}

export function Votes({ slug }) {
  const [vote, setVote] = useState(null)

  useEffect(() => {
    const saved = localStorage.getItem(`vote-${slug}`)
    if (saved) setVote(saved)
  }, [slug])

  async function handleVote(type) {
    if (vote) return
    setVote(type)
    localStorage.setItem(`vote-${slug}`, type)
    await supabase.rpc('voter_article', { p_slug: slug, p_vote: type })
  }

  return (
    <div className="mt-12 flex items-start gap-3">
      <button onClick={() => handleVote('like')} disabled={!!vote} className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition cursor-pointer ${vote === 'like' ? 'bg-emerald-500/10 text-emerald-600 ring-2 ring-emerald-500/40' : vote ? 'bg-black/[0.03] text-black/20 ring-1 ring-black/[0.06]' : 'bg-white text-black/70 ring-1 ring-black/10 hover:bg-emerald-500/10 hover:text-emerald-600'}`}>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>
      </button>
      <button onClick={() => handleVote('dislike')} disabled={!!vote} className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm transition cursor-pointer ${vote === 'dislike' ? 'bg-red-500/10 text-red-600 ring-2 ring-red-500/40' : vote ? 'bg-black/[0.03] text-black/20 ring-1 ring-black/[0.06]' : 'bg-white text-black/70 ring-1 ring-black/10 hover:bg-red-500/10 hover:text-red-600'}`}>
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/><path d="M17 2h3a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-3"/></svg>
      </button>
    </div>
  )
}

export function AppelInscription() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUser(session?.user || null))
  }, [])

  if (user) return null

  return (
    <div className="relative overflow-hidden mt-14 bg-[#0d0d0d] rounded-[28px] p-10 text-center">
      <div aria-hidden="true" className="absolute -top-16 -right-16 w-64 h-48 bg-red-500/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="relative">
        <h3 className="text-2xl font-extrabold tracking-tight text-white mb-3">Prêt à vous entraîner&nbsp;?</h3>
        <p className="text-white/55 font-medium mb-7">Rejoignez Prépa FPC et commencez vos révisions dès maintenant.</p>
        <a href="/auth?mode=signup" className="btn-shine inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold px-8 py-4 rounded-full transition shadow-lg shadow-red-600/25 group">
          Inscrivez-vous dès maintenant
          <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7 7 7-7 7"/></svg>
        </a>
      </div>
    </div>
  )
}
