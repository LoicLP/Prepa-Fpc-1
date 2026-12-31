// Derniers thèmes de rédaction affichés sur cet appareil. L'historique ne contient que les sujets
// corrigés : sans cette liste, un sujet abandonné pourrait revenir aussitôt.
const CLE = 'redaction_themes_recents'

export function lireThemesRecents() {
  try {
    const liste = JSON.parse(localStorage.getItem(CLE) || '[]')
    return Array.isArray(liste) ? liste : []
  } catch { return [] }
}

export function noterTheme(id) {
  if (!id) return
  try { localStorage.setItem(CLE, JSON.stringify([id, ...lireThemesRecents().filter(t => t !== id)].slice(0, 10))) } catch {}
}
