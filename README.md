# Mon Coach Salle

Appli de musculation pour débutant complet, installable sur iPhone (PWA) :
séance guidée pas à pas, animation de chaque exercice sur sa machine, poids calculés et progression automatique, nutrition et guide de la première fois.

Aucune dépendance, aucun build : des fichiers statiques.

## Lancer en local

```bash
cd coach-salle
python3 -m http.server 8765
```

Puis ouvre http://localhost:8765 (ou http://IP-DU-MAC:8765 depuis l'iPhone, sur le même Wi-Fi).

## Installer sur iPhone

1. Ouvre l'adresse de l'appli dans **Safari**.
2. Touche le bouton **Partager** (carré avec une flèche), puis **Sur l'écran d'accueil**.
3. L'icône « Coach Salle » apparaît. L'appli s'ouvre en plein écran.

Le mode hors ligne (utiliser l'appli à la salle sans réseau) ne fonctionne qu'une fois l'appli hébergée en HTTPS (GitHub Pages, Netlify…).

## Structure

- `js/rig.js` : moteur d'animation (personnage en cinématique inverse et machines)
- `js/data.js` : exercices, séances, contenu du guide
- `js/store.js` : sauvegarde sur le téléphone, logique du coach (poids de départ, progression, nutrition)
- `js/app.js` : écrans et navigation
- `sw.js` : cache hors ligne
- `tools/` : pages de test (aperçu des animations, test du parcours de séance)

Après une modification, augmente `VERSION` dans `sw.js` pour que les téléphones récupèrent la nouvelle version.
