import { listerArticles } from '../lib/articles'

// Rendu à chaque visite : un article publié dans /admin apparaît tout de suite.
export const dynamic = 'force-dynamic'

const siteUrl = 'https://www.prepa-fpc.fr'

export default async function sitemap() {
  const articles = await listerArticles()

  const articleUrls = articles.map((article) => ({
    url: `${siteUrl}/blog/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  // Pas de date sur les pages fixes : annoncer « modifié à l'instant » à chaque
  // lecture pousserait Google à ne plus croire aucune date du sitemap.
  // CGU et mentions légales sont en noindex, donc absentes d'ici.
  return [
    { url: siteUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${siteUrl}/tarifs`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${siteUrl}/blog`, lastModified: articleUrls[0]?.lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/calculs-doses/produit-en-croix`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/calculs-doses/debit-perfusion`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/calculs-doses/conversions-unites`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${siteUrl}/calculs-doses/concentration-pourcentage`, changeFrequency: 'monthly', priority: 0.8 },
    ...articleUrls,
  ]
}
