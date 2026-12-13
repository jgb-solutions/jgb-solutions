import type { OfferedServiceSlug, ServiceText } from '@/lib/services'
import { frenchText } from '@/lib/i18n'

/**
 * The offered services in French, by slug. Same lists, in the same order, as the English text in
 * src/lib/services.ts (src/lib/services.test.ts checks the shapes match). Written for readers in
 * Québec, France and Haiti alike: plain international French, "vous", no prices.
 */
export const SERVICES_FR: Record<OfferedServiceSlug, ServiceText> = frenchText({
  websites: {
    title: 'Sites web',
    shortDescription: 'Des sites sur mesure, rapides, clairs et pensés pour convertir.',
    description:
      'Nous concevons et développons des sites professionnels, beaux sur tous les écrans et rapides à charger. De la page d’accueil unique à l’application web complète, nous nous occupons du design, du développement et de la mise en ligne.',
    offerings: [
      'Design de site sur mesure',
      'Développement adaptatif, pensé d’abord pour le mobile',
      'Commerce en ligne et systèmes de réservation',
      'Optimisation des performances',
      'Maintenance et mises à jour continues',
    ],
    highlights: [
      {
        title: 'Pensé d’abord pour le mobile',
        text: 'La plupart des visiteurs arrivent sur téléphone : chaque page est d’abord conçue pour les petits écrans, puis adaptée aux plus grands.',
      },
      {
        title: 'Rapide à charger',
        text: 'Des pages légères et des images optimisées, pour que personne ne parte avant l’affichage de votre site.',
      },
      {
        title: 'Facile à tenir à jour',
        text: 'Modifiez vous-même vos textes, vos photos et vos offres, ou confiez-nous les mises à jour.',
      },
    ],
  },
  'mobile-apps': {
    title: 'Applications mobiles',
    shortDescription: 'Des applications fluides pour iOS et Android.',
    description:
      'Nous vous aidons à concrétiser votre idée d’application, avec une expérience soignée, une interface élégante et un développement fiable, qu’il s’agisse d’une première version ou d’un produit prêt pour la production.',
    offerings: [
      'Design UI/UX de l’application',
      'Développement multiplateforme',
      'Prototypes et tests utilisateurs',
      'Accompagnement pour la publication dans les boutiques',
      'Améliorations après le lancement',
    ],
    highlights: [
      {
        title: 'iOS et Android',
        text: 'Un seul code pour les deux plateformes : les coûts restent maîtrisés et les deux applications évoluent ensemble.',
      },
      {
        title: 'Testée avant d’être développée',
        text: 'Des prototypes cliquables vous permettent d’essayer l’idée avec de vrais utilisateurs avant le début du développement.',
      },
      {
        title: 'Jusque dans les boutiques',
        text: 'Nous préparons les fiches et les captures d’écran, et nous gérons la validation sur l’App Store et Google Play.',
      },
    ],
  },
  'social-media': {
    title: 'Réseaux sociaux',
    shortDescription: 'Du contenu régulier et une communauté qui grandit.',
    description:
      'Nous gérons votre présence sur les réseaux sociaux pour que vous puissiez vous concentrer sur votre entreprise. De la planification du contenu à la publication et aux échanges avec votre communauté, votre marque reste active et professionnelle.',
    offerings: [
      'Stratégie et calendrier de contenu',
      'Création et programmation des publications',
      'Animation de la communauté',
      'Définition du ton de votre marque',
      'Rapports de performance',
    ],
    highlights: [
      {
        title: 'Un plan, pas des publications au hasard',
        text: 'Un calendrier mensuel construit autour de vos offres, de vos événements et de vos périodes fortes.',
      },
      {
        title: 'Une seule voix partout',
        text: 'Des publications, des légendes et des réponses qui ressemblent à votre entreprise, sur chaque plateforme.',
      },
      {
        title: 'Des rapports clairs',
        text: 'Un bilan mensuel simple de ce qui a fonctionné, pour faire mieux le mois suivant.',
      },
    ],
  },
  shopify: {
    title: 'Boutiques en ligne Shopify',
    shortDescription: 'Des boutiques Shopify prêtes à vendre dès le premier jour.',
    description:
      'Nous créons des boutiques en ligne Shopify pour les petites et moyennes entreprises ; c’est notre plateforme de commerce en ligne de prédilection. Nous configurons vos produits, les paiements, les taxes et la livraison, en français et en anglais, et nous vous apprenons à gérer la boutique vous-même.',
    offerings: [
      'Une nouvelle boutique, conçue et personnalisée selon vos besoins',
      'Des produits et des collections organisés pour que vos clients s’y retrouvent',
      'Paiements, taxes et livraison configurés pour le Canada',
      'Votre boutique en français et en anglais',
      'Les bases du référencement, pour que les moteurs de recherche trouvent vos produits',
      'Une inscription à la lettre d’information, avec une réduction de bienvenue',
      'Les applications dont votre boutique a besoin, installées et configurées',
      'Une formation pour ajouter des produits et traiter les commandes vous-même',
      '30 jours de soutien après le lancement',
      'Le transfert de votre boutique depuis Wix, Square ou WooCommerce',
      'Un forfait d’entretien mensuel, sur demande',
    ],
    badge: 'Nous sommes partenaires Shopify',
    highlights: [
      {
        title: 'Prête à prendre des commandes',
        text: 'Paiements, taxes, frais de livraison et politiques sont configurés et testés avant le lancement : la première commande passe sans accroc.',
      },
      {
        title: 'Bilingue dès le départ',
        text: 'Votre boutique, vos produits et vos courriels en français et en anglais, pour vos clients du Québec et du reste du Canada.',
      },
      {
        title: 'Elle vous appartient',
        text: 'La boutique est à votre nom, dans votre compte. Nous vous montrons comment ajouter des produits et traiter les commandes, et nous restons disponibles ensuite.',
      },
    ],
    audience: [
      {
        title: 'Artisans et petites marques',
        text: 'Vous fabriquez ou sélectionnez vos produits et voulez une boutique qui les met en valeur.',
      },
      {
        title: 'Marques en croissance ou établies',
        text: 'Votre entreprise grandit et il vous faut une boutique qui suit : plus de produits, de commandes et de clients.',
      },
      {
        title: 'Commerces qui se lancent en ligne',
        text: 'Vous vendez en personne ou sur les réseaux sociaux et voulez réunir commandes et paiements au même endroit.',
      },
      {
        title: 'Boutiques sur une autre plateforme',
        text: 'Votre boutique tourne sur Wix, Square ou WooCommerce et vous voulez passer à Shopify.',
      },
    ],
    caseStudyPoints: [
      'Six collections : sacs à main, pochettes, portefeuilles, colliers, bracelets et sandales',
      'La boutique en français et en anglais',
      'Carte, PayPal, Shop Pay, Apple Pay et Google Pay au paiement',
      'Livraison partout au Canada et vers les États-Unis',
      'Une inscription à la lettre d’information, avec 10 % de réduction sur la première commande',
    ],
    faq: [
      {
        question: 'Combien coûte une boutique ?',
        answer:
          'Chaque boutique est différente : nous établissons donc un devis pour chaque projet. Dites-nous ce que vous vendez et ce dont vous avez besoin, et nous vous envoyons un devis clair après un court appel.',
      },
      {
        question: 'Est-ce que je paie Shopify séparément ?',
        answer:
          'Oui. Shopify vous facture directement son abonnement mensuel et ses frais de paiement. Notre travail est facturé à part, et nous vous aidons à choisir le bon forfait.',
      },
      {
        question: 'À qui appartient la boutique ?',
        answer:
          'À vous. La boutique est créée à votre nom, et vous gardez un accès complet à celle-ci, à vos produits et à vos clients.',
      },
      {
        question: 'Combien de temps faut-il ?',
        answer:
          'Cela dépend du nombre de produits et de ce qu’il faut configurer. Nous vous donnons un échéancier avec le devis, avant le début des travaux.',
      },
      {
        question: 'Pouvez-vous transférer ma boutique depuis Wix, Square ou WooCommerce ?',
        answer:
          'Oui. Nous transférons vos produits, vos collections et votre contenu vers Shopify et nous mettons en place des redirections, pour que les liens vers vos anciennes pages continuent de fonctionner.',
      },
      {
        question: 'Ma boutique sera-t-elle en français et en anglais ?',
        answer:
          'Oui, si vous le souhaitez. Nous configurons les deux langues, pour que chaque client puisse faire ses achats dans la sienne.',
      },
      {
        question: 'Que se passe-t-il après le lancement ?',
        answer:
          'Vous bénéficiez de 30 jours de soutien pour vos questions et les corrections. Ensuite, un forfait d’entretien mensuel peut couvrir les mises à jour, les nouveaux produits et les petits changements.',
      },
    ],
  },
})
