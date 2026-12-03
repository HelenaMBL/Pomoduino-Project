// Sous-étapes « LEGO » : chaque étape de notice est découpée en petites actions.
// Chaque action ajoute 0, 1 ou 2 éléments au schéma (add), ou montre une image Blender (img).
// Trous de la breadboard : lettre de rangée (a à j) + numéro de colonne (1 à 17), ex. « d2 ».
// Broches Arduino : '2' à '13', 'GND' (en haut), '5V', 'GND3', 'GND4' (en bas, affichées GND), 'A4', 'A5'.

const ITEMS = {
  usb:     {type: 'usb'},
  L:       {type: 'L'},
  bb:      {type: 'bb'},
  ledR:    {type: 'led', k: 'd1', a: 'd2', color: '#e5322d'},
  resR:    {type: 'res', p: ['b2', 'b6']},
  gnd1:    {type: 'wire', a: 'GND', b: 'a1', color: '#1f2328'},
  w9:      {type: 'wire', a: '9', b: 'a6', color: '#f08a24'},
  bridge:  {type: 'jump', a: 'e1', b: 'f1', color: '#1f2328'},
  ledV:    {type: 'led', k: 'i1', a: 'i2', color: '#22a447'},
  resV:    {type: 'res', p: ['g2', 'g6']},
  w10:     {type: 'wire', a: '10', b: 'j6', color: '#2f6fdc'},
  btn:     {type: 'btn', legs: ['e10', 'e12', 'f10', 'f12']},
  w2:      {type: 'wire', a: '2', b: 'a10', color: '#e3b505'},
  gndBtn:  {type: 'jump', a: 'g1', b: 'j12', color: '#1f2328'},
  buzz:    {type: 'buzz', p: 'h14', m: 'h17'},
  w8:      {type: 'wire', a: '8', b: 'f14', color: '#8e44ad'},
  gndBuzz: {type: 'jump', a: 'j1', b: 'j17', color: '#1f2328'},
  oled:    {type: 'oled'},
  w5v:     {type: 'wire', a: '5V', b: 'a16', color: '#d62828'},
  oVcc:    {type: 'wire', a: 'b16', b: 'o:VCC', color: '#d62828'},
  oGnd:    {type: 'wire', a: 'GND3', b: 'o:GND', color: '#1f2328'},
  oSda:    {type: 'wire', a: 'A4', b: 'o:SDA', color: '#2f6fdc'},
  oScl:    {type: 'wire', a: 'A5', b: 'o:SCL', color: '#e3b505'},
  servoA:  {type: 'servo', x: 330, y: 120},
  sGndA:   {type: 'wire', a: 'GND3', b: 'sA:B', color: '#1f2328'},
  s5vA:    {type: 'wire', a: '5V', b: 'sA:R', color: '#d62828'},
  s6A:     {type: 'wire', a: '6', b: 'sA:O', color: '#f08a24'},
  servoB:  {type: 'servo', x: 480, y: 300},
  sBus:    {type: 'wire', a: 'c16', b: 'sB:R', color: '#d62828'},
  sGndB:   {type: 'wire', a: 'GND4', b: 'sB:B', color: '#1f2328'},
  s6B:     {type: 'wire', a: '6', b: 'sB:O', color: '#f08a24'}
};
const ROBOT_ALL = ['usb', 'bb', 'ledR', 'resR', 'gnd1', 'w9', 'bridge', 'ledV', 'resV', 'w10', 'btn', 'w2', 'gndBtn', 'buzz', 'w8', 'gndBuzz', 'oled', 'w5v', 'oVcc', 'oGnd', 'oSda', 'oScl'];
const OFF = {t: 'Débranche le câble USB : on ne câble jamais une carte sous tension.'};
const UP = t => ({t: t || 'Rebranche l’USB, copie le programme plus bas et clique sur « Téléverser » (la flèche) dans l’IDE.'});

