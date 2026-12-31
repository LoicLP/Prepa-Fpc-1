import { NextResponse } from 'next/server'
import { checkRateLimit } from '@/lib/rate-limit'
import { verifierAccesExercices } from '@/lib/acces'
import { BASE_REDACTION, FORMAT_SORTIE_REDACTION } from '@/lib/prompts/base-redaction'
import { THEMES_REDACTION, choisirTheme, consigneTheme, titresRedaction } from '@/lib/prompts/themes-redaction'
import { SYSTEM_CLASSIQUE, PROMPT_CLASSIQUE } from '@/lib/prompts/format-classique'
import { SYSTEM_MINI_TEXTE, PROMPT_MINI_TEXTE } from '@/lib/prompts/format-mini-texte'
import { SYSTEM_DISSERTATIF, PROMPT_DISSERTATIF } from '@/lib/prompts/format-dissertatif'
import { callClaude } from '@/lib/anthropic'

const FORMATS = {
  classique: { system: SYSTEM_CLASSIQUE, prompt: PROMPT_CLASSIQUE },
  mini_texte: { system: SYSTEM_MINI_TEXTE, prompt: PROMPT_MINI_TEXTE },
  dissertatif: { system: SYSTEM_DISSERTATIF, prompt: PROMPT_DISSERTATIF }
}

// Choix aléatoire pondéré du format (60% classique, 25% mini-texte, 15% dissertatif)
function pickRandomFormat() {
  const r = Math.random()
  if (r < 0.60) return 'classique'
  if (r < 0.85) return 'mini_texte'
  return 'dissertatif'
}

