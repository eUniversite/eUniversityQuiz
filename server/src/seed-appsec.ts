import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

// Seed du cours « Conception et sécurité des applications » pour jeremie@genius.ci :
// - « Quiz d'ouverture » : 5 questions pour ouvrir le cours
//   (POC, API, exposition réseau, autorisation, idempotence).
// - « Le Temple du développeur · Les 10 épreuves finales » : 10 questions de
//   clôture (POC, ADR, exposition réseau, corrélation, autorisation, outbox,
//   idempotence, saturation des connexions, leurre, preuve d'unicité).
// Usage : JEREMIE_PASSWORD='...' tsx --env-file=../.env src/seed-appsec.ts
// (JEREMIE_PASSWORD n'est requis que si le compte n'existe pas encore.)

const prisma = new PrismaClient()
const email = (process.env.JEREMIE_EMAIL || 'jeremie@genius.ci').toLowerCase()
const jeremiePassword: string = process.env.JEREMIE_PASSWORD || ''

type Q = [text: string, options: string[], correctIndex: number, durationSec: number, explanation: string]

const QUIZZES: { title: string; description: string; questions: Q[] }[] = [
  {
    title: 'Quiz d’ouverture · Conception et sécurité des applications',
    description: '5 questions pour ouvrir le cours : POC, API, exposition réseau, autorisation, idempotence.',
    questions: [
      ['Tu construis une première version pour vérifier que deux services peuvent communiquer. Comment s’appelle cette version ?', ['Un POC', 'Un MVP', 'Une version de production'], 0, 30, 'POC — une preuve de concept vérifie qu’une idée est techniquement réalisable.'],
      ['Ton application doit connaître le statut d’un paiement traité par GeniusPay. Qu’est-ce que GeniusPay peut mettre à sa disposition pour qu’elle puisse le demander ?', ['Un écran de connexion', 'Une API', 'Un nom de domaine'], 1, 30, 'API — elle définit comment une application peut interroger un autre service.'],
      ['Une boutique utilise trois composants : un site web, une API et une base de données. Les clients doivent pouvoir commander depuis Internet. Lequel peut rester sur un réseau privé, accessible uniquement par l’API ?', ['Le site web que les clients visitent', 'L’adresse de l’API que leur navigateur appelle', 'La base de données qui contient les commandes'], 2, 30, 'Exposition réseau — le client peut passer commande sans accès direct à la base.'],
      ['Un marchand est connecté. Il demande à voir la commande nº 125. Que doit encore vérifier le serveur avant de la lui montrer ?', ['Que la commande nº 125 existe', 'Que ce marchand a le droit de consulter cette commande', 'Que la demande vient du navigateur utilisé à la connexion'], 1, 30, 'Autorisation — même connecté, un marchand doit avoir le droit de lire la commande demandée.'],
      ['Un paiement de 5 000 FCFA a réussi. À cause d’une coupure réseau, la même confirmation arrive deux fois. Que doit faire l’application ?', ['Créditer le marchand une seule fois', 'Le créditer à chaque confirmation reçue', 'Annuler le paiement dès la deuxième confirmation'], 0, 30, 'Idempotence — recevoir deux fois la même confirmation produit un seul crédit.'],
    ],
  },
  {
    title: 'Le Temple du développeur · Les 10 épreuves finales',
    description: 'Épreuve finale : POC, ADR, exposition réseau, identifiant de corrélation, autorisation, transactional outbox, idempotence, saturation des connexions, réponse proportionnée et preuve d’unicité.',
    questions: [
      ['Votre équipe doit vérifier en deux jours si une application peut recevoir une confirmation d’un service externe. Quel livrable répond le mieux à l’objectif ?', ['Une maquette où le clic affiche « confirmation reçue ».', 'Un POC qui envoie une opération de test et reçoit sa confirmation.', 'Un MVP avec inscription, tableau de bord et historique des opérations.'], 1, 30, 'Le POC vérifie l’hypothèse technique avec un échange réel en environnement de test.'],
      ['Six mois après l’ADR-007, un nouveau développeur propose de revenir aux notifications synchrones. Quelle information de l’ADR l’aidera le plus à juger si le changement est pertinent ?', ['Le nom de la personne qui a approuvé la décision.', 'Le nom de la bibliothèque utilisée pour envoyer les notifications.', 'La contrainte d’origine, les options étudiées et les conséquences acceptées.'], 2, 30, 'L’ADR permet de réexaminer une décision quand les contraintes qui la justifiaient évoluent.'],
      ['Un étudiant consulte ses résultats depuis son téléphone. L’application appelle une API, qui lit les notes dans PostgreSQL. Quelle exposition réseau suffit pour ce parcours ?', ['L’API est accessible en HTTPS. La base accepte les connexions du service autorisé sur le réseau privé.', 'L’API et la base sont accessibles depuis Internet, chacune avec son propre mot de passe.', 'Le téléphone se connecte directement à la base avec un compte SQL partagé entre les étudiants.'], 0, 30, 'Le téléphone a besoin de joindre l’API. Seul le service qui lit les notes a besoin de joindre la base.'],
      ['À 10 h 02, la passerelle reçoit 300 requêtes. Une seule échoue après son passage dans trois services. Comment retrouver précisément son trajet ?', ['Comparer toutes les entrées enregistrées à 10 h 02.', 'Rechercher l’adresse IP du téléphone dans chaque journal.', 'Suivre l’identifiant de corrélation propagé entre les trois services.'], 2, 30, 'L’identifiant de corrélation relie les étapes d’une requête malgré le trafic simultané.'],
      ['Aïcha se connecte avec une passkey. En ouvrant un lien partagé par erreur, elle demande à consulter le relevé de notes de Yao. Quelle vérification doit décider de la réponse ?', ['Vérifier si la passkey d’Aïcha est toujours valide.', 'Vérifier si Aïcha dispose d’un droit de lecture sur le relevé de Yao.', 'Vérifier si Aïcha et Yao ont tous les deux le rôle « étudiant ».'], 1, 30, 'La passkey établit l’identité d’Aïcha. L’autorisation porte sur le relevé précis qu’elle demande.'],
      ['L’application valide une inscription, puis le serveur s’arrête avant d’envoyer le message de confirmation. Quelle conception permet de reprendre le travail au redémarrage ?', ['Enregistrer l’inscription et l’événement à envoyer dans une même transaction, puis faire traiter l’événement par un worker.', 'Envoyer le message avant d’enregistrer l’inscription.', 'Enregistrer l’inscription, puis conserver le message dans la mémoire du serveur jusqu’à son envoi.'], 0, 30, 'Avec le transactional outbox, l’inscription validée laisse une tâche durable que le worker peut reprendre.'],
      ['Deux services reçoivent simultanément la même opération OP-2041, qui doit retirer une unité du stock R-77. Quelle solution garantit un retrait unique ?', ['Chaque service vérifie si l’opération existe, puis décrémente le stock s’il ne la trouve pas.', 'Le second service attend une seconde avant de vérifier le stock.', 'Une contrainte d’unicité protège la référence de l’opération. Son enregistrement et le retrait de stock se font dans la même transaction.'], 2, 30, 'Deux traitements concurrents peuvent tous deux lire « opération absente ». La contrainte d’unicité et la transaction empêchent le double retrait.'],
      ['Pendant un pic d’activité, les serveurs applicatifs utilisent 25 % de leur CPU, mais les connexions à la base sont saturées. Quelle première décision est la mieux justifiée ?', ['Doubler le nombre de serveurs applicatifs.', 'Limiter les traitements concurrents qui sollicitent la base et rechercher les requêtes qui retiennent les connexions.', 'Augmenter le délai d’attente de toutes les requêtes.'], 1, 30, 'La saturation se situe au niveau des connexions à la base. Ajouter des serveurs applicatifs peut encore augmenter la pression.'],
      ['Sentinel détecte l’ouverture d’un fichier leurre. L’adresse IP concernée est partagée par plusieurs utilisateurs d’un opérateur mobile. Quelle réponse défensive est la plus proportionnée ?', ['Corréler l’accès avec les autres signaux et, si nécessaire, restreindre temporairement la session concernée.', 'Bloquer définitivement l’adresse IP dès le premier signal.', 'Ignorer l’alerte puisque l’adresse est partagée.'], 0, 30, 'Un leurre fournit un signal à examiner. Une mesure ciblée et réversible limite l’impact sur les utilisateurs légitimes.'],
      ['Le journal affiche deux réceptions de OP-2041. L’équipe affirme que le stock a diminué d’une seule unité. Quel élément le démontre le mieux ?', ['L’ADR indique que le système doit traiter les doublons.', 'Les deux réceptions portent le même identifiant de corrélation.', 'Le journal des mouvements contient une seule écriture R-77 : −1 liée à OP-2041, et la base impose l’unicité de cette opération.'], 2, 30, 'La trace montre les deux réceptions. Le journal des mouvements montre l’effet métier effectivement enregistré.'],
    ],
  },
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
  let created = 0
  for (const qz of QUIZZES) {
    const exists = await prisma.quiz.findFirst({ where: { teacherId: teacher.id, title: qz.title } })
    if (exists) {
      console.log(`Déjà présent, ignoré : ${qz.title}`)
      continue
    }
    await prisma.quiz.create({
      data: {
        teacherId: teacher.id,
        title: qz.title,
        description: qz.description,
        questions: {
          create: qz.questions.map(([text, options, correctIndex, durationSec, explanation], position) => ({
            position, text, options, correctIndex, durationSec, explanation,
          })),
        },
      },
    })
    created++
    console.log(`Créé : ${qz.title} (${qz.questions.length} questions)`)
  }
  console.log(`\nCompte professeur : ${email}`)
  console.log(`${created} quiz créé(s), ${QUIZZES.length - created} déjà présent(s).`)
}
main().finally(() => prisma.$disconnect())
