// lib/prompts/themes-redaction.js
// ============================================================
// THÈME DE RÉDACTION TIRÉ AU SORT PAR LE SERVEUR
// Avant : l'IA choisissait seule son thème et retombait toujours sur les mêmes (un candidat
// a eu l'alcool à 6 examens blancs de suite). Maintenant on lui impose le thème : un thème
// déjà vu par le candidat ne revient qu'une fois tous les autres passés.
// ============================================================

// motif : reconnaît le thème dans les titres déjà enregistrés dans l'historique
export const THEMES_REDACTION = [
  { id: 'alcool', nom: 'Alcool et addictions', motif: /alcool|dry january|binge|toxicoman|drogue|cannabis/i, angles: ['les représentations favorables de l\'alcool dans la société', 'la consommation des jeunes', 'le Dry January et les campagnes de prévention', 'l\'alcool pendant la grossesse', 'l\'accompagnement d\'une personne dépendante'] },
  { id: 'obesite', nom: 'Obésité et alimentation', motif: /ob[ée]sit|aliment|nutrition|malbouffe|diab[èe]te/i, angles: ['l\'obésité infantile', 'les produits ultra-transformés', 'les fruits et légumes chez les jeunes', 'les nouveaux médicaments contre l\'obésité', 'la dénutrition'] },
  { id: 'tabac', nom: 'Tabac et vapotage', motif: /tabac|vapot|puff|cigarette|nicotin/i, angles: ['les cigarettes électroniques jetables', 'le sevrage tabagique', 'le tabagisme passif', 'les espaces sans tabac'] },
  { id: 'cancer', nom: 'Cancer et prévention', motif: /cancer/i, angles: ['les facteurs de risque évitables', 'le dépistage organisé', 'l\'exposition au soleil', 'la vie quotidienne pendant et après la maladie'] },
  { id: 'sommeil', nom: 'Sommeil et santé', motif: /sommeil/i, angles: ['le sommeil des adolescents', 'le travail de nuit des soignants', 'le sommeil et le risque cardiovasculaire', 'l\'usage des somnifères'] },
  { id: 'vaccination', nom: 'Vaccination et prévention sanitaire', motif: /vaccin/i, angles: ['l\'hésitation vaccinale', 'la vaccination des soignants', 'le retour de maladies évitables', 'la vaccination des personnes fragiles'] },
  { id: 'sante_mentale', nom: 'Santé mentale et suicide', motif: /sant[ée] mentale|suicid|mal-[êe]tre|d[ée]press|anxi[ée]t/i, angles: ['le mal-être adolescent', 'la dépression chez les personnes âgées', 'la stigmatisation des troubles psychiques', 'la prévention du suicide', 'la santé mentale des étudiants'] },
  { id: 'ecrans', nom: 'Réseaux sociaux et écrans', motif: /r[ée]seaux sociaux|[ée]cran|cyber/i, angles: ['les écrans chez les jeunes enfants', 'le cyberharcèlement', 'l\'image de soi sur les réseaux sociaux', 'l\'interdiction du téléphone à l\'école'] },
  { id: 'communication', nom: 'Outils numériques et communication', motif: /ntic|outils? (num[ée]rique|de communication)|t[ée]l[ée]phone|smartphone|t[ée]l[ée]consult|intelligence artificielle|communication num/i, angles: ['le paradoxe d\'une société hyperconnectée mais isolée', 'la téléconsultation', 'le téléphone portable au travail', 'la fracture numérique et l\'accès aux droits'] },
  { id: 'desinformation', nom: 'Fake news et désinformation', motif: /fake|d[ée]sinformation|infox/i, angles: ['les fausses informations en santé', 'les conseils santé des influenceurs', 'l\'autodiagnostic sur internet', 'la confiance envers les soignants'] },
  { id: 'personnes_agees', nom: 'Personnes âgées et vieillissement', motif: /personnes? [âa]g|vieilli|senior|isolement|s[ée]dentar|chute/i, angles: ['l\'isolement social', 'la sédentarité et les chutes', 'le maintien à domicile', 'les seniors au volant', 'l\'adaptation des villes au vieillissement'] },
  { id: 'handicap', nom: 'Handicap et inclusion', motif: /handicap/i, angles: ['l\'image du handicap après les Jeux paralympiques', 'l\'accès aux soins des personnes handicapées', 'l\'école inclusive', 'l\'accessibilité des lieux publics', 'le handicap invisible'] },
  { id: 'precarite', nom: 'Précarité et inégalités sociales', motif: /pr[ée]carit|in[ée]galit|d[ée]sert|acc[èe]s aux soins|pauvret/i, angles: ['le renoncement aux soins', 'les déserts médicaux', 'la précarité étudiante', 'le logement insalubre', 'la précarité menstruelle'] },
  { id: 'aidants', nom: 'Aidants familiaux', motif: /aidant/i, angles: ['l\'épuisement des aidants', 'les jeunes aidants', 'concilier travail et aide à un proche', 'le droit au répit'] },
  { id: 'environnement', nom: 'Réchauffement climatique et pollution', motif: /climat|pollution|environnement et sant|canicule|qualit[ée] de l'air|espaces? verts?/i, angles: ['les canicules et la santé', 'la pollution de l\'air', 'les espaces verts en ville', 'les déchets de soins et l\'hôpital écoresponsable', 'la pollution des océans'] },
  { id: 'perturbateurs', nom: 'Perturbateurs endocriniens', motif: /perturbateur/i, angles: ['l\'exposition des nourrissons', 'les cosmétiques et produits du quotidien', 'les emballages alimentaires', 'la fertilité'] },
  { id: 'travail', nom: 'Travail et santé', motif: /au travail|burn|[ée]puisement professionnel|travail et sant/i, angles: ['« le travail, c\'est la santé »', 'l\'épuisement professionnel des soignants', 'le télétravail', 'les troubles musculo-squelettiques', 'l\'attractivité du métier d\'infirmier'] },
  { id: 'maltraitance', nom: 'Maltraitance et bientraitance', motif: /maltrait|violence|bientrait/i, angles: ['la bientraitance en établissement', 'le repérage de l\'enfance en danger', 'les violences conjugales', 'la maltraitance ordinaire dans les soins', 'les violences envers les soignants'] },
  { id: 'illettrisme', nom: 'Illettrisme et accès à la santé', motif: /illettr/i, angles: ['comprendre une ordonnance', 'l\'illettrisme au travail', 'les démarches administratives', 'la honte et le repérage par les soignants'] },
  { id: 'droits_patients', nom: 'Droits des patients et éthique', motif: /droits? des patients|[ée]thique|fin de vie|consentement|leonetti|directives? anticip|secret/i, angles: ['le consentement aux soins', 'la fin de vie et les directives anticipées', 'le secret professionnel', 'le don d\'organes', 'la personne de confiance'] }
]