const ACTIONS = {
robot: [
  [ // 1. carte
    {t: 'Télécharge et installe l’IDE Arduino (gratuit) depuis arduino.cc. C’est le logiciel qui envoie ton programme dans la carte.'},
    {t: 'Branche l’Arduino à l’ordinateur avec le câble USB. La petite LED « ON » de la carte s’allume.', add: ['usb']},
    {t: 'Dans l’IDE : menu Outils › Carte › « Arduino Uno ». Puis Outils › Port › choisis le port qui vient d’apparaître.'},
    {t: 'Copie le programme plus bas, colle-le dans l’IDE à la place de tout ce qui y est, puis clique sur « Téléverser » (la flèche).'},
    {t: 'Regarde la LED marquée « L » sur la carte : elle clignote. Ta carte fonctionne !', add: ['L']}
  ],
  [ // 2. une LED
    OFF,
    {t: 'Pose la mini breadboard à droite de l’Arduino. Les 5 trous d’une même colonne (a à e) sont reliés à l’intérieur, comme les prises d’une multiprise : deux pattes dans la même colonne sont donc connectées.', add: ['bb']},
    {t: 'Prends la LED rouge. Sa patte longue est le +. Plante la patte courte dans le trou d1 et la patte longue dans le trou d2.', add: ['ledR']},
    {t: 'Plie les pattes de la résistance 220 Ω et plante-la entre b2 et b6. Elle n’a pas de sens.', add: ['resR']},
    {t: 'Câble noir : de la broche GND de l’Arduino (rangée du haut) jusqu’au trou a1. La colonne 1 devient ta « colonne de masse ».', add: ['gnd1']},
    {t: 'Câble orange : de la broche 9 jusqu’au trou a6. Le circuit fait maintenant une boucle complète, comme un circuit de petit train : 9 → résistance → LED → masse.', add: ['w9']},
    UP()
  ],
  [ // 3. deux LEDs
    OFF,
    {t: 'Petit câble noir : relie e1 à f1, par-dessus la rainure du milieu. La masse arrive aussi dans la moitié basse de la breadboard.', add: ['bridge']},
    {t: 'LED verte : patte courte en i1, patte longue en i2.', add: ['ledV']},
    {t: 'Deuxième résistance 220 Ω entre g2 et g6.', add: ['resV']},
    {t: 'Câble bleu : de la broche 10 jusqu’au trou j6.', add: ['w10']},
    UP()
  ],
  [ // 4. bouton
    OFF,
    {t: 'Plante le bouton à cheval sur la rainure du milieu : ses 4 pattes vont en e10, e12, f10 et f12. Appuie bien, il doit être à plat.', add: ['btn']},
    {t: 'Câble jaune : de la broche 2 jusqu’au trou a10 (colonne de la patte en haut à gauche).', add: ['w2']},
    {t: 'Câble noir : de g1 jusqu’au trou j12 (colonne de la patte en bas à droite). On prend deux pattes en diagonale : elles ne se touchent que quand on appuie.', add: ['gndBtn']},
    UP('Rebranche, téléverse le programme, puis appuie sur le bouton.')
  ],
  [ // 5. minuteur
    {t: 'Ne touche à aucun câble : à cette étape, seul le programme change.'},
    {t: 'Copie le programme plus bas. Repère la ligne « MODE_TEST = true » : chaque minute dure 1 seconde, pour tester vite.'},
    UP('Téléverse, appuie sur le bouton et regarde : rouge pendant 25 s, puis verte pendant 5 s, et ça recommence.')
  ],
  [ // 6. buzzer
    OFF,
    {t: 'Repère la patte + du buzzer (la plus longue, ou marquée +). Plante le + en h14 et le − en h17.', add: ['buzz']},
    {t: 'Câble violet : de la broche 8 jusqu’au trou f14.', add: ['w8']},
    {t: 'Câble noir : de j1 jusqu’au trou j17, pour relier le − du buzzer à la masse.', add: ['gndBuzz']},
    UP()
  ],
  [ // 7. écran
    OFF,
    {t: 'Dans l’IDE : Outils › Gérer les bibliothèques. Cherche et installe « Adafruit SSD1306 » puis « Adafruit GFX ».'},
    {t: 'Pose l’écran sous la breadboard. Lis le nom de ses 4 broches : GND, VCC, SCL, SDA. L’ordre change selon les modèles : fie-toi aux noms.', add: ['oled']},
    {t: 'Câble rouge : de la broche 5V de l’Arduino (rangée du bas) jusqu’au trou a16. La colonne 16 devient ta « colonne 5 V ».', add: ['w5v']},
    {t: 'Câble rouge mâle-femelle : du trou b16 jusqu’à la broche VCC de l’écran.', add: ['oVcc']},
    {t: 'Câble noir mâle-femelle : d’une broche GND du bas de l’Arduino jusqu’à GND de l’écran.', add: ['oGnd']},
    {t: 'Câble bleu : A4 → SDA. Câble jaune : A5 → SCL. Ce sont les deux fils de données de l’écran.', add: ['oSda', 'oScl']},
    UP('Rebranche et téléverse le programme de test : « Bonjour ! » s’affiche.')
  ],
  [ // 8. tout réunir
    {t: 'Le câblage est complet. Vérifie chaque câble avec le tableau « Récap du câblage ».'},
    UP('Copie le programme complet, téléverse-le. L’écran affiche « PRET : appuie ».'),
    {t: 'Appuie sur le bouton : bip, LED rouge, « TRAVAIL » et le décompte.'},
    {t: 'Quand tout marche, remplace « MODE_TEST = true » par « MODE_TEST = false » et téléverse à nouveau : c’est le vrai 25 / 5.'}
  ],
  [ // 9. boîtier
    {t: 'Imprime le boîtier (dessus posé sur le plateau) et le fond, sans support. Voir l’onglet Modèles 3D.', img: 'apercu_robot'},
    {t: 'Visse l’Arduino sur les 4 entretoises du fond avec les vis M3 × 6. Les prises USB et jack vont vers le bord arrière.', img: 'montage_fond'},
    {t: 'Colle la breadboard dans le rectangle gravé (elle a un adhésif dessous) et remets les câbles comme à l’étape 8.', img: 'montage_fond'},
    {t: 'Les LEDs, le bouton et le buzzer quittent la breadboard pour le boîtier : rallonge chacun avec des câbles mâle-femelle, branchés dans les mêmes trous qu’avant.'},
    {t: 'Glisse la LED rouge dans l’œil gauche et la verte dans l’œil droit. Colle l’écran derrière la bouche avec un point de colle chaude à chaque coin.', img: 'montage_face'},
    {t: 'Visse le bouton de panneau dans le trou du dessus. Colle le buzzer contre la grille du côté droit.', img: 'montage_face'},
    {t: 'Pose le boîtier sur le fond, en faisant passer les câbles à l’intérieur.', img: 'montage_eclate'},
    {t: 'Retourne l’ensemble et visse le fond avec les 4 vis M3 × 10. Branche l’USB à l’arrière : ton robot timer est prêt !', img: 'montage_dos'}
  ]
],
coffre: [
  [ // 1. impression
    {t: 'Ouvre coffre_base.stl et coffre_couvercle.stl dans ton logiciel d’impression (Cura, PrusaSlicer ou Bambu Studio).', img: 'apercu_coffre'},
    {t: 'Règle : PLA, couches de 0,2 mm, 15 % de remplissage, aucun support. Le coffre se pose ouverture vers le haut.', img: 'apercu_coffre'},
    {t: 'Lance l’impression : environ 5 h pour le coffre, 1 h pour le couvercle.'},
    {t: 'Glisse le couvercle dans les rainures par l’avant : il doit fermer tout le coffre sans forcer.', img: 'apercu_coffre'}
  ],
  [ // 2. servo seul
    {t: 'Pour ce test, l’Arduino est seul : débranche l’USB et mets le robot timer de côté.', reset: true},
    {t: 'Repère les 3 fils du servo : marron = masse, rouge = 5 V, orange = signal.', add: ['servoA']},
    {t: 'Câble noir : d’une broche GND du bas de l’Arduino jusqu’au fil marron.', add: ['sGndA']},
    {t: 'Câble rouge : de la broche 5V jusqu’au fil rouge.', add: ['s5vA']},
    {t: 'Câble orange : de la broche 6 jusqu’au fil orange.', add: ['s6A']},
    UP('Rebranche et téléverse : le bras bouge toutes les 2 secondes.')
  ],
  [ // 3. montage
    UP('Garde le servo branché et téléverse le programme plus bas : le servo se place à 0°.'),
    {t: 'Enlève le bras en tirant dessus, puis remets-le couché, pointé vers l’arrière du coffre.'},
    {t: 'Pose le servo couché dans le berceau, à l’avant gauche du coffre, axe vers la droite. Fixe-le avec deux points de colle chaude.', img: 'montage_coffre'},
    {t: 'Fais sortir le câble du servo par le trou de la face avant.', img: 'montage_coffre'},
    {t: 'Glisse le couvercle : il passe au-dessus du bras couché sans frotter.', img: 'apercu_coffre'}
  ],
  [ // 4. relier
    {t: 'Débranche l’USB et reprends le montage complet du robot timer (étape 8).', reset: ROBOT_ALL},
    {t: 'Câble rouge : du trou c16 (ta colonne 5 V) jusqu’au fil rouge du servo.', add: ['servoB', 'sBus']},
    {t: 'Câble noir : de l’autre broche GND du bas de l’Arduino jusqu’au fil marron.', add: ['sGndB']},
    {t: 'Câble orange : de la broche 6 jusqu’au fil orange.', add: ['s6B']},
    UP('Rebranche et téléverse le programme plus bas. Lance une session : le bras se lève et verrouille le couvercle.')
  ]
]};

