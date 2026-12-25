import { Building2, Factory, Home, Network, Store, Warehouse } from 'lucide-react';

export const projects = [
  { id: 'maison', icon: Home, label: 'Maison ou villa', title: 'Sécuriser une maison à Abidjan',
    summary: 'Voir qui sonne et surveiller les accès depuis votre téléphone.',
    checks: ['Localiser le portail, les portes et les passages à surveiller.', 'Vérifier la couverture Wi-Fi et les possibilités de câblage.', 'Définir qui recevra les alertes et qui pourra ouvrir le portail.'],
    options: ['Vidéosurveillance', 'Alarme intrusion', 'Vidéophone'], search: 'caméra', size: 'Accès ou zones à couvrir' },
  { id: 'immeuble', icon: Building2, label: 'Immeuble résidentiel', title: 'Vidéophonie et accès des immeubles à Abidjan',
    summary: 'Identifier les visiteurs et ouvrir l’entrée depuis chaque logement.',
    checks: ['Compter les entrées, les appartements et les postes intérieurs.', 'Faire tester les câbles existants avant de décider de les réutiliser.', 'Prévoir les badges et la gestion des accès lors des déménagements.'],
    options: ['Vidéophone collectif', 'Accès par badge', 'Caméras des parties communes'], search: 'interphone', size: 'Nombre de logements' },
  { id: 'commerce', icon: Store, label: 'Boutique ou commerce', title: 'Installation de caméras pour un commerce à Abidjan',
    summary: 'Garder un œil sur la caisse, les entrées et les réserves.',
    checks: ['Définir le niveau de détail souhaité aux caisses et aux entrées.', 'Vérifier les contre-jours en vitrine et l’éclairage après fermeture.', 'Choisir la durée de conservation et tester la relecture des images.'],
    options: ['Vidéosurveillance', 'Alarme intrusion', 'Pointage du personnel'], search: 'caméra', size: 'Zones à surveiller' },
  { id: 'entreprise', icon: Factory, label: 'Entreprise', title: 'Contrôle d’accès et pointage en entreprise',
    summary: 'Organiser les accès du personnel et suivre les horaires.',
    checks: ['Recenser les portes, les effectifs et les horaires de travail.', 'Préciser les autorisations des salariés, des prestataires et des visiteurs.', 'Définir les rapports de présence à remettre aux responsables.'],
    options: ['Contrôle d’accès', 'Pointage du personnel', 'Vidéosurveillance'], search: 'pointeuse', size: 'Nombre de personnes' },
  { id: 'entrepot', icon: Warehouse, label: 'Entrepôt ou chantier', title: 'Sécurité des entrepôts et des sites industriels',
    summary: 'Surveiller les livraisons et détecter les intrusions après fermeture.',
    checks: ['Repérer les portails, les quais et les limites du terrain.', 'Mesurer les distances et vérifier l’éclairage et l’alimentation.', 'Définir qui intervient en cas d’alerte et tester la transmission.'],
    options: ['Protection périmétrique', 'Suivi des véhicules', 'Vidéosurveillance'], search: 'alarme', size: 'Accès ou zones à couvrir' },
  { id: 'multisite', icon: Network, label: 'Plusieurs sites', title: 'Supervision de plusieurs sites en Côte d’Ivoire',
    summary: 'Retrouver les images et les événements de vos agences au siège.',
    checks: ['Recenser les équipements et les connexions de chaque site.', 'Préciser les droits de consultation au siège et en agence.', 'Valider le fonctionnement sur un premier site avant le déploiement général.'],
    options: ['Supervision vidéo', 'Gestion des accès', 'Maintenance multisite'], search: 'NVR', size: 'Nombre de sites' },
];

export function findProject(id: string | null) {
  return projects.find(p => p.id === id);
}

export const serviceTopics = {
  installation: 'Installation et configuration',
  maintenance: 'Maintenance et support',
  audit: 'Conseil et audit',
  noel: 'Offre de Noël • installation à Abidjan',
  devis: 'Étude de site',
} as const;
