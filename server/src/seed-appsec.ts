import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

// Seed du « Quiz d'ouverture · Conception et sécurité des applications » :
// 5 questions pour ouvrir le cours — POC, API, exposition réseau,
// autorisation, idempotence.
// Usage : JEREMIE_PASSWORD='...' tsx --env-file=../.env src/seed-appsec.ts
// (JEREMIE_PASSWORD n'est requis que si le compte n'existe pas encore.)

const prisma = new PrismaClient()
const email = (process.env.JEREMIE_EMAIL || 'jeremie@genius.ci').toLowerCase()
const jeremiePassword: string = process.env.JEREMIE_PASSWORD || ''

type Q = [text: string, options: string[], correctIndex: number, durationSec: number, explanation: string]

const TITLE = 'Quiz d’ouverture · Conception et sécurité des applications'
const DESCRIPTION = '5 questions pour ouvrir le cours : POC, API, exposition réseau, autorisation, idempotence.'

const QUESTIONS: Q[] = [
  ['Tu construis une première version pour vérifier que deux services peuvent communiquer. Comment s’appelle cette version ?', ['Un POC', 'Un MVP', 'Une version de production'], 0, 30, 'POC — une preuve de concept vérifie qu’une idée est techniquement réalisable.'],
  ['Ton application doit connaître le statut d’un paiement traité par GeniusPay. Qu’est-ce que GeniusPay peut mettre à sa disposition pour qu’elle puisse le demander ?', ['Un écran de connexion', 'Une API', 'Un nom de domaine'], 1, 30, 'API — elle définit comment une application peut interroger un autre service.'],
  ['Une boutique utilise trois composants : un site web, une API et une base de données. Les clients doivent pouvoir commander depuis Internet. Lequel peut rester sur un réseau privé, accessible uniquement par l’API ?', ['Le site web que les clients visitent', 'L’adresse de l’API que leur navigateur appelle', 'La base de données qui contient les commandes'], 2, 30, 'Exposition réseau — le client peut passer commande sans accès direct à la base.'],
  ['Un marchand est connecté. Il demande à voir la commande nº 125. Que doit encore vérifier le serveur avant de la lui montrer ?', ['Que la commande nº 125 existe', 'Que ce marchand a le droit de consulter cette commande', 'Que la demande vient du navigateur utilisé à la connexion'], 1, 30, 'Autorisation — même connecté, un marchand doit avoir le droit de lire la commande demandée.'],
  ['Un paiement de 5 000 FCFA a réussi. À cause d’une coupure réseau, la même confirmation arrive deux fois. Que doit faire l’application ?', ['Créditer le marchand une seule fois', 'Le créditer à chaque confirmation reçue', 'Annuler le paiement dès la deuxième confirmation'], 0, 30, 'Idempotence — recevoir deux fois la même confirmation produit un seul crédit.'],
]

async function main() {
  const existing = await prisma.teacher.findUnique({ where: { email } })
  if (!existing && !jeremiePassword) {
    console.error('Compte absent : définissez JEREMIE_PASSWORD (ex. JEREMIE_PASSWORD=xxx npm run seed:appsec -w server).')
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
