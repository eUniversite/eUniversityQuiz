import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

// Seed du quiz « PLAN DE VOL ✈️ — L'épreuve finale » pour jeremie@genius.ci :
// 15 questions à difficulté progressive pour raisonner comme un entrepreneur
// (validation marché, MVP, gouvernance, rentabilité, trésorerie, dilution, BFR).
// Usage : JEREMIE_PASSWORD='...' tsx --env-file=../.env src/seed-plan-de-vol.ts
// (JEREMIE_PASSWORD n'est requis que si le compte n'existe pas encore.)

const prisma = new PrismaClient()
const email = (process.env.JEREMIE_EMAIL || 'jeremie@genius.ci').toLowerCase()
const jeremiePassword: string = process.env.JEREMIE_PASSWORD || ''

type Q = [text: string, options: string[], correctIndex: number, durationSec: number, explanation: string]

const TITLE = 'PLAN DE VOL ✈️ · L’épreuve finale'
const DESCRIPTION = '15 questions à difficulté progressive : raisonner comme un entrepreneur, prendre des décisions financières et anticiper les conséquences de ses choix. Niveau 1 Embarquement · Niveau 2 Prise d’altitude · Niveau 3 Zone de turbulences.'

const QUESTIONS: Q[] = [
  // --- NIVEAU 1 — EMBARQUEMENT ---
  ['Qu’est-ce qui distingue principalement une startup d’une entreprise classique ?', ['L’utilisation des nouvelles technologies.', 'L’âge de ses fondateurs.', 'La recherche d’un modèle économique reproductible et capable de passer à grande échelle.', 'Son absence de rentabilité durant les premières années.'], 2, 30, 'Une startup cherche un modèle reproductible et scalable — pas seulement de la technologie.'],
  ['Quelle est la meilleure preuve qu’une idée répond à un véritable besoin commercial ?', ['10 000 mentions « J’aime » sur les réseaux sociaux.', '500 personnes intéressées par le projet.', 'Un investisseur intéressé par le concept.', 'Des clients qui acceptent de payer et reviennent acheter.'], 3, 30, 'Des clients qui paient et reviennent : la meilleure validation de marché.'],
  ['Vous disposez de 500 000 FCFA pour lancer votre activité. Votre marché reste à valider. Quelle dépense privilégier ?', ['La location d’un bureau.', 'La réalisation d’une première offre testable et commercialisable.', 'Le recrutement d’une équipe complète.', 'L’organisation d’une cérémonie de lancement.'], 1, 30, 'Tant que le marché n’est pas validé, on investit dans l’offre testable, pas dans le décor.'],
  ['Un entrepreneur finance son projet grâce aux bénéfices de ses prestations de services. Comment appelle-t-on cette approche ?', ['Bootstrapping.', 'Crowdfunding.', 'Love Money.', 'Venture Capital.'], 0, 30, 'Financer par ses propres revenus, c’est le bootstrapping : l’autofinancement.'],
  ['Une application éducative est utilisée gratuitement par des étudiants. Les universités paient un abonnement annuel pour y accéder. Qui est le client payeur ?', ['Les étudiants.', 'Les développeurs.', 'Les universités.', 'Les enseignants.'], 2, 30, 'Utilisateur ≠ client payeur : ce sont les universités qui règlent l’abonnement.'],

  // --- NIVEAU 2 — PRISE D'ALTITUDE ---
  ['Trois amis décident de créer une entreprise ensemble. Quelle décision doivent-ils prioritairement formaliser ?', ['Le partage équitable des premiers bénéfices.', 'La répartition des responsabilités, du capital et les conditions de départ.', 'Le choix du collaborateur le plus populaire comme CEO.', 'La rémunération identique de tous les associés.'], 1, 30, 'Répartition des rôles, du capital et conditions de sortie : à écrire avant le premier conflit.'],
  ['Une entreprise réalise 10 millions de FCFA de chiffre d’affaires et supporte 12 millions de FCFA de charges sur la même période. Quelle est sa situation ?', ['Elle réalise un bénéfice de 10 millions.', 'Elle est nécessairement en faillite.', 'Elle est financièrement équilibrée.', 'Elle enregistre une perte de 2 millions.'], 3, 30, '10 M de chiffre d’affaires − 12 M de charges = 2 M de perte. Le chiffre d’affaires n’est pas un bénéfice.'],
  ['Vous achetez un produit à 7 000 FCFA et le revendez à 10 000 FCFA. Chaque vente entraîne également 2 000 FCFA de frais de livraison à votre charge. Quelle marge reste-t-il pour couvrir vos charges fixes ?', ['3 000 FCFA.', '1 000 FCFA.', '2 000 FCFA.', '10 000 FCFA.'], 1, 30, '10 000 − 7 000 − 2 000 = 1 000 FCFA de marge sur coûts variables par vente.'],
  ['Votre entreprise réalise ses premiers bénéfices. Vous souhaitez commencer à vous rémunérer. Quelle approche est la plus responsable ?', ['Retirer systématiquement tous les bénéfices.', 'Attendre obligatoirement cinq ans avant toute rémunération.', 'Définir une rémunération compatible avec les obligations, la trésorerie et les besoins de croissance.', 'Utiliser directement le compte de l’entreprise pour ses dépenses personnelles.'], 2, 30, 'Une rémunération doit respecter obligations, trésorerie et croissance — jamais la caisse en direct.'],
  ['Une plateforme de paiement traite 100 millions de FCFA pour ses marchands et facture une commission de 2 %. Quel est son chiffre d’affaires issu de ces commissions, avant déduction de ses propres coûts ?', ['100 millions de FCFA.', '98 millions de FCFA.', '102 millions de FCFA.', '2 millions de FCFA.'], 3, 30, 'Chiffre d’affaires = 2 % × 100 M = 2 M. Le volume traité n’est pas le revenu de la plateforme.'],

  // --- NIVEAU 3 — ZONE DE TURBULENCES ---
  ['Une entreprise rentable peut-elle se retrouver dans l’incapacité de payer ses salariés ?', ['Oui, si ses clients tardent à régler leurs factures et que sa trésorerie est insuffisante.', 'Non, puisqu’elle réalise des bénéfices.', 'Uniquement si elle possède des dettes bancaires.', 'Uniquement si elle traverse une fraude financière.'], 0, 30, 'Bénéfice comptable ≠ trésorerie : des factures impayées peuvent bloquer les salaires.'],
  ['Votre startup possède 12 millions de FCFA de trésorerie disponible. Elle dépense 3 millions et encaisse 1 million chaque mois. Combien de temps peut-elle fonctionner à ce rythme ?', ['4 mois.', '12 mois.', '6 mois.', '3 mois.'], 2, 30, 'Burn net = 3 M − 1 M = 2 M par mois → 12 M ÷ 2 M = 6 mois de runway.'],
  ['Un investisseur propose d’injecter 10 millions de FCFA dans votre entreprise valorisée à 40 millions avant investissement. Quelle participation obtiendra-t-il après cette opération, dans le cadre d’une augmentation de capital simple ?', ['25 %.', '20 %.', '40 %.', '10 %.'], 1, 30, 'Post-money = 40 + 10 = 50 M → 10 ÷ 50 = 20 % pour l’investisseur.'],
  ['Votre entreprise dépense 15 000 FCFA pour acquérir un client qui génère en moyenne 10 000 FCFA de marge contributive sur toute sa durée de vie. Que devez-vous faire avant d’accélérer votre croissance ?', ['Doubler immédiatement le budget publicitaire.', 'Recruter davantage de commerciaux.', 'Lever des fonds pour maintenir le même modèle.', 'Réduire le coût d’acquisition ou augmenter la contribution économique du client.'], 3, 30, 'CAC 15 000 > LTV 10 000 : chaque client coûte plus qu’il ne rapporte — corriger le modèle avant d’accélérer.'],
  ['Votre chiffre d’affaires double chaque mois, mais votre trésorerie diminue continuellement. Vos clients paient à 90 jours et vos fournisseurs exigent un paiement immédiat. Quel problème devez-vous traiter en priorité ?', ['Le manque de visibilité de la marque.', 'Le niveau de valorisation de l’entreprise.', 'Le besoin en fonds de roulement.', 'La répartition du capital entre les associés.'], 2, 30, 'Croissance + décalage d’encaissement = besoin en fonds de roulement qui absorbe la trésorerie.'],
]

async function main() {
  const existing = await prisma.teacher.findUnique({ where: { email } })
  if (!existing && !jeremiePassword) {
    console.error('Compte absent : définissez JEREMIE_PASSWORD (ex. JEREMIE_PASSWORD=xxx npm run seed:plan-de-vol -w server).')
    process.exit(1)
  }
  const teacher = await prisma.teacher.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: process.env.JEREMIE_NAME || 'Jérémie',
      passwordHash: await bcrypt.hash(jeremiePassword, 12),
    },
  })
  const exists = await prisma.quiz.findFirst({ where: { teacherId: teacher.id, title: TITLE } })
  if (exists) {
    console.log(`Déjà présent, ignoré : ${TITLE}`)
    return
  }
  await prisma.quiz.create({
    data: {
      teacherId: teacher.id,
      title: TITLE,
      description: DESCRIPTION,
      questions: {
        create: QUESTIONS.map(([text, options, correctIndex, durationSec, explanation], position) => ({
          position, text, options, correctIndex, durationSec, explanation,
        })),
      },
    },
  })
  console.log(`Créé : ${TITLE} (${QUESTIONS.length} questions)`)
  console.log(`\nCompte professeur : ${email}`)
}
main().finally(() => prisma.$disconnect())
