import bcrypt from 'bcryptjs'
import { PrismaClient } from '@prisma/client'

// Seed du « QCM de sortie — GeniusPay V4 » pour jeremie@genius.ci :
// 8 quiz (7 manches + finale) pour évaluer la culture commune en fin de
// formation V4. Adapté au format de l'app : une seule bonne réponse
// (les questions ☑ multi-réponses deviennent des combinaisons, les
// appariements ★ deviennent des QCM de combinaisons, les mises en
// situation libres deviennent des QCM de rédaction).
// Usage : JEREMIE_PASSWORD='...' tsx --env-file=../.env src/seed-v4-qcm.ts
// (JEREMIE_PASSWORD n'est requis que si le compte n'existe pas encore.)

const prisma = new PrismaClient()
const email = (process.env.JEREMIE_EMAIL || 'jeremie@genius.ci').toLowerCase()
const jeremiePassword: string = process.env.JEREMIE_PASSWORD || ''

type Q = [text: string, options: string[], correctIndex: number, durationSec: number, explanation: string]

const QUIZZES: { title: string; description: string; questions: Q[] }[] = [
  {
    title: 'QCM V4 · Manche 1 — Tronc commun',
    description: 'GeniusPay V4 et organisation : pôles, pilotes, RACI, rythme, engagements. Réponse libre pour tous les porte-parole.',
    questions: [
      ['Combien de pôles l’organisation V4 compte-t-elle autour du CEO ?', ['5', '6', '7', '9'], 2, 20, 'Sept pôles : Croissance, Communication, Onboarding et KYC/KYB, Support, Produit, Finance, Tech.'],
      ['Combien de personnes l’organisation V4 compte-t-elle ?', ['21', '27', '32', '40'], 1, 20, '27 personnes distinctes — 40, c’est le nombre d’applications de la plateforme.'],
      ['Qui pilote le pôle Communication et Marketing ?', ['Lisandre Loua', 'Sala Manou', 'Timothée Miezan', 'Mbene Bamba'], 2, 20, 'Timothée Miezan, Communication Lead. Avec lui : Sala Manou, Lisandre Loua et Yannick Kouassi.'],
      ['Associez chaque mission à son pôle. a. Compliance des marchands et conformité continue · b. Stabiliser et améliorer l’expérience utilisateur · c. Support N2/N3 : tickets et PEC liés aux transactions, cashouts et litiges · d. Stabilité, fix, webhooks et sécurité · e. Traiter 99 % des PEC et des tickets · f. Notoriété et image de marque. Pôles : 1 Support · 2 Tech · 3 Finance · 4 Produit · 5 Onboarding-KYC · 6 Com-Marketing', ['a5 · b4 · c3 · d2 · e1 · f6', 'a3 · b4 · c5 · d2 · e1 · f6', 'a5 · b2 · c3 · d4 · e6 · f1', 'a1 · b4 · c3 · d2 · e5 · f6'], 0, 30, 'a5 · b4 · c3 · d2 · e1 · f6.'],
      ['Dans la matrice RACI, qui est le décideur unique (A) du processus Cashout ?', ['Tech', 'Finance', 'Support', 'CEO'], 1, 20, 'Cashout : la Finance décide et réalise (A·R). L’Onboarding et la Tech sont consultés.'],
      ['Dans la matrice RACI, qui est le décideur (A) de la Clôture et du bilan ?', ['Finance', 'CTO', 'CEO', 'Croissance'], 2, 20, 'Clôture et bilan : le CEO décide (A), la Finance réalise (R). C’est la seule ligne où le CEO est A.'],
      ['Sur un litige, qui décide et qui réalise aussi ?', ['Le Support décide, la Finance réalise.', 'La Finance décide, le Support réalise.', 'La Tech décide, le Produit réalise.', 'Le CEO décide, l’Onboarding réalise.'], 1, 20, 'Litige : la Finance décide (A·R) et le Support réalise (R).'],
      ['Le point quotidien, c’est :', ['8 h 30, 30 min assis.', '9 h 00, 15 min debout.', '10 h 00, 1 h.', 'Le lundi seulement, à 9 h.'], 1, 20, '9 h 00, 15 min debout. S’y ajoutent la revue du lundi (1 h) et le bilan mensuel à J+5.'],
      ['Le bilan mensuel a lieu :', ['À J+1, avec la CFO seule.', 'À J+5, pendant 2 h, avec Jérémie N’da et Roxane Modjo.', 'Le dernier jour du mois, avec tous les pilotes.', 'À J+10, avec le Conseil.'], 1, 20, 'J+5, 2 h, avec Jérémie N’da et Roxane Modjo.'],
      ['Complétez l’engagement : « Ce qui n’est pas dans le CRM ou le panel… »', ['… doit être envoyé par e-mail.', '… n’existe pas.', '… attend le point de 9 h.', '… part au Produit.'], 1, 20, '« … n’existe pas » : l’engagement « Tout tracer ». Les deux autres : répondre vite, remonter ce qui bloque au point de 9 h.'],
      ['Quel rôle du panel admin les pôles Croissance et Communication ont-ils aujourd’hui ?', ['Product Team', 'Support Agent', 'Aucun', 'Super Admin'], 2, 20, 'Aucun rôle panel aujourd’hui.'],
      ['« Le monolithe V3.1 est arrêté, tous les marchands sont sur la V4. »', ['Vrai', 'Faux'], 1, 20, 'La V3.1 sert encore les marchands non migrés. La date de bascule finale reste à fixer.'],
      ['« Toute modification de droits dans le panel est journalisée et remontée au SOC. »', ['Vrai', 'Faux'], 0, 20, 'Chaque modification de droits est journalisée et remontée au SOC.'],
      ['Règle Finance : « Celui qui prépare un lot… »', ['… le valide aussi, pour aller plus vite.', '… n’est jamais celui qui l’exécute.', '… l’exécute le lendemain.', '… le fait viser par le Support.'], 1, 20, 'Séparation des tâches : celui qui prépare n’est jamais celui qui exécute.'],
      ['Quelles devises la plateforme V4 gère-t-elle ?', ['XOF seulement', 'XOF et XAF', 'XOF, EUR et USD', 'XOF et NGN'], 1, 20, 'La V4 gère deux devises : XOF et XAF.'],
      ['Par quel parcours de formation commence-t-on ?', ['KYC', 'Masterclass Finance', 'CRM', 'Astreinte'], 2, 20, 'On commence par le CRM.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 2 — L’argent : paiement, frais et finance',
    description: 'Statuts, frais, wallets, libération, réconciliation, clôture, SYSCOHADA. Règle du transfuge : le porte-parole ne doit pas être du pôle Finance.',
    questions: [
      ['Quel est le statut d’un paiement entrant (PayIn) réussi ?', ['success', 'succeeded', 'completed', 'paid'], 2, 20, 'completed. « success » n’existe pas ; succeeded, c’est la réussite d’un payout.'],
      ['Lequel peut passer en reversed après sa réussite ?', ['Le cashout', 'Le payout', 'Les deux', 'Aucun'], 1, 20, 'Un payout peut passer en reversed après sa réussite. Un cashout ne le peut pas.'],
      ['Quels statuts sont des états finals sans argent, donc sans rien en comptabilité ?', ['failed, cancelled et expired', 'failed, refunded et cancelled', 'refunded, cancelled et expired', 'failed, cancelled, expired et refunded'], 0, 30, 'failed, cancelled et expired sont des finals sans argent. refunded part d’un completed : il y a eu de l’argent.'],
      ['Awa paie 10 000 XOF par Orange Money à Kadé, marchand en offre Standard. Combien Kadé reçoit-il ?', ['9 900', '9 800', '9 650', '9 500'], 2, 20, 'Frais : Orange 150 (1,5 %) et GeniusPay 200 (100 + 1 %), soit 350. Kadé reçoit 9 650.'],
      ['Sur ce même paiement, combien GeniusPay garde-t-il au total ?', ['200', '250', '350', '150'], 1, 30, '250 = 200 de frais plateforme + 50 de marge passerelle. Orange facture 1,5 % (150) pour un coût réel de 1 % (100).'],
      ['Le gateway_spread, c’est :', ['Les frais plateforme de GeniusPay.', 'L’écart entre le taux passerelle facturé et le coût réel du partenaire.', 'La marge de change.', 'Les frais de cashout express.'], 1, 20, 'L’écart entre le taux passerelle facturé et le coût réel — Orange : 1,5 % facturé, 1 % de coût.'],
      ['Lequel des wallets d’un marchand n’est pas retirable ?', ['available', 'collected', 'cashout', 'payout'], 1, 20, 'collected (Encaissé) n’est pas retirable : l’argent passe en available à la libération.'],
      ['Comment corrige-t-on une erreur dans le ledger ?', ['La Tech supprime la ligne.', 'On modifie directement le montant.', 'Par contre-passation (reversal).', 'On attend la clôture.'], 2, 20, 'Le ledger n’efface rien : on corrige par contre-passation.'],
      ['Un marchand veut payer ses 12 fournisseurs depuis GeniusPay. C’est :', ['Un cashout', 'Un payout', 'Un split', 'Un reversement PSP'], 1, 20, 'Payout : on envoie des fonds à des tiers. Cashout : le marchand retire son propre argent.'],
      ['Combien coûte un cashout standard ?', ['1 %', '500 XOF', 'Rien, il est sans frais.', '1 % + 500 XOF'], 2, 20, 'Le cashout standard est sans frais. Le cashout express coûte 1 %.'],
      ['Un paiement Orange Money passe en completed le vendredi 11 décembre. Quand devient-il libérable ?', ['Samedi 12', 'Lundi 14', 'Mardi 15', 'Mercredi 16'], 2, 30, 'Orange Money libère à J+2 jours ouvrés, avec 6 h de marge : vendredi + 2 jours ouvrés = mardi 15.'],
      ['Quelle règle s’applique à un marchand inscrit depuis moins de 14 jours ?', ['Il n’a pas droit au cashout.', 'Il garde 20 % en réserve.', 'Ses fonds sont libérés à J+7.', 'Il est plafonné à 500 000 XOF.'], 1, 20, 'Le marchand garde 20 % en réserve pendant ses 14 premiers jours.'],
      ['L’auto-libération est :', ['Active par défaut, sans plafond.', 'Plafonnée à 500 000 XOF par marchand et par jour, et désactivée par défaut.', 'Plafonnée à 1 M XOF, active par défaut.', 'Réservée aux marchands Pro.'], 1, 20, 'Plafond de 500 000 XOF par marchand et par jour ; désactivée par défaut.'],
      ['Comparer le statut d’une transaction chez nous et chez le PSP, c’est :', ['Le rapprochement', 'La réconciliation', 'La clôture', 'Le reversement'], 1, 20, 'Réconciliation : statut chez nous vs statut chez le PSP. Rapprochement : chaque ligne de relevé avec une opération, au franc près.'],
      ['Quel est l’écart de réconciliation le plus grave (sev1) ?', ['psp_unreachable', 'local_success_psp_failed', 'duplicate', 'fee_gap'], 1, 20, 'local_success_psp_failed : le marchand a peut-être été crédité d’un argent jamais reçu.'],
      ['Une ligne du relevé PSP n’a aucune opération chez nous (missing_local). Que fait-on ?', ['On crédite le marchand.', 'On recherche par référence PSP, montant et heure, puis on signale à la CFO, sans rien créditer.', 'On supprime la ligne du relevé.', 'On ouvre un litige.'], 1, 20, 'On recherche, puis on signale à la CFO. On ne crédite jamais sur une simple ligne de relevé.'],
      ['Un reversement PSP est validé :', ['Par la CFO, puis par le CEO.', 'Par le CEO, puis par la CFO. L’auteur de la saisie ne valide jamais.', 'Par la CFO seule.', 'Par l’auteur de la saisie, puis par la CFO.'], 1, 20, 'Toujours le CEO, puis la CFO. L’auteur de la saisie ne valide jamais.'],
      ['On découvre une erreur sur une période déjà clôturée. Que fait-on ?', ['On rouvre la période.', 'On passe l’écriture sur la période clôturée, avec l’accord de la CFO.', 'On fait une régularisation sur une période ouverte.', 'On supprime l’écriture fautive.'], 2, 20, 'Après la clôture, plus aucune écriture n’est possible sur la période : on régularise sur une période ouverte.'],
      ['Un marchand conteste un montant converti depuis l’euro. Quel taux lui cite-t-on ?', ['Le taux du jour trouvé sur internet.', 'Le taux BCEAO actuel.', 'Le taux enregistré dans la transaction.', 'Un taux fixe de 655 XOF.'], 2, 20, 'On cite toujours le taux enregistré dans la transaction, jamais un taux trouvé sur internet.'],
      ['Dans quel journal SYSCOHADA s’écrit le reversement d’un PSP sur notre compte bancaire ?', ['ENC', 'BQ', 'OD', 'RG'], 1, 20, 'Journal BQ (banque) : débit 5211, crédit 4711.'],
      ['Engagement Finance : les cashouts demandés avant quelle heure sont traités le jour même ?', ['12 h', '14 h', '16 h', '18 h'], 2, 20, 'Les cashouts demandés avant 16 h sont traités le jour même.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 3 — Support, CRM et canaux',
    description: 'SLA, statuts, escalades, canaux, règles d’or du N1. Règle du transfuge : le porte-parole ne doit pas être du pôle Support.',
    questions: [
      ['Quel est le SLA d’un ticket (demande d’un marchand) ?', ['1 h', '4 h', '24 h', '72 h'], 1, 20, 'Ticket : 4 h.'],
      ['Quel est le SLA d’une réclamation (plainte d’un client payeur) ?', ['4 h', '24 h', '48 h', 'Aucun délai'], 1, 20, 'Réclamation : 24 h.'],
      ['Un ticket marqué en priorité P1 a pour délai :', ['1 h', '4 h', '15 min', '24 h'], 1, 20, 'Piège : la priorité ne change le délai que pour un incident. Un ticket en P1 reste à 4 h — mettre P1 sur un ticket est une erreur.'],
      ['Quels statuts suspendent le décompte du SLA ?', ['En attente marchand, En attente interne et Escaladé', 'En cours, En attente interne et Escaladé', 'En attente marchand et En cours', 'Tous les statuts suspendent le SLA'], 0, 30, 'En attente marchand, En attente interne et Escaladé suspendent le décompte du SLA.'],
      ['Quand le blocage est levé, dans quel statut la PEC revient-elle ?', ['Ouvert', 'Assigné', 'En cours', 'Résolu'], 2, 20, 'On revient toujours en En cours.'],
      ['Quel est le réflexe du matin dans la liste des prises en charge ?', ['Traiter les Hors délai, puis les Ouvertes.', 'Vider les Non assignées, puis traiter les Hors délai.', 'Relire les Clôturées de la veille.', 'Trier l’onglet Toutes par date.'], 1, 20, 'On vide d’abord Non assignées, puis on traite Hors délai.'],
      ['Comment escalade-t-on une PEC au N2 ?', ['Avec le bouton « Escalader ».', 'On passe le statut en Escaladé, puis on fait Réaffecter au N2 avec un message de passation.', 'Par un e-mail au N2.', 'Par WhatsApp au N2.'], 1, 20, 'Il n’y a pas de bouton Escalader : on change le statut, puis on réaffecte avec un message de passation.'],
      ['Qu’est-il interdit de faire sur WhatsApp ?', ['Demander un mot de passe, un code OTP ou PIN, ou envoyer des clés API', 'Demander le nom de la boutique du marchand', 'Demander un code OTP et le nom de la boutique', 'Les quatre : mot de passe, OTP, clés API et nom de la boutique'], 0, 30, 'Mot de passe, OTP/PIN et clés API sont interdits. Le nom de la boutique est une information normale.'],
      ['Un marchand appelle au téléphone. Comment trace-t-on l’échange ?', ['On ne le trace pas, c’est un appel.', 'Par une PEC saisie en interne, avec [Appel] au début du sujet.', 'Par une note personnelle.', 'Par un e-mail au lead.'], 1, 20, 'WhatsApp, téléphone et e-mail n’ont pas de source automatique : PEC en interne, canal entre crochets.'],
      ['Un client payeur (pas un marchand) appelle. Que fait-on ?', ['On refuse : on ne traite que les marchands.', 'On ouvre le ticket au nom du marchand, avec les coordonnées du client dans le message.', 'On ouvre le ticket au nom du client.', 'On le renvoie vers le marchand, sans trace.'], 1, 20, 'Le ticket du panel exige un marchand ; on met les coordonnées du client dans le message.'],
      ['Quand le marchand est-il notifié d’une PEC ?', ['Dès que la PEC est consultée.', 'Dès qu’elle est assignée.', 'Seulement par une réponse visible, et s’il s’est déjà connecté à son espace.', 'Jamais.'], 2, 20, 'Consulter ou assigner une PEC ne notifie pas le marchand.'],
      ['Un agent N1 peut-il faire un remboursement ?', ['Oui, sous 10 000 XOF.', 'Oui, avec l’accord du lead.', 'Non, jamais : crédit, remboursement et correction de solde vont au N2 finance.', 'Oui, si la PEC est en P1.'], 2, 20, 'Le N1 ne touche jamais à l’argent : règle d’or nº 5.'],
      ['Qui tient le N1 sur WhatsApp, l’e-mail et le Live Chat, en renfort de l’équipe Support ?', ['Assassi Marie-Esther et Tanoh Oceane', 'Koffi Grace et Tikana Fatima', 'Lisandre Loua et Yannick Kouassi', 'Cindy Zon et Sala Manou'], 0, 20, 'Assassi Marie-Esther et Tanoh Oceane : N1 sur WhatsApp, e-mail et Live Chat.'],
      ['Qui fait la liaison entre le Support et la Tech ?', ['Mbene Bamba', 'Grace Noha', 'Mobio Emmanuel', 'Yao Emanuel'], 1, 20, 'Grace Noha, N1 ticket et liaison tech : elle centralise les retours vers la Tech.'],
      ['Quel rôle du CRM peut réaffecter, escalader, forcer la résolution et clôturer ?', ['AGENT', 'SUPERVISEUR', 'ADMIN uniquement', 'Aucun : seul le lead le peut, hors CRM.'], 1, 20, 'SUPERVISEUR. L’AGENT voit sa file, prend une PEC et commente ; l’ADMIN a tout le back office.'],
      ['Remettez dans l’ordre les 6 temps d’un appel : Tracer · Accueillir · Rappeler · Reformuler · Identifier · Annoncer.', ['Accueillir → Identifier → Reformuler → Tracer → Annoncer → Rappeler', 'Accueillir → Identifier → Tracer → Reformuler → Annoncer → Rappeler', 'Identifier → Accueillir → Reformuler → Tracer → Annoncer → Rappeler', 'Accueillir → Reformuler → Identifier → Tracer → Rappeler → Annoncer'], 0, 30, 'Accueillir → Identifier → Reformuler → Tracer → Annoncer → Rappeler.'],
      ['Quelle est la règle du pôle Support en fin de journée ?', ['Zéro PEC Hors délai.', 'Zéro PEC dans Non assignées.', 'Toutes les PEC clôturées.', '99 % des PEC résolues.'], 1, 20, 'Zéro PEC dans Non assignées en fin de journée.'],
      ['Quelle part des PEC le Support vise-t-il de résoudre au N1 ?', ['50 %', '70 %', '90 %', '99 %'], 1, 20, '70 % résolus au N1. Autre indicateur : première réponse au chat en moins de 5 min.'],
      ['« On retrouve une PEC avec la recherche globale ⌘K. »', ['Vrai', 'Faux'], 1, 20, '⌘K cherche les marchands et les transactions, pas les PEC.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 4 — Onboarding, KYC/KYB et conformité',
    description: 'Délais, UBO, trust score, screening, signaux d’alerte, conformité continue. Règle du transfuge : le porte-parole ne doit pas être du pôle Onboarding et KYC/KYB.',
    questions: [
      ['En combien de temps un dossier KYC/KYB doit-il être décidé ?', ['24 h', '48 h ouvrées', '72 h', '7 jours'], 1, 20, '48 h ouvrées.'],
      ['Ce délai commence à courir :', ['À la première pièce reçue.', 'À la demande d’accès dans la waitlist.', 'Quand le dossier est complet.', 'À l’appel de J+1.'], 2, 20, 'Le compteur part au dossier complet. Un dossier incomplet est relancé tout de suite, avec la liste des pièces manquantes.'],
      ['Quels rendez-vous suivent l’approbation ?', ['Appel de bienvenue à J+1, point d’étape à J+7, première transaction sous 7 jours au plus.', 'Appel à J+3, point à J+14.', 'Point à J+7, puis à J+30.', 'Aucun : le marchand est autonome.'], 0, 20, 'J+1, J+7, puis 1re transaction sous 7 jours au plus. Chaque appel est noté dans le CRM.'],
      ['Un associé détient 20 % de la société. Est-il un UBO ?', ['Oui', 'Non, le seuil est de 25 %.', 'Oui, s’il est gérant.', 'Oui, le seuil est de 10 %.'], 1, 20, 'Un UBO détient 25 % ou plus.'],
      ['Un dossier Standard contient un RCCM datant de 5 mois. Que fait-on ?', ['On approuve.', 'On rejette définitivement.', 'On demande des corrections (CHANGES_REQUESTED).', 'On ajoute le marchand à la liste noire.'], 2, 20, 'Le RCCM doit dater de moins de 3 mois : on demande une correction, on ne rejette pas.'],
      ['Le moteur KYC répond APPROVED. Qu’est-ce que cela signifie ?', ['C’est une garantie : on valide.', 'Les contrôles n’ont rien vu, ce n’est pas une garantie : on regarde soi-même.', 'Il n’est plus nécessaire d’ouvrir le dossier.', 'Le dossier part directement en production.'], 1, 20, 'Règle d’or : toujours regarder soi-même. « Approuver parce que c’est vert » est une erreur fréquente.'],
      ['Un dossier est signalé « douteux » si son trust score est inférieur à :', ['30', '50', '60', '80'], 2, 20, 'Trust score sous 60. À ne pas confondre avec le score de risque, HIGH à 60 ou plus.'],
      ['Sur la page Vérifications KYC, pour quel bouton le motif est-il facultatif ?', ['Approuver', 'Rejeter', 'Redemander', 'Aucun : le motif est toujours obligatoire.'], 0, 20, 'Approuver : motif facultatif. Rejeter : obligatoire. Redemander : le motif est envoyé au marchand.'],
      ['Que fait le bouton « Redemander » ?', ['Il rejette le dossier définitivement.', 'Il met la session en RESUBMISSION_REQUIRED et reverrouille le dashboard du marchand.', 'Il supprime le compte.', 'Il approuve le dossier à titre provisoire.'], 1, 20, 'Merchant Core reverrouille le dashboard jusqu’à la nouvelle soumission.'],
      ['Le screening sort un HIT qui s’avère être un homonyme. Que fait-on ?', ['On le passe en CONFIRMED_PEP.', 'On le passe en MANUAL_CLEAR, avec une note.', 'On l’ignore.', 'On le passe en SANCTION.'], 1, 20, 'MANUAL_CLEAR, toujours avec une note.'],
      ['Que provoque un CONFIRMED_SANCTION ?', ['Une vigilance renforcée.', 'L’approbation devient impossible.', 'Une revue le mois suivant.', 'Une approbation possible avec motif.'], 1, 20, 'L’approbation devient impossible. CONFIRMED_PEP, lui, entraîne une vigilance renforcée.'],
      ['Le score de risque HIGH, c’est :', ['60 ou plus, et c’est un indicateur, pas une décision.', '60 ou plus, avec un rejet automatique.', '80 ou plus.', 'Moins de 30.'], 0, 20, 'LOW < 30, MEDIUM 30–59, HIGH 60+. C’est un indicateur, pas une décision.'],
      ['Le KYB est approuvé, mais le marchand ne peut toujours pas encaisser. Qu’a-t-on oublié ?', ['D’activer l’application (En attente KYB → Active).', 'De rappeler le marchand.', 'De relancer le screening.', 'Rien, il faut attendre 48 h.'], 0, 20, 'Approuver le KYB ne suffit pas : il faut aussi activer l’application (PENDING_KYB → ACTIVE).'],
      ['Lesquels sont des signaux d’alerte ?', ['Nom différent entre pièce/RCCM/compte, volume sans rapport avec l’activité, même téléphone sur plusieurs marchands', 'Nom différent entre les documents, et marchand qui pose beaucoup de questions sur les frais', 'Volume sans rapport avec l’activité, et beaucoup de questions sur les frais', 'Les quatre situations citées sont des signaux d’alerte'], 0, 30, 'Poser des questions sur les frais n’est pas un signal d’alerte.'],
      ['La règle SOC S3 lève une alerte critique si un KYC est approuvé sans aucune pièce, ou moins de combien de minutes après la création du marchand ?', ['2', '10', '30', '60'], 1, 20, '10 minutes.'],
      ['« Le mouvement de tête du selfie suffit comme anti-fraude. »', ['Vrai', 'Faux'], 1, 20, 'Le mouvement de tête n’est pas un vrai anti-fraude : il faut regarder le selfie soi-même.'],
      ['Pour un grand compte, le pack contractuel PDF généré après approbation est :', ['Signé directement.', 'Un brouillon, avec revue juridique obligatoire avant signature.', 'Envoyé automatiquement au marchand pour signature.', 'Inutile.'], 1, 20, 'Le pack PDF est un brouillon : revue juridique obligatoire avant toute signature.'],
      ['Quel statut prend un dossier renvoyé au marchand pour corrections ?', ['RESUBMISSION_REQUIRED pour le KYB comme pour la session KYC.', 'CHANGES_REQUESTED pour le dossier KYB, RESUBMISSION_REQUIRED pour la session KYC.', 'RESUBMISSION_REQUIRED pour le dossier KYB, CHANGES_REQUESTED pour la session KYC.', 'REJECTED dans les deux cas.'], 1, 30, 'KYB : CHANGES_REQUESTED. Session KYC : RESUBMISSION_REQUIRED.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 5 — Astreinte, incidents et sécurité',
    description: 'Priorités, méthode d’incident, webhooks, SOC, Status page. Règle du transfuge : le porte-parole ne doit pas être du pôle Tech.',
    questions: [
      ['En combien de temps l’astreinte doit-elle prendre un incident P1 ?', ['5 min', '15 min, 24 h/24', '1 h', '4 h'], 1, 20, 'Prise en charge d’un P1 sous 15 min, 24 h/24. À ne pas confondre avec l’échéance SLA CRM d’un incident P1 : 1 h.'],
      ['Le post-mortem d’un P1, c’est :', ['Sous 24 h, pour désigner un responsable.', 'Sous 48 h, avec la cause, la durée, l’impact et les actions, sans chercher de coupable.', 'Dans la semaine, seulement si un client se plaint.', 'À la revue mensuelle.'], 1, 20, 'Post-mortem sous 48 h, sans chercher de coupable.'],
      ['Dans la méthode d’incident, quel est le bon ordre ?', ['Diagnostiquer avant de communiquer.', 'Communiquer avant de diagnostiquer.', 'Corriger avant de qualifier.', 'Rédiger le post-mortem avant de clôturer.'], 1, 20, 'La règle d’or : informer avant de réparer.'],
      ['On hésite entre P1 et P2. Que fait-on ?', ['On prend le niveau le plus bas.', 'On prend le niveau le plus haut.', 'On demande au marchand.', 'On attend d’en savoir plus.'], 1, 20, 'Dans le doute, on prend le niveau le plus haut.'],
      ['Un seul marchand ne reçoit plus ses notifications. Quelle priorité ?', ['P1', 'P2', 'P3', 'P4'], 2, 20, 'P3 : un marchand touché. Le P2 concerne plusieurs marchands, par exemple des notifications en file d’échec.'],
      ['Qui confirme une panne majeure sur la page Status ?', ['Le système, automatiquement.', 'Un humain.', 'Le PSP.', 'Le marchand.'], 1, 20, 'L’automatique s’arrête à « Panne partielle ». Panne majeure et retour à la normale sont des décisions humaines.'],
      ['« Marquer traité » un signal SOC :', ['Lève le gel du wallet.', 'Exige une conclusion, et ne lève ni le gel ni la suspension.', 'Supprime l’alerte.', 'Est réservé au Support.'], 1, 20, 'La levée du gel se fait depuis la fiche, après vérification.'],
      ['Une notification webhook a épuisé ses essais. Où part-elle ?', ['Elle est supprimée.', 'Dans la file d’échec (DLQ).', 'En e-mail au marchand.', 'Le marchand est suspendu.'], 1, 20, 'La notification part en file d’échec (DLQ). On la relance après réparation chez le marchand.'],
      ['Coupe-circuit : après 5 échecs consécutifs sur la même adresse, celle-ci est mise en pause pendant :', ['10 s', '60 s', '10 min', '1 h'], 1, 20, 'Pause de 60 s.'],
      ['Quel en-tête permet au marchand de vérifier la signature d’un webhook ?', ['X-GeniusPay-Delivery', 'X-GeniusPay-Signature', 'Authorization', 'X-Request-Id'], 1, 20, 'X-GeniusPay-Signature. X-GeniusPay-Delivery sert à dédoublonner.'],
      ['Comment passe un correctif de code en plein incident ?', ['À chaud, directement en production.', 'Par une branche et un déploiement, jamais à chaud.', 'Par SSH sur le serveur.', 'Par le marchand.'], 1, 20, 'Jamais à chaud.'],
      ['Une source de surveillance ne répond plus. Comment s’affiche-t-elle ?', ['Opérationnel', 'Inconnu', 'Panne majeure', 'Maintenance'], 1, 20, 'Une source muette passe en « Inconnu », jamais en « Opérationnel » : le silence n’est pas un « OK ».'],
      ['Le résumé soc:digest n’est pas arrivé à 07:00 UTC. Qu’est-ce que cela signifie ?', ['C’est normal : pas d’alerte, pas de résumé.', 'C’est un signal en soi : on vérifie le planificateur et la Sentinelle.', 'On l’ignore jusqu’au lendemain.', 'On redémarre tous les services.'], 1, 20, 'L’absence du résumé est un signal en soi.'],
      ['La Sentinelle SOC, c’est :', ['25 règles, toutes les 5 min.', '10 règles, toutes les heures.', '25 règles, une fois par jour.', '5 règles, chaque minute.'], 0, 20, '25 règles toutes les 5 min, en trois familles : S (fraude), A (attaques), H1 (service muet).'],
      ['Remettez dans l’ordre les étapes publiques d’un incident : Monitoring · Resolved · Investigating · Identified.', ['Investigating → Identified → Monitoring → Resolved', 'Monitoring → Investigating → Identified → Resolved', 'Identified → Investigating → Monitoring → Resolved', 'Investigating → Monitoring → Identified → Resolved'], 0, 30, 'Investigating → Identified → Monitoring → Resolved.'],
      ['Orange Money est en panne. Vers quoi oriente-t-on les clients ?', ['Vers l’attente du retour d’Orange.', 'Vers Wave, MTN ou Moov.', 'Vers la carte uniquement.', 'Vers les espèces.'], 1, 20, 'Wave, MTN ou Moov. Au retour d’Orange Money, on vérifie les callbacks en attente, puis on clôt l’incident.'],
      ['Une disponibilité de 99,9 % correspond à environ combien de minutes d’arrêt par mois ?', ['4', '43', '120', '430'], 1, 20, 'Environ 43 min par mois.'],
      ['« Sur un signal critique, le gel d’un wallet ou la suspension d’un marchand est définitif. »', ['Vrai', 'Faux'], 1, 20, 'Le gel et la suspension sont toujours réversibles.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 6 — Produit et offre Pro',
    description: 'Boucle produit, preuves, PostHog, roadmap, tarifs et arguments Pro. Règle du transfuge : le porte-parole ne doit être ni du pôle Produit, ni du pôle Croissance.',
    questions: [
      ['Quelle est la première étape de la boucle produit ?', ['Discovery', 'Terrain', 'Backlog', 'Mesure'], 1, 20, 'La boucle : Terrain → Discovery → Backlog → Livraison → Mesure → Apprendre.'],
      ['Comment regroupe-t-on les signaux remontés ?', ['Par marchand.', 'Par cause racine.', 'Par date.', 'Par canal.'], 1, 20, 'On regroupe par cause racine, pas par marchand.'],
      ['Quelles sont les preuves attendues pour un item de backlog ?', ['Le ticket, PostHog, la reproduction en Sandbox et une ligne de journal', 'Le ticket, PostHog et l’avis d’un collègue', 'PostHog, une ligne de journal et l’avis d’un collègue', 'Les cinq : ticket, PostHog, Sandbox, journal et avis d’un collègue'], 0, 30, 'Les quatre preuves : ticket, PostHog, reproduction en Sandbox, ligne de journal.'],
      ['Complétez : « Une priorité sans chiffre est… »', ['… une urgence.', '… une opinion.', '… un risque.', '… un item.'], 1, 20, '« Une priorité sans chiffre est une opinion. »'],
      ['Cette semaine, il y a eu 30 prises en charge pour 6 000 transactions. Combien de tickets pour 100 transactions ?', ['0,2', '0,5', '5', '2'], 1, 30, '30 ÷ 6 000 × 100 = 0,5. Aucun écran ne le calcule : on le fait à la main chaque lundi.'],
      ['Un pic de tickets apparaît pendant une panne partielle. C’est :', ['Un item de backlog.', 'Un incident pour l’astreinte, pas un item de backlog.', 'Un feedback.', 'Rien à faire.'], 1, 20, 'Un pic de tickets pendant une panne relève de l’astreinte, pas du backlog.'],
      ['Comment reproduit-on le bug d’un marchand ?', ['Avec la clé API du marchand.', 'En Sandbox, jamais avec la clé d’un marchand.', 'En production, avec un petit montant.', 'En demandant au marchand de recommencer.'], 1, 20, 'Les clés de test commencent par pk_sandbox_ et sk_sandbox_.'],
      ['Quel nom d’événement PostHog respecte la règle ?', ['PaymentClick', 'checkout_pay_clicked', 'click_pay_user_email', 'Paiement cliqué'], 1, 20, 'La règle : snake_case, au passé, sans donnée personnelle.'],
      ['Quelles sont les colonnes d’une roadmap produit ?', ['T1, T2, T3', 'Maintenant, Ensuite, Plus tard', 'Urgent, Important, Secondaire', 'À faire, En cours, Fait'], 1, 20, 'La roadmap tient sur une page, revue chaque mois avec le CPO.'],
      ['Quel est le prix de l’offre Pro ?', ['5 000 XOF par mois, plus 1 % + 100 XOF par paiement.', '10 000 XOF par mois, 1 % par paiement réussi, sans fixe.', '10 000 XOF par mois, et tout est gratuit ensuite.', '1 % + 100 XOF par paiement, sans abonnement.'], 1, 20, 'Pro : 10 000 XOF/mois et 1 % sans fixe. Standard : 100 XOF + 1 %. Les frais du partenaire s’ajoutent dans les deux cas.'],
      ['À partir de combien de paiements par mois l’offre Pro devient-elle rentable pour le marchand ?', ['50', '100', '150', '500'], 1, 20, 'À 100 paiements/mois, les 100 XOF de fixe évités font 10 000 XOF — le prix de l’abonnement.'],
      ['Kadé fait 40 paiements de 10 000 XOF par mois et demande Pro « pour payer moins ». Que répond-on ?', ['Pro lui fera économiser de l’argent.', 'Pro lui coûterait 6 000 XOF de plus par mois. On ne le propose que pour ses fonctions, et on le dit franchement.', 'Les deux offres coûtent la même chose.', 'On ne parle pas des frais.'], 1, 30, 'Standard : 40 × 200 = 8 000. Pro : 40 × 100 + 10 000 = 14 000 — soit 6 000 de plus.'],
      ['L’abonnement Pro se souscrit :', ['Par marchand.', 'Par application.', 'Par utilisateur.', 'Par pays.'], 1, 20, 'Pro se souscrit par application. Le droit Multi-app est accordé au marchand dès qu’une de ses apps est Pro.'],
      ['Multi-app, c’est :', ['Les 2 premières applications gratuites.', 'Les 3 premières applications gratuites ; la 4e et les suivantes demandent Pro.', 'Toutes les applications demandent Pro.', 'Les 5 premières applications gratuites.'], 1, 20, 'Les 3 premières applications sont gratuites.'],
      ['Associez la question de découverte à la fonction Pro qu’elle révèle : a. ses fournisseurs · b. un partage de revenus · c. des montants mensuels · d. un besoin d’argent vite.', ['a Payouts · b Split payments · c Subscriptions · d Cashout Express', 'a Split payments · b Payouts · c Cashout Express · d Subscriptions', 'a Payouts · b Subscriptions · c Split payments · d Cashout Express', 'a Cashout Express · b Split payments · c Subscriptions · d Payouts'], 0, 30, 'a Payouts · b Split payments · c Subscriptions · d Cashout Express.'],
      ['Objection : « Je suis engagé ? » Que répond-on ?', ['Oui, pour 12 mois.', 'Non, la résiliation prend effet en fin de période.', 'Oui, pour 3 mois.', 'Non, mais il y a des frais de résiliation.'], 1, 20, 'Pas d’engagement : la résiliation prend effet en fin de période.'],
      ['Quel est le suivi après la souscription ?', ['J+1 l’activation, J+7 la première utilisation, J+30 le point avant renouvellement.', 'J+3, puis J+30.', 'Un seul appel, à J+30.', 'Aucun suivi.'], 0, 20, 'J+1 l’activation, J+7 la première utilisation, J+30 le point avant renouvellement.'],
      ['Dans le pipeline du lundi, un marchand « Actif » est un marchand qui :', ['A payé son abonnement.', 'A utilisé au moins une fonction Pro.', 'S’est connecté dans la semaine.', 'Fait plus de 100 paiements par mois.'], 1, 20, '« Actif » : au moins une fonction Pro utilisée.'],
      ['Quand l’offre Pro s’active-t-elle ?', ['Dès le clic sur « Souscrire ».', 'Après la confirmation du paiement.', 'Après l’appel du commercial.', 'Sous 48 h.'], 1, 20, 'Pro s’active après la confirmation du paiement, par le solde GeniusPay ou par Mobile Money.'],
      ['« Avec Pro, les frais du partenaire de paiement (Orange, Wave, MTN…) disparaissent. »', ['Vrai', 'Faux'], 1, 20, 'L’abonnement « ne rend pas tout gratuit » : les frais du partenaire s’ajoutent toujours.'],
    ],
  },
  {
    title: 'QCM V4 · Manche 7 — Chiffres, objectifs et CA',
    description: 'Panier moyen, charges, objectif Conseil, revenus Pro, leviers de croissance. Réponse libre pour tous les porte-parole.',
    questions: [
      ['Quel est le panier moyen mesuré à J75 ?', ['2 000 XOF', '5 539 XOF', '10 000 XOF', '12 000 XOF'], 1, 20, '5 539 XOF, soit 102,47 M de volume pour 18 500 transactions.'],
      ['À combien s’élèvent les charges fixes mensuelles ?', ['1,88 M XOF', '4,6 M XOF', '8,43 M XOF', '13 M XOF'], 1, 20, '4,6 M XOF par mois.'],
      ['Quel est l’objectif de CA mensuel présenté au Conseil ?', ['Environ 4,5 à 6 M XOF', 'Environ 13 M XOF', 'Environ 1,88 M XOF', 'Environ 30 M XOF'], 1, 20, 'Environ 13 M : le mémo arrondit à 13,04 M, le calcul exact donne 13,03 M.'],
      ['Combien représentent 500 abonnés Pro ?', ['500 000 XOF par mois', '5 M XOF par mois', '13 M XOF par mois', '1,5 M XOF par mois'], 1, 20, '500 × 10 000 = 5 M par mois.'],
      ['Combien un abonné Pro rapporte-t-il par jour ?', ['100 XOF', '333 XOF', '1 000 XOF', '10 000 XOF'], 1, 20, '10 000 ÷ 30 ≈ 333 XOF, soit environ 1,7 paiement Standard de 10 000.'],
      ['Quel est l’objectif d’équipe en transactions réussies par jour ?', ['100 à 200', '600 à 1 000', '2 000 à 3 000', '62 000'], 1, 20, '600 à 1 000 transactions réussies par jour.'],
      ['Quel est l’objectif d’équipe en gain GeniusPay par jour, avant charges ?', ['15 000 à 20 000 XOF', '150 000 à 200 000 XOF', '1,5 à 2 M XOF', '13 M XOF'], 1, 20, '150 000 à 200 000 XOF par jour.'],
      ['Qu’est-ce qu’un marchand actif ?', ['Un marchand qui s’est connecté dans la semaine.', 'Un marchand qui encaisse au moins un paiement réussi.', 'Un marchand dont le KYC est approuvé.', 'Un marchand abonné Pro.'], 1, 20, 'Un marchand actif encaisse au moins un paiement réussi.'],
      ['Quand les frais GeniusPay sont-ils perçus ?', ['À chaque tentative de paiement.', 'Uniquement sur un paiement réussi.', 'Même sur les paiements échoués.', 'À l’inscription.'], 1, 20, 'Les frais ne sont perçus que sur un paiement réussi.'],
      ['Au panier mesuré de 5 539 XOF, combien GeniusPay gagne-t-il environ sur une transaction Standard ?', ['55 XOF', '100 XOF', '155 XOF', '200 XOF'], 2, 30, '100 + 1 % × 5 539 ≈ 155 XOF. En Pro : environ 55 XOF.'],
      ['Pour atteindre 13 M XOF/mois au panier mesuré, avec 500 abonnés, la moitié des transactions en Pro et 1,5 M d’autres services, combien faut-il environ de transactions par jour ?', ['600', '1 000', '2 050', '5 000'], 2, 30, 'Environ 2 056 par jour (≈ 61 700 par mois). À 10 000 de panier, il en faudrait environ 1 444.'],
      ['Une fois les charges fixes payées sur l’objectif Conseil, il reste environ 8,43 M XOF. Qu’est-ce que c’est ?', ['Le bénéfice.', 'Pas une prévision de bénéfice : il faut encore couvrir les coûts variables.', 'La trésorerie disponible.', 'Le dividende.'], 1, 20, 'Il reste les coûts variables à couvrir : ce n’est pas une prévision de bénéfice.'],
      ['Au panier réel, combien des trois paliers (Démarrage, Cible, Ambition) atteignent 13 M XOF par mois ?', ['Aucun', '1', '2', '3'], 0, 20, 'Aucun palier n’y arrive : environ 3,3 M, 5,3 M et 8,2 M par mois.'],
      ['Quels sont les deux leviers pour atteindre 13 M XOF ?', ['Le volume de transactions et le panier.', 'La baisse des prix et la publicité.', 'Le recrutement et les locaux.', 'La réduction des charges et des salaires.'], 0, 20, 'Le volume de transactions par marchand actif, et des marchands au panier plus élevé.'],
      ['Quels sont les revenus des 30 derniers jours mesurés à J75 ?', ['0,5 M XOF', '1,88 M XOF', '4,71 M XOF', '13 M XOF'], 1, 20, '1,88 M sur 30 jours. 4,71 M est le cumul sur les 75 jours.'],
    ],
  },
  {
    title: 'QCM V4 · Finale — Mises en situation',
    description: 'Mises en situation transversales : les équipes discutent puis votent. Réponse libre pour tous les porte-parole.',
    questions: [
      ['Un marchand écrit sur WhatsApp : « MTN a débité mon client de 25 000 XOF, et je ne vois rien chez moi. » Actions proposées : A. PEC en interne avec [WhatsApp] dans le sujet · B. Vérifier la transaction et relancer le webhook · C. Promettre un remboursement sous 24 h · D. Si réussie sans crédit : Escaladé puis Réaffecter au N2 finance · E. Créditer le wallet à la main. Quelles actions sont justes ?', ['A, B et D', 'A, B, D et E', 'A, C et D', 'B, C et E'], 0, 30, 'A, B et D. On ne promet jamais de remboursement et on ne crédite pas à la main : le N1 ne touche jamais à l’argent.'],
      ['Vendredi, 17 h. Quatre marchands signalent que plus rien ne passe par Orange Money. Actions proposées : A. Incident P1, l’astreinte prend sous 15 min · B. Incident « Panne partielle » sur le composant Orange Money dans Status · C. Le Produit crée un item de backlog par ticket · D. Le Support répond avec un message unique et oriente vers Wave, MTN ou Moov · E. Le système confirme seul la panne majeure. Quelles actions sont justes ?', ['A, B et D', 'A, B, C et D', 'B, D et E', 'A, B et E'], 0, 30, 'A, B et D. Le pic de tickets relève de l’incident, pas du backlog ; la panne majeure est une décision humaine.'],
      ['Un marchand inscrit il y a 8 minutes a déjà son KYC approuvé et reçoit un gros encaissement. Affirmations : A. La Sentinelle SOC lève une alerte critique (règle S3) · B. On peut geler le wallet ou suspendre le marchand — toujours réversible · C. « Marquer traité » le signal suffit à lever le gel · D. Cindy Zon reprend le dossier et regarde elle-même pièces et selfie. Quelles affirmations sont justes ?', ['A, B et D', 'A, B, C et D', 'A et D', 'B, C et D'], 0, 30, 'A, B et D. « Marquer traité » ne lève pas le gel.'],
      ['Un marchand réalise 40 paiements de 10 000 XOF par mois. Il veut Pro « parce que c’est moins cher ». Quelle réponse du commercial est la bonne ?', ['Standard : 40 × 200 = 8 000 XOF ; Pro : 40 × 100 + 10 000 = 14 000 XOF, soit 6 000 de plus. On le dit franchement et on ne propose Pro que pour ses fonctions.', 'Pro lui fera économiser : les frais du partenaire disparaissent avec l’abonnement.', 'À ce volume, les deux offres coûtent la même chose : il peut prendre Pro sans risque.', 'On évite le sujet des frais et on vante les fonctions Pro.'], 0, 30, 'Sous 100 paiements/mois, Pro n’est pas moins cher. On le dit, et on explore les besoins de fonctions (payouts, split, abonnements, cashout express).'],
      ['En janvier, la Finance découvre une erreur de frais sur novembre, déjà clôturé. Qui fait quoi, et comment ?', ['On ne touche pas à novembre : régularisation sur une période ouverte, et règle des 4 yeux — celui qui prépare ne valide pas.', 'On rouvre la période de novembre pour corriger l’écriture.', 'On passe l’écriture de correction directement sur novembre, avec l’accord de la CFO.', 'On supprime l’écriture fautive du ledger.'], 0, 30, 'Après clôture, plus aucune écriture sur la période. Régularisation sur période ouverte + séparation des tâches.'],
      ['Dossier Kadé : SARL, 2 associés à 60 % et 40 %, RCCM de 5 mois. KYC de la gérante en MANUAL_REVIEW, trust score 54, verso flou. Quel enchaînement de décisions est correct ?', ['RCCM > 3 mois → KYB en CHANGES_REQUESTED ; les 2 associés sont UBO (≥ 25 %) ; KYC douteux → Redemander (verso flou) ; après approbation, activer l’application ; appel J+1, point J+7.', 'On approuve le KYB malgré le RCCM ancien, on active l’application : le KYC vert du moteur suffit.', 'Rejet immédiat du dossier : un RCCM de 5 mois et un trust score < 60 sont éliminatoires.', 'On active d’abord l’application pour débloquer le marchand, puis on demande les corrections.'], 0, 30, 'Corrections d’abord, UBO aux deux associés, Redemander avec motif clair, activer l’app après approbation, puis suivi J+1/J+7.'],
      ['Combien de transactions GeniusPay a-t-il réalisées dans ses 75 premiers jours ?', ['9 800', '18 500', '31 200', '62 000'], 1, 30, '18 500 transactions — 102,47 M XOF de volume, 4,71 M XOF de revenus.'],
    ],
  },
]

async function main() {
  const existing = await prisma.teacher.findUnique({ where: { email } })
  if (!existing && !jeremiePassword) {
    console.error('Compte absent : définissez JEREMIE_PASSWORD (ex. JEREMIE_PASSWORD=xxx npm run seed:v4-qcm -w server).')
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
