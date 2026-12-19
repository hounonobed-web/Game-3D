# Pack de contenu premium — objectif 50 Mo+

Ce document distingue la taille cible de la taille réellement livrée. Aucun fichier de remplissage ne doit être ajouté pour gonfler l'APK.

## Budget cible de contenu compressé

| Contenu | Quantité | Budget cible |
|---|---:|---:|
| Modèles GLB des voitures (LOD et pièces) | 20 | 22 Mo |
| Environnements et accessoires 3D | 8 circuits | 12 Mo |
| Textures PBR (albédo, normal, roughness) | 8 ensembles | 12 Mo |
| Audio moteur, pneus, impacts et ambiances | banque audio | 6 Mo |
| UI, icônes, effets et particules | pack | 3 Mo |
| **Total de contenu visé** | | **55 Mo** |

La taille finale de l'APK dépendra du niveau de compression, des ressources natives et des doublons retirés par Android. La cible est un APK réellement riche, pas un fichier artificiellement gonflé.

## Ordre de production

1. Remplacer progressivement les silhouettes de voitures procédurales par des modèles GLB originaux, avec versions LOD pour les téléphones modestes.
2. Produire des packs PBR distincts pour l'asphalte, les pneus, le métal, le sable, la végétation, la roche et les surfaces mouillées.
3. Créer des accessoires propres à chaque circuit : bâtiments, tribunes, arbres, lampadaires, panneaux et objets de décor.
4. Ajouter des sons originaux de moteur, turbo, pneus, collisions légères, pluie et ambiance.
5. Vérifier les licences et conserver les sources des ressources externes ; privilégier les créations originales et les licences autorisant la redistribution dans l'APK.

## Contraintes Android

- Charger les textures et modèles à la demande et libérer les ressources des scènes quittées.
- Prévoir des LOD et des textures adaptées à la mémoire disponible.
- Garder les commandes tactiles réactives et limiter les ombres coûteuses sur les appareils modestes.
- Mesurer la taille de l'APK et les FPS sur un téléphone réel après chaque pack.

## État actuel

Les décors et plusieurs détails de véhicules sont générés en 3D par le code. Ce travail améliore le rendu, mais n'augmente pas à lui seul l'APK de plusieurs dizaines de mégaoctets. La dernière compilation vérifiée précédant les toutes dernières modifications était d'environ 3,94 Mo. L'objectif de 50 Mo+ n'est donc pas encore atteint ; il nécessite l'intégration des véritables packs d'assets décrits ci-dessus.
