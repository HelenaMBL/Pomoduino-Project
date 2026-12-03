# Pomoduino : les bases du site

## Le but

Le site est le point d'entrée de Pomoduino. Il sert à deux choses :

- **se concentrer** avec un minuteur Pomodoro (25 min de travail, 5 min de pause) qui bloque les distractions ;
- **apprendre l'électronique** avec des notices « LEGO » pas à pas, dont la première sert à construire le robot timer Arduino.

## Les pages

| Page | Rôle | Priorité |
|---|---|---|
| **Minuteur** (accueil) | Pomodoro 25/5, système de vies, sessions du jour | 1 |
| **Notices** | Liste des projets, puis une notice étape par étape : pièces, câblage, code, « comprendre » | 1 |
| **Appareils** | Solution 1 : appareils liés au PC et applis bloquées. Solution 2 : état du coffre-fort | 2 (maquette) |
| **Le projet** | Problème, solution, équipe, ODD | 3 |

## Les règles du système de vies

- On commence avec 3 vies.
- Quitter la page pendant une session de travail fait perdre une vie.
- Terminer une session complète fait regagner une vie (3 au maximum).
- À 0 vie, la série repart de zéro (pas de punition, on recommence simplement).

## Ce que fait le prototype, et ce qu'il ne fait pas

| Fonction | Prototype | Version finale |
|---|---|---|
| Minuteur 25/5, mode démo 25 s / 5 s | Fonctionne | Idem |
| Vies et sessions du jour | Fonctionnent, enregistrées dans le navigateur | Compte utilisateur, RGPD |
| Notice du robot timer (6 étapes) | Contenu complet, progression enregistrée | Plus de notices, vidéos |
| Blocage du téléphone et de la tablette | Simulé à l'écran | Appli relais ou filtrage Wi-Fi |
| Coffre-fort (solution 2) | Simulé à l'écran | Liaison avec le robot timer |

## Les notices : faisables petit à petit

Règle de chaque étape : **une seule chose ajoutée**, un **programme complet** qui marche seul, un test **« Vérifie avant de continuer »** et un encadré **« Si ça ne marche pas »**.

Chaque étape est découpée en **petites actions façon notice LEGO** (fichier `etapes.js`) : une action = un geste (« plante la patte courte en d1 »). Le schéma de câblage se dessine action par action : les pièces déjà posées sont en gris clair, la nouvelle pièce est en couleur et ses trous sont entourés et nommés (d1, a6…). Pour l'assemblage, les images viennent de Blender (`modeles/montage_*.png`).

- **Robot timer (9 étapes)** : carte → 1 LED → 2 LEDs → bouton → minuteur 25/5 → buzzer → écran seul → tout réuni → boîtier 3D.
- **Coffre-fort (4 étapes)** : impression → servo seul → montage → liaison au robot timer.

## Les modèles 3D (Blender)

Dossier `modeles/`, en mm, à imprimer en PLA, couches 0,2 mm, 15 % de remplissage, sans support.

| Fichier | Pièce | Taille |
|---|---|---|
| `robot_boitier.stl` | Boîte robot : yeux = LEDs, bouche = écran OLED, bouton dessus, grille buzzer, USB à l'arrière | 130 × 80 × 70 mm |
| `robot_fond.stl` | Fond vissé, entretoises Arduino Uno, repère breadboard | 124 × 74 × 7,5 mm |
| `coffre_base.stl` | Coffre à téléphone, rainures, berceau du servo SG90 | 100 × 215 × 32 mm |
| `coffre_couvercle.stl` | Couvercle coulissant avec fente pour le bras du servo | 96 × 213 × 5 mm |

`pomoduino_modeles.blend` s'ouvre dans Blender ; `pomoduino_modeles.py` régénère tout (`blender -b -P pomoduino_modeles.py`). Les cotes sont à vérifier sur vos vrais composants avant d'imprimer.

## Fichiers

- `index.html` : le prototype. Ouvrir via un petit serveur local (`python -m http.server` dans ce dossier) pour que les notices et la 3D se chargent.
- `notices.js` : le contenu des notices, facile à modifier.
- `modeles/` : les modèles 3D et leurs aperçus.
- `versions/` : les anciennes versions.
- `BASES.md` : ce document.

## Prochaines étapes

1. Faire tester le minuteur et la notice à 2 ou 3 étudiants débutants.
2. Ajouter une deuxième notice (coffre-fort à téléphone).
3. Choisir la technologie de l'appli PC (par exemple Electron ou Tauri) pour le vrai blocage.
