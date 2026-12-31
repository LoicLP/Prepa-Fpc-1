'use client'
// Image de couverture d'un article, servie à la bonne taille et en WebP.
// Si l'optimisation échoue (quota Vercel dépassé, image hébergée ailleurs que sur
// Supabase), on affiche le fichier d'origine plutôt qu'une image cassée.
import { useState } from 'react'
import Image from 'next/image'

const HOTE_OPTIMISE = 'https://yznteuutupennrkseylv.supabase.co/'

export default function Couverture({ src, alt, ...props }) {
  const [echec, setEchec] = useState(false)
  return <Image src={src} alt={alt} unoptimized={echec || !src.startsWith(HOTE_OPTIMISE)} onError={() => setEchec(true)} {...props} />
}
