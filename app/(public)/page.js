import Accueil from './accueil'

// L'accueil a son propre titre : celui de app/layout.js sert aussi au tableau de bord
// et aux exercices, où « essai gratuit » n'aurait pas de sens.
const title = "Prépa concours infirmier FPC : essai gratuit de 7 jours"
const description = "Préparez le concours infirmier FPC en ligne : calculs de doses, rédaction, culture sanitaire et oral. 7 jours d'essai gratuit, sans carte bancaire."

export const metadata = {
  title: { absolute: title },
  description,
  openGraph: {
    type: 'website',
    locale: 'fr_FR',
    url: 'https://www.prepa-fpc.fr',
    siteName: 'Prépa FPC',
    title,
    description,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Prépa FPC - Préparation concours infirmier FPC' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
}

export default function Page() {
  return <Accueil />
}
