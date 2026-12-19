# Roi du Drift — Android

Portage Android du jeu 3D Astrocade « Roi du Drift / King of Drift », construit avec Three.js, Vite et Capacitor.

## Compiler l'APK
1. Ouvrir l'onglet **Actions** du dépôt GitHub.
2. Lancer **Build Android APK** avec **Run workflow**, ou pousser un commit sur `main`.
3. Télécharger l'artefact `roi-du-drift-android-debug` à la fin du workflow.
4. L'APK de test se trouve dans `app-debug.apk`.

## Commandes locales
```bash
npm install
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

Le premier APK produit est un APK debug destiné aux essais. Une version de publication nécessite une signature Android dédiée.

## Contenu
- Vingt voitures personnalisables avec feux stop réactifs, rétroviseurs, prises d'air et freins détaillés ; huit circuits 3D, asphalte texturé, rochers instanciés et tribunes.
- Son moteur, turbo et crissement avec interrupteur marche/arrêt dans le menu.
- Trois profils graphiques sélectionnables : Éco (résolution réduite sans ombres), Normal et Ultra (résolution supérieure avec ombres).
- Cinq ambiances météo (sec, pluie animée, brume, nuit et cycle jour/nuit), avec projecteurs avant et asphalte brillant sous la pluie.
- Cinq angles de caméra, dont une vue cockpit avec tableau de bord.
- Garage, carrière, rival tandem, score des juges, améliorations et classements locaux.
- Commandes tactiles et clavier, français / anglais.
- Sauvegarde locale sur l'appareil.
- Modes hors ligne : carrière, entraînement libre, contre-la-montre en trois tours et championnat de cinq manches.
- Contre-la-montre : trois tours, chronomètre, meilleur tour de la session et record total sauvegardé par circuit.
- Boîte automatique ou manuelle, avec commandes tactiles de changement de rapport et touches Q/E au clavier.
- Dégâts après sortie de piste, perte de puissance et réparations payantes au garage.
- Cycle jour/nuit dynamique et exploits de carrière supplémentaires.
