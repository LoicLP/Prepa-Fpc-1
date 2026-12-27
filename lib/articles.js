// Lecture des articles du blog côté serveur : le texte complet part dans la
// page envoyée, lisible par Google et par les IA sans exécuter de JavaScript.
import { cache } from 'react'
import { createClient } from '@supabase/supabase-js'

// no-store : toujours la dernière version enregistrée dans /admin, jamais une
// copie gardée en mémoire par Next.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  {
    auth: { persistSession: false },
    global: { fetch: (url, options) => fetch(url, { ...options, cache: 'no-store' }) },
  }
)

// Une panne Supabase lève une erreur (500, Google repasse plus tard) au lieu
// de passer pour un article supprimé (404, Google le retire).
function verifier({ data, error }) {
  if (error) throw new Error(`Lecture des articles : ${error.message}`)
  return data
}

// cache() : les métadonnées et la page partagent la même lecture.
export const lireArticle = cache(async (slug) => verifier(
  await supabase.from('articles').select('*').eq('slug', slug).eq('published', true).maybeSingle()
))

export async function listerArticles() {
  return verifier(await supabase
    .from('articles')
    .select('id, title, slug, excerpt, category, category_color, date, reading_time, image_url, views')
    .eq('published', true)
    .order('date', { ascending: false })) || []
}

// Certains articles ont été collés avec toute leur page HTML autour
// (<!DOCTYPE>, <head>, <title>…) : on ne garde que le corps.
export function contenuArticle(html) {
  return (html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<head[\s>][\s\S]*?<\/head>/gi, '')
    .replace(/<!doctype[^>]*>/gi, '')
    .replace(/<\/?(?:html|body)(?:\s[^>]*)?>/gi, '')
    .trim()
}
