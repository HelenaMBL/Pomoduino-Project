# Pomoduino

Projet 2EP · ING2 · ECE Paris.

**Apprendre l'électronique pas à pas, pour apprendre à se concentrer.**
Un minuteur Pomodoro (25 min de travail, 5 min de pause) qui bloque les distractions, et des notices façon LEGO pour construire son propre robot timer Arduino.

## Ce que contient ce dépôt

| Élément | Description |
|---|---|
| `index.html` | Prototype du site : minuteur avec système de vies, notices, modèles 3D, appareils (maquette), présentation du projet |
| `notices.js` | Contenu des notices : étapes, pièces, programmes Arduino complets, tests, dépannage |
| `etapes.js` | Sous-étapes « LEGO » de chaque étape et données des schémas de câblage |
| `modeles/` | Modèles 3D faits dans Blender : boîte robot, fond, coffre à téléphone, couvercle (`.stl`, `.blend`, script `.py`, aperçus) |
| `BASES.md` | Les bases du site : pages, règles, ce qui est fait et ce qui reste simulé |

## Lancer le site

Les notices et les modèles se chargent depuis des fichiers à part : il faut passer par un petit serveur local.

```bash
python -m http.server 8000
```

Puis ouvrir http://localhost:8000 dans un navigateur.

## Les notices

- **Robot timer Pomodoro** : 9 étapes, de « faire clignoter une LED » jusqu'au boîtier imprimé en 3D.
- **Coffre-fort à téléphone** : 4 étapes, un servo SG90 verrouille le couvercle pendant le travail.

Chaque étape ajoute une seule chose, donne un programme complet et se découpe en petites actions avec un schéma qui se dessine pas à pas. Tout peut aussi se tester sur le simulateur gratuit [Wokwi](https://wokwi.com).

## Les modèles 3D

À imprimer en PLA, couches de 0,2 mm, 15 % de remplissage, sans support.

| Fichier | Pièce | Taille |
|---|---|---|
| `modeles/robot_boitier.stl` | Boîte robot : yeux = LEDs, bouche = écran OLED | 130 × 80 × 70 mm |
| `modeles/robot_fond.stl` | Fond vissé avec entretoises pour l'Arduino Uno | 124 × 74 mm |
| `modeles/coffre_base.stl` | Coffre à téléphone avec berceau pour le servo | 100 × 215 × 32 mm |
| `modeles/coffre_couvercle.stl` | Couvercle coulissant | 96 × 213 mm |

Régénérer tous les modèles après avoir changé une cote :

```bash
blender -b -P modeles/pomoduino_modeles.py
```

## État du prototype

- Le minuteur, les vies, les notices et la visionneuse 3D fonctionnent.
- Le blocage du téléphone, de la tablette et du coffre est simulé à l'écran.
- Le code Arduino et les cotes des pièces sont à vérifier sur du vrai matériel avant d'imprimer.