const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)]

// Un titre peut toucher plusieurs thèmes : on garde celui qui est cité en premier.
export function themeDuTitre(titre) {
  let meilleur = null
  let position = Infinity
  for (const theme of THEMES_REDACTION) {
    const p = String(titre || '').search(theme.motif)
    if (p !== -1 && p < position) { meilleur = theme.id; position = p }
  }
  return meilleur
}

// Lignes de l'historique (de la plus récente à la plus ancienne) -> titres des sujets de rédaction.
// Un examen blanc est enregistré sous la forme « Examen blanc — titre maths + titre rédaction ».
export function titresRedaction(lignes) {
  return (lignes || []).map(({ type, label }) => {
    if (type !== 'Examen') return label
    const i = String(label || '').lastIndexOf(' + ')
    return i === -1 ? '' : label.slice(i + 3)
  }).filter(Boolean)
}

// titres : sujets déjà faits ; recents : identifiants des derniers thèmes affichés, même abandonnés.
export function choisirTheme(titres = [], recents = []) {
  const vus = [...recents, ...titres.map(themeDuTitre).filter(Boolean)]
  const jamaisVus = THEMES_REDACTION.filter(t => !vus.includes(t.id))
  // Tout a déjà été vu : on reprend parmi les 5 thèmes vus il y a le plus longtemps.
  const theme = jamaisVus.length > 0
    ? auHasard(jamaisVus)
    : auHasard([...THEMES_REDACTION].sort((a, b) => vus.indexOf(b.id) - vus.indexOf(a.id)).slice(0, 5))
  return { theme, angle: auHasard(theme.angles), dejaFaits: titres.filter(t => themeDuTitre(t) === theme.id).slice(0, 10) }
}

export function consigneTheme({ theme, angle, dejaFaits }) {
  return `## THÈME IMPOSÉ
- Thème : ${theme.nom}
- Angle : ${angle}
Traite UNIQUEMENT ce thème, sous cet angle. Les sujets d'annales cités plus haut servent de modèle pour la forme, pas pour le choix du thème.
Dans le champ "theme" du JSON, écris : "${theme.nom} - " suivi de l'angle en quelques mots.${dejaFaits.length > 0 ? `
Ce candidat a déjà travaillé ce thème avec les sujets suivants, propose un sujet nettement différent :
${dejaFaits.map(t => `- ${t}`).join('\n')}` : ''}`
}
