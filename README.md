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
- Douze voitures personnalisables et huit circuits 3D.
- Cinq ambiances météo (sec, pluie animée, brume, nuit et cycle jour/nuit) avec éclairage et brouillard adaptés.
- Quatre angles de caméra, dont une poursuite basse.
- Garage, carrière, rival tandem, score des juges, améliorations et classements locaux.
- Commandes tactiles et clavier, français / anglais.
- Sauvegarde locale sur l'appareil.


## Conduite avancée (mise à jour)
- Boîte automatique ou manuelle sélectionnable avant la course ; commandes tactiles de passage de rapports et touches Q/E sur clavier.
- Mouvement visuel de caisse lié à l'angle de braquage et à la vitesse.

- Modes hors ligne : carrière, entraînement libre et championnat de cinq manches.
- Boîte automatique ou manuelle, avec commandes tactiles de changement de rapport.
- Dégâts après sortie de piste, perte de puissance et réparations payantes au garage.
- Exploits de carrière supplémentaires et progression persistante.
