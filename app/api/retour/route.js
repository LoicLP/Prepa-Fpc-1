import { NextResponse } from 'next/server'
import { getTransporter, sendEmail } from '@/lib/email'
import { utilisateurConnecte } from '@/lib/acces'

// Pop-up « Votre avis sur la plateforme » du tableau de bord : note, bug éventuel, idées d'amélioration.
// L'identité vient de la session (jeton joint par la page), pas d'un e-mail envoyé par le navigateur.

const allowedOrigins = [
  'https://prepa-fpc.fr',
  'https://www.prepa-fpc.fr',
  ...(process.env.NODE_ENV === 'development' ? ['http://localhost:3000'] : [])
]

const NOTES = { 1: 'Décevante', 2: 'Moyenne', 3: 'Correcte', 4: 'Bien', 5: 'Excellente' }
const NIVEAUX = { facile: 'Trop faciles', adapte: 'Adaptés', difficile: 'Trop difficiles' }
const BUGS = { non: 'Non, tout marche', quelques: 'Quelques bugs', beaucoup: 'Beaucoup de bugs' }
const DUREE_ESSAI_MS = 7 * 24 * 60 * 60 * 1000

const envoisParCompte = new Map()

function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')
}

function bloc(titre, contenu) {
  return `
    <p style="margin: 16px 0 8px;"><strong>${titre}</strong></p>
    <div style="white-space: pre-wrap; color: #334155; line-height: 1.6; background: white; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0;">${escapeHtml(contenu)}</div>`
}

export async function POST(request) {
  try {
    const origin = request.headers.get('origin')
    if (origin && !allowedOrigins.includes(origin)) {
      return NextResponse.json({ error: 'Origine non autorisée.' }, { status: 403 })
    }

    const session = await utilisateurConnecte(request)
    if (session.erreur) return session.erreur
    const { user, supabase } = session

    const { note, niveau, bug, bugTexte, idee } = await request.json()
    const texteBug = typeof bugTexte === 'string' ? bugTexte.trim() : ''
    const texteIdee = typeof idee === 'string' ? idee.trim() : ''

    if (note != null && !(Number.isInteger(note) && note >= 1 && note <= 5)) {
      return NextResponse.json({ error: 'Note invalide.' }, { status: 400 })
    }
    if ((bug != null && !BUGS[bug]) || (niveau != null && !NIVEAUX[niveau])) {
      return NextResponse.json({ error: 'Réponse invalide.' }, { status: 400 })
    }
    const aDesBugs = bug === 'quelques' || bug === 'beaucoup'
    if (texteBug.length > 3000 || texteIdee.length > 3000) {
      return NextResponse.json({ error: 'Texte trop long (3000 caractères maximum).' }, { status: 400 })
    }
    if (note == null && niveau == null && bug == null && !texteBug && !texteIdee) {
      return NextResponse.json({ error: 'Répondez à au moins une question.' }, { status: 400 })
    }

    // 3 envois par compte toutes les 10 minutes
    const maintenant = Date.now()
    const recents = (envoisParCompte.get(user.id) || []).filter(t => maintenant - t < 10 * 60 * 1000)
    if (recents.length >= 3) {
      return NextResponse.json({ error: 'Vous avez déjà envoyé plusieurs retours. Réessayez dans quelques minutes.' }, { status: 429 })
    }
    recents.push(maintenant)
    envoisParCompte.set(user.id, recents)

    if (!getTransporter()) {
      return NextResponse.json({ error: 'Configuration email manquante.' }, { status: 500 })
    }

    // Contexte pour la lecture : statut du compte et nombre d'exercices faits
    const [{ data: abonnement }, { count: nbExercices }] = await Promise.all([
      supabase.from('subscriptions').select('plan, current_period_end').eq('user_id', user.id).eq('status', 'active').maybeSingle(),
      supabase.from('historique').select('id', { count: 'exact', head: true }).eq('user_id', user.id)
    ])
    const inscrit = new Date(user.created_at)
    let statut
    if (abonnement && new Date(abonnement.current_period_end) > new Date()) {
      statut = `Premium ${abonnement.plan === 'monthly' ? 'mensuel' : 'annuel'}`
    } else {
      const reste = DUREE_ESSAI_MS - (maintenant - inscrit.getTime())
      statut = reste > 0 ? `Essai en cours (${Math.ceil(reste / 86400000)} j restant${reste > 86400000 ? 's' : ''})` : 'Essai terminé, non abonné'
    }
    const prenom = user.user_metadata?.first_name || user.user_metadata?.full_name?.split(' ')[0] || ''

    const sujet = [
      bug === 'beaucoup' ? '🐛🐛 Beaucoup de bugs' : bug === 'quelques' ? '🐛 Quelques bugs' : null,
      'Retour plateforme',
      note ? `${note}/5` : null
    ].filter(Boolean).join(' · ')

    let erreurEnvoi = null
    await sendEmail({
      fromLabel: 'Prépa FPC - Retours',
      to: 'support@prepa-fpc.fr',
      replyTo: user.email || undefined,
      subject: sujet,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #0f172a; color: white; padding: 20px; border-radius: 12px 12px 0 0;">
            <h2 style="margin: 0;">Retour sur la plateforme</h2>
          </div>
          <div style="background: #f8fafc; padding: 24px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 12px 12px;">
            <p style="margin: 0 0 6px;"><strong>Utilisateur :</strong> ${escapeHtml(prenom ? `${prenom} (${user.email})` : user.email || 'inconnu')}</p>
            <p style="margin: 0 0 6px;"><strong>Statut :</strong> ${escapeHtml(statut)}</p>
            <p style="margin: 0 0 6px;"><strong>Inscrit le :</strong> ${inscrit.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p style="margin: 0 0 16px;"><strong>Exercices faits :</strong> ${nbExercices ?? '?'}</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
            <p style="margin: 0 0 6px;"><strong>Note de la plateforme :</strong> ${note ? `${'★'.repeat(note)}${'☆'.repeat(5 - note)} ${note}/5 (${NOTES[note]})` : '<span style="color: #94a3b8;">non donnée</span>'}</p>
            <p style="margin: 0 0 6px;"><strong>Niveau des exercices :</strong> ${niveau ? NIVEAUX[niveau] : '<span style="color: #94a3b8;">non répondu</span>'}</p>
            <p style="margin: 0;"><strong>Bugs rencontrés :</strong> ${aDesBugs ? `<span style="color: #dc2626; font-weight: bold;">${BUGS[bug]}</span>` : bug ? BUGS[bug] : '<span style="color: #94a3b8;">non répondu</span>'}</p>
            ${texteBug ? bloc('Description du bug :', texteBug) : ''}
            ${texteIdee ? bloc('Améliorations souhaitées :', texteIdee) : ''}
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">Envoyé depuis la pop-up du tableau de bord Prépa FPC. Répondre à ce message écrit directement à l'utilisateur.</p>
          </div>
        </div>
      `
    }).catch(e => { erreurEnvoi = e })

    if (erreurEnvoi) {
      console.error('Retour email error:', erreurEnvoi)
      return NextResponse.json({ error: 'L\'envoi a échoué. Réessayez dans quelques instants.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('Retour API error:', err)
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 500 })
  }
}