export async function POST(request) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 'unknown'
    if (!checkRateLimit(ip)) return NextResponse.json({ error: 'Trop de requêtes. Réessayez dans quelques secondes.' }, { status: 429 })
    // Compte connecté avec essai ou abonnement valide, vérifié ici et pas seulement dans la page
    const acces = await verifierAccesExercices(request)
    if (acces.erreur) return acces.erreur
    if (!checkRateLimit('compte:' + acces.user.id)) return NextResponse.json({ error: 'Trop de requêtes. Réessayez dans quelques secondes.' }, { status: 429 })

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'Clé API manquante.' }, { status: 500 })
    }

    const body = await request.json()
    const { action, sujet, redaction, recents } = body

    // === GÉNÉRER UN SUJET ===
    if (action === 'generer') {
      const formatKey = pickRandomFormat()
      const config = FORMATS[formatKey]

      // Sujets déjà faits, entraînements ET examens blancs. Si la lecture échoue, on tire au sort sans eux.
      const { data: passes } = await acces.supabase.from('historique').select('type, label').eq('user_id', acces.user.id).in('type', ['Rédaction', 'Examen']).order('created_at', { ascending: false }).limit(100)
      const themesRecents = Array.isArray(recents) ? recents.filter(id => THEMES_REDACTION.some(t => t.id === id)).slice(0, 10) : []
      const choix = choisirTheme(titresRedaction(passes), themesRecents)

      const systemInstruction = BASE_REDACTION + '\n\n' + config.system + '\n\n' + consigneTheme(choix)
      const userPrompt = config.prompt + '\n\n' + FORMAT_SORTIE_REDACTION

      const text = await callClaude(systemInstruction, userPrompt, { temperature: 0.9, maxTokens: 8000 })

      let raw
      try {
        raw = JSON.parse(text)
      } catch {
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (!jsonMatch) return NextResponse.json({ error: 'Erreur de format.' }, { status: 500 })
        raw = JSON.parse(jsonMatch[0])
      }

      // Mapper vers le format attendu par le front existant
      const consigne = raw.questions
        ? raw.questions.map((q, i) => `**Question ${q.numero || i + 1}** : ${q.consigne}`).join('\n\n')
        : ''
      const bareme = raw.questions
        ? raw.questions.map(q => `Q${q.numero || ''} : ${q.bareme_indicatif || ''}`).join(' | ')
        : ''

      const sujetData = {
        type: formatKey === 'dissertatif' ? 'dissertation' : 'questions',
        titre: raw.theme || choix.theme.nom,
        source: 'original',
        annee: null,
        texte: raw.texte || '',
        consigne,
        bareme: bareme + (raw.conseil_methodologique ? '\n\nConseil : ' + raw.conseil_methodologique : ''),
        _questions: raw.questions,
        _source_fictive: raw.source_fictive
      }

      return NextResponse.json({ sujet: sujetData, theme_id: choix.theme.id })
    }

    // === CORRIGER UNE RÉDACTION ===
    if (action === 'corriger') {
      if (!sujet || !redaction) {
        return NextResponse.json({ error: 'Sujet et rédaction requis.' }, { status: 400 })
      }

      const systemInstruction = `Tu es un correcteur du concours IFSI FPC pour l'épreuve écrite de sous-admissibilité.
Tu dois corriger la copie d'un candidat (aide-soignant ou auxiliaire de puériculture) de manière détaillée, exigeante mais bienveillante. Le candidat disposait de 30 minutes.`

      const userPrompt = `VOICI LE SUJET (au format JSON) :
${JSON.stringify(sujet, null, 2)}

VOICI LA COPIE DU CANDIDAT :
${redaction}

MISSION D'ÉVALUATION (sur 10 points) :
Analyse la copie en te basant sur ces critères précis :
1. Qualités rédactionnelles et structure (introduction, développement, conclusion).
2. Pertinence du questionnement, de l'analyse et de l'argumentation face au texte.
3. Capacité de projection dans le rôle et les responsabilités du futur métier d'infirmier (IDE).

MISSION ORTHOGRAPHE (Pénalité) :
Repère TOUTES les fautes d'orthographe, de grammaire et de conjugaison.
Règle stricte : Chaque faute entraîne un retrait de 0.25 point sur la note finale.

FORMAT DE SORTIE :
Tu dois répondre UNIQUEMENT au format JSON strict, sans aucun texte avant ou après, en respectant cette structure :

{
  "note_fond": 8.5,
  "note_fond_max": 10,
  "fautes": [
    { "original": "mot avec erreur", "correction": "mot corrigé", "type": "orthographe/grammaire" }
  ],
  "penalite_orthographe": -0.5,
  "note_finale": 8.0,
  "noteMax": 10,
  "appreciation": "Appréciation globale sur la réflexion et la rédaction",
  "points_forts": ["Point fort 1", "Point fort 2"],
  "points_ameliorer": ["Axe d'amélioration 1", "Axe d'amélioration 2"],
  "conseil": "Un conseil pratique et encourageant pour progresser"
}`

      const raw = await callClaude(systemInstruction, userPrompt, { temperature: 0.7, maxTokens: 8000 })
      const jsonMatch = raw.match(/\{[\s\S]*\}/)
      if (!jsonMatch) {
        return NextResponse.json({ error: 'Erreur de format. Réessayez.' }, { status: 500 })
      }
      const correction = JSON.parse(jsonMatch[0])
      const nbFautes = correction.fautes?.length || 0
      const penalite = nbFautes * 0.25
      // Note de fond ramenée sur 10 et bornée : le modèle notait parfois sur un autre total (sur 20) ou
      // au-dessus du maximum, d'où des notes au-dessus de 10/10. Sans note exploitable, on redemande
      // une correction plutôt que d'accorder 10/10 par défaut comme avant.
      const fondMax = Number(correction.note_fond_max) > 0 ? Number(correction.note_fond_max) : 10
      const brute = Number(correction.note_fond ?? correction.note_finale)
      if (!Number.isFinite(brute)) {
        return NextResponse.json({ error: 'Erreur de format. Réessayez.' }, { status: 500 })
      }
      const noteFond = Math.min(10, Math.max(0, brute * 10 / fondMax))
      correction.note_fond = Math.round(noteFond * 10) / 10
      correction.note_fond_max = 10
      correction.penalite_orthographe = -penalite
      correction.note_finale = Math.min(10, Math.max(0, Math.round((noteFond - penalite) * 10) / 10))
      correction.noteMax = 10
      correction.note = correction.note_finale
      return NextResponse.json({ correction })
    }

    return NextResponse.json({ error: 'Action non reconnue.' }, { status: 400 })
  } catch (error) {
    console.error('Server error:', error)
    return NextResponse.json({ error: 'Erreur serveur : ' + error.message }, { status: 500 })
  }
}