// Une analogie par étape, pour se représenter ce qui se passe
const ANALOGIES = {
  robot: [
    'L’Arduino est un cuisinier qui suit une recette à la lettre. L’IDE est le cahier où tu écris la recette, le câble USB le facteur qui la lui apporte. setup(), c’est préparer la cuisine une seule fois ; loop(), c’est refaire la recette encore et encore, sans jamais s’arrêter.',
    'Imagine le courant comme de l’eau dans un tuyau. La broche 9 est le robinet, la résistance un tuyau plus étroit qui freine l’eau pour ne pas faire éclater la LED, et GND l’évacuation où l’eau repart. La LED est un clapet : l’eau ne passe que dans un sens. La breadboard, elle, est une rangée de multiprises : tout ce qui est branché dans une même colonne est relié.',
    'C’est un feu de circulation à deux couleurs : chaque lampe a son propre interrupteur (sa broche), et le programme est l’agent qui décide laquelle allumer, et quand.',
    'Le bouton est un pont-levis : relevé, le chemin est coupé ; baissé, la broche 2 rejoint la masse. INPUT_PULLUP est un ressort qui ramène la broche à HIGH tant que personne n’appuie. Et l’anti-rebond ? Quand tu lâches une balle, elle rebondit plusieurs fois avant de s’immobiliser : on attend 50 ms qu’elle soit posée avant de compter.',
    'delay(), c’est mettre des pâtes sur le feu et fixer la casserole pendant 10 minutes sans bouger : impossible de répondre à la porte. millis(), c’est jeter un œil à l’horloge de la cuisine de temps en temps tout en faisant autre chose : tu restes disponible pour le bouton.',
    'Un buzzer passif est une corde de guitare : il ne sonne que si on le fait vibrer. tone(BUZZER, 880, 300) pince la corde 880 fois par seconde pendant 300 millisecondes, ce qui donne un la aigu.',
    'L’I2C est un talkie-walkie à deux fils : SDA transporte les paroles, SCL donne le rythme pour que chacun parle à son tour. 0x3C est le prénom de l’écran sur le canal : l’Arduino l’appelle par son nom avant de lui parler.',
    'Le programme est un chef d’orchestre. À chaque tour de loop(), il pointe sa baguette très vite vers chaque musicien : le bouton, le minuteur, l’écran, les LEDs. Ça va si vite qu’on a l’impression qu’ils jouent tous en même temps.',
    'Le boîtier est la carrosserie d’une voiture : le moteur (l’Arduino et son programme) ne change pas, la coque le protège et lui donne un visage. Les entretoises sont les pieds qui l’empêchent de toucher le sol, et les vis du fond les boulons des roues.'
  ],
  coffre: [
    'Le coffre fonctionne comme une trousse en bois à couvercle coulissant : le couvercle glisse dans deux rails creusés dans les côtés et s’arrête contre le fond.',
    'Un servo est un bras qui connaît sa position, comme toi quand on te dit « lève le bras à l’horizontale » : tu sais où aller sans regarder. On ne lui dit pas « tourne », on lui dit « va à 90° », et il y va tout seul.',
    'Le bras du servo agit comme le verrou d’une porte de toilettes : couché, la porte s’ouvre ; levé dans la fente, il bloque le couvercle.',
    'C’est une serrure à minuterie, comme celle d’un coffre de banque qui ne s’ouvre qu’à l’heure prévue. Mais nous avons gardé une clé d’urgence : un appui sur le bouton ouvre toujours le coffre.'
  ]
};

// Récapitulatifs du câblage, trou par trou
const RECAP = {
  robot: {
    1: [['GND (en haut)', 'a1'], ['Broche 9', 'a6'], ['LED rouge', 'patte courte d1, longue d2'], ['Résistance 220 Ω', 'b2 ↔ b6']],
    2: [['e1', 'f1 (câble court)'], ['LED verte', 'patte courte i1, longue i2'], ['Résistance 220 Ω', 'g2 ↔ g6'], ['Broche 10', 'j6']],
    3: [['Bouton', 'e10, e12, f10, f12'], ['Broche 2', 'a10'], ['g1', 'j12']],
    5: [['Buzzer', '+ en h14, − en h17'], ['Broche 8', 'f14'], ['j1', 'j17']],
    6: [['5V (en bas)', 'a16'], ['b16', 'VCC de l’écran'], ['GND (en bas)', 'GND de l’écran'], ['A4', 'SDA'], ['A5', 'SCL']],
    7: [['GND (en haut)', 'a1'], ['Broche 9', 'a6'], ['Broche 10', 'j6'], ['Broche 2', 'a10'], ['Broche 8', 'f14'], ['5V', 'a16'], ['b16', 'VCC écran'], ['GND (en bas)', 'GND écran'], ['A4', 'SDA écran'], ['A5', 'SCL écran']]
  },
  coffre: {
    1: [['GND (en bas)', 'fil marron'], ['5V', 'fil rouge'], ['Broche 6', 'fil orange']],
    3: [['c16 (colonne 5 V)', 'fil rouge'], ['GND (en bas)', 'fil marron'], ['Broche 6', 'fil orange']]
  }
};

for (const [k, list] of Object.entries(ACTIONS)) {
  NOTICES[k].steps.forEach((s, i) => {
    s.actions = list[i] || [];
    s.analogie = ANALOGIES[k][i];
    if (RECAP[k][i]) {s.wire = RECAP[k][i]; s.wireHead = ['De', 'Vers']}
  });
}
