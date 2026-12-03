// Contenu des notices « LEGO » de Pomoduino.
// Chaque étape ajoute UNE chose et donne un programme COMPLET, qui marche tout seul.
// Champs : t (titre), duree, parts [nom, quantité], wireHead, wire [a, b], code, check, fix, why, image

const FINAL = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

const int LED_TRAVAIL = 9;
const int LED_PAUSE = 10;
const int BOUTON = 2;
const int BUZZER = 8;

// Mode test : 1 seconde = 1 "minute". Mets false pour le vrai 25/5.
const bool MODE_TEST = true;
const unsigned long MINUTE = MODE_TEST ? 1000UL : 60000UL;
const unsigned long TRAVAIL = 25 * MINUTE;
const unsigned long PAUSE = 5 * MINUTE;

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

bool enMarche = false;
bool enTravail = true;
bool etaitAppuye = false;
unsigned long debut = 0;
long derniereSeconde = -1;

void sonner() {
  tone(BUZZER, 880, 300);
}

void afficher(unsigned long resteMs) {
  unsigned long s = (resteMs + 999) / 1000;
  ecran.clearDisplay();
  ecran.setTextSize(1);
  ecran.setCursor(0, 0);
  if (!enMarche) ecran.print("PRET : appuie");
  else ecran.print(enTravail ? "TRAVAIL" : "PAUSE");
  ecran.setTextSize(3);
  ecran.setCursor(20, 28);
  if (s / 60 < 10) ecran.print('0');
  ecran.print(s / 60);
  ecran.print(':');
  if (s % 60 < 10) ecran.print('0');
  ecran.print(s % 60);
  ecran.display();
}

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
  pinMode(LED_PAUSE, OUTPUT);
  pinMode(BOUTON, INPUT_PULLUP);
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ecran.setTextColor(SSD1306_WHITE);
}

void loop() {
  bool appuye = digitalRead(BOUTON) == LOW;
  if (appuye && !etaitAppuye) {
    enMarche = !enMarche;
    enTravail = true;
    debut = millis();
    derniereSeconde = -1;          // force l'affichage
    if (enMarche) sonner();
    delay(50);                     // anti-rebond
  }
  etaitAppuye = appuye;

  unsigned long duree = enTravail ? TRAVAIL : PAUSE;
  if (enMarche && millis() - debut >= duree) {
    enTravail = !enTravail;        // on change de phase
    debut = millis();
    duree = enTravail ? TRAVAIL : PAUSE;
    sonner();
  }

  unsigned long reste = enMarche ? duree - (millis() - debut) : TRAVAIL;
  long seconde = reste / 1000;
  if (seconde != derniereSeconde) { // on redessine une fois par seconde
    afficher(reste);
    derniereSeconde = seconde;
  }

  digitalWrite(LED_TRAVAIL, enMarche && enTravail ? HIGH : LOW);
  digitalWrite(LED_PAUSE, enMarche && !enTravail ? HIGH : LOW);
}`;

const AVEC_COFFRE = FINAL
  .replace('#include <Adafruit_SSD1306.h>\n', '#include <Adafruit_SSD1306.h>\n#include <Servo.h>\n')
  .replace('const int BUZZER = 8;\n', 'const int BUZZER = 8;\nconst int SERVO = 6;\n')
  .replace('Adafruit_SSD1306 ecran(128, 64, &Wire, -1);\n', 'Adafruit_SSD1306 ecran(128, 64, &Wire, -1);\nServo verrou;\n')
  .replace('  pinMode(BOUTON, INPUT_PULLUP);\n', '  pinMode(BOUTON, INPUT_PULLUP);\n  verrou.attach(SERVO);\n  verrou.write(0);\n')
  .replace(/\n}$/, '\n\n  // Coffre : fermé pendant le travail, ouvert sinon\n  verrou.write(enMarche && enTravail ? 90 : 0);\n}');

const NOTICES = {
robot: {
  titre: 'Robot timer Pomodoro',
  intro: 'Un minuteur Arduino avec écran, LEDs, bouton et buzzer, rangé dans une boîte en forme de robot.',
  niveau: 'Débutant',
  steps: [
  {t: 'Installer et tester la carte', duree: '15 min',
   parts: [['Arduino Uno', 1], ['Câble USB A-B', 1]],
   wire: [['USB', 'Arduino → ordinateur']],
   code: `// Étape 1 : faire clignoter la LED déjà soudée sur la carte
void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(500);
  digitalWrite(LED_BUILTIN, LOW);
  delay(500);
}`,
   check: 'La petite LED marquée « L » sur la carte clignote deux fois par seconde.',
   fix: 'Dans l’IDE Arduino, vérifie Outils › Carte = « Arduino Uno » et Outils › Port. Pas encore de matériel ? Tout ce cours se fait aussi sur le simulateur gratuit Wokwi (wokwi.com).',
   why: ['setup() s’exécute une seule fois au démarrage, loop() se répète sans fin.', 'Si la LED clignote, la chaîne ordinateur → carte fonctionne : tout le reste part de là.']},
  {t: 'Allumer une LED', duree: '15 min',
   parts: [['Mini breadboard 170 points', 1], ['LED rouge 5 mm', 1], ['Résistance 220 Ω', 1], ['Câbles mâle-mâle', 2]],
   wire: [['9', 'Résistance → patte longue de la LED rouge'], ['GND', 'Patte courte de la LED rouge']],
   code: `// Étape 2 : une LED rouge sur la broche 9
const int LED_TRAVAIL = 9;

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
}

void loop() {
  digitalWrite(LED_TRAVAIL, HIGH);
  delay(500);
  digitalWrite(LED_TRAVAIL, LOW);
  delay(500);
}`,
   check: 'La LED rouge de ta breadboard clignote comme celle de la carte.',
   fix: 'Rien ne s’allume ? Retourne la LED : elle ne marche que dans un sens. Vérifie que la résistance et la LED partagent bien une même rangée de la breadboard.',
   why: ['La résistance limite le courant : sans elle, la LED et la sortie de l’Arduino peuvent griller.', 'Patte longue (anode) côté broche 9, patte courte (cathode) côté GND.']},
  {t: 'Deux LEDs qui alternent', duree: '10 min',
   parts: [['LED verte 5 mm', 1], ['Résistance 220 Ω', 1], ['Câbles mâle-mâle', 2]],
   wire: [['10', 'Résistance → patte longue de la LED verte'], ['GND', 'Patte courte de la LED verte']],
   code: `// Étape 3 : rouge = travail, verte = pause
const int LED_TRAVAIL = 9;
const int LED_PAUSE = 10;

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
  pinMode(LED_PAUSE, OUTPUT);
}

void loop() {
  digitalWrite(LED_TRAVAIL, HIGH);
  digitalWrite(LED_PAUSE, LOW);
  delay(1000);
  digitalWrite(LED_TRAVAIL, LOW);
  digitalWrite(LED_PAUSE, HIGH);
  delay(1000);
}`,
   check: 'Les deux LEDs s’allument à tour de rôle, une seconde chacune.',
   fix: 'Une seule LED marche ? Compare son câblage avec celui de l’autre : même montage, seule la broche change (9 ou 10).',
   why: ['Chaque broche se pilote séparément : HIGH = 5 V (allumée), LOW = 0 V (éteinte).']},
  {t: 'Un bouton pour démarrer', duree: '15 min',
   parts: [['Bouton poussoir', 1], ['Câbles mâle-mâle', 2]],
   wire: [['2', 'Une patte du bouton'], ['GND', 'Patte opposée du bouton']],
   code: `// Étape 4 : le bouton allume et éteint la session
const int LED_TRAVAIL = 9;
const int LED_PAUSE = 10;
const int BOUTON = 2;

bool enMarche = false;
bool etaitAppuye = false;

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
  pinMode(LED_PAUSE, OUTPUT);
  pinMode(BOUTON, INPUT_PULLUP);
}

void loop() {
  bool appuye = digitalRead(BOUTON) == LOW;
  if (appuye && !etaitAppuye) {   // on vient juste d'appuyer
    enMarche = !enMarche;
    delay(50);                     // anti-rebond
  }
  etaitAppuye = appuye;

  digitalWrite(LED_TRAVAIL, enMarche ? HIGH : LOW);
}`,
   check: 'Un appui allume la LED rouge, un deuxième appui l’éteint.',
   fix: 'Le bouton doit être à cheval sur la rainure du milieu de la breadboard. Si la LED change plusieurs fois par appui, remplace delay(50) par delay(100).',
   why: ['INPUT_PULLUP active une résistance interne qui tire la broche vers 5 V. Appuyer la relie à GND : on lit LOW.', 'On compare avec l’état précédent pour ne réagir qu’au moment de l’appui, pas tant qu’on garde le doigt dessus.']},
  {t: 'Le minuteur 25 / 5', duree: '20 min',
   parts: [],
   wire: [['—', 'Même montage qu’à l’étape 4']],
   code: `// Étape 5 : 25 "minutes" de travail, 5 de pause
const int LED_TRAVAIL = 9;
const int LED_PAUSE = 10;
const int BOUTON = 2;

// Mode test : 1 seconde = 1 "minute". Mets false pour le vrai 25/5.
const bool MODE_TEST = true;
const unsigned long MINUTE = MODE_TEST ? 1000UL : 60000UL;
const unsigned long TRAVAIL = 25 * MINUTE;
const unsigned long PAUSE = 5 * MINUTE;

bool enMarche = false;
bool enTravail = true;
bool etaitAppuye = false;
unsigned long debut = 0;

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
  pinMode(LED_PAUSE, OUTPUT);
  pinMode(BOUTON, INPUT_PULLUP);
}

void loop() {
  bool appuye = digitalRead(BOUTON) == LOW;
  if (appuye && !etaitAppuye) {
    enMarche = !enMarche;
    enTravail = true;
    debut = millis();
    delay(50);
  }
  etaitAppuye = appuye;

  unsigned long duree = enTravail ? TRAVAIL : PAUSE;
  if (enMarche && millis() - debut >= duree) {
    enTravail = !enTravail;
    debut = millis();
  }

  digitalWrite(LED_TRAVAIL, enMarche && enTravail ? HIGH : LOW);
  digitalWrite(LED_PAUSE, enMarche && !enTravail ? HIGH : LOW);
}`,
   check: 'Après un appui : rouge pendant 25 s, puis verte pendant 5 s, et ainsi de suite. Un nouvel appui arrête tout.',
   fix: 'Rien ne change après 25 s ? Vérifie que MODE_TEST vaut true. Garde-le à true tant que tu testes.',
   why: ['millis() donne le temps écoulé depuis l’allumage. Contrairement à delay(), il ne bloque pas le programme : le bouton répond toujours.']},
  {t: 'Le buzzer', duree: '10 min',
   parts: [['Buzzer passif', 1], ['Câbles mâle-mâle', 2]],
   wire: [['8', 'Patte + du buzzer'], ['GND', 'Patte − du buzzer']],
   code: `// Étape 6 : un bip au démarrage et à chaque changement de phase
const int LED_TRAVAIL = 9;
const int LED_PAUSE = 10;
const int BOUTON = 2;
const int BUZZER = 8;

const bool MODE_TEST = true;
const unsigned long MINUTE = MODE_TEST ? 1000UL : 60000UL;
const unsigned long TRAVAIL = 25 * MINUTE;
const unsigned long PAUSE = 5 * MINUTE;

bool enMarche = false;
bool enTravail = true;
bool etaitAppuye = false;
unsigned long debut = 0;

void sonner() {
  tone(BUZZER, 880, 300);   // 880 Hz pendant 300 ms
}

void setup() {
  pinMode(LED_TRAVAIL, OUTPUT);
  pinMode(LED_PAUSE, OUTPUT);
  pinMode(BOUTON, INPUT_PULLUP);
}

void loop() {
  bool appuye = digitalRead(BOUTON) == LOW;
  if (appuye && !etaitAppuye) {
    enMarche = !enMarche;
    enTravail = true;
    debut = millis();
    if (enMarche) sonner();
    delay(50);
  }
  etaitAppuye = appuye;

  unsigned long duree = enTravail ? TRAVAIL : PAUSE;
  if (enMarche && millis() - debut >= duree) {
    enTravail = !enTravail;
    debut = millis();
    sonner();
  }

  digitalWrite(LED_TRAVAIL, enMarche && enTravail ? HIGH : LOW);
  digitalWrite(LED_PAUSE, enMarche && !enTravail ? HIGH : LOW);
}`,
   check: 'Un bip au démarrage, puis un bip à chaque passage travail ↔ pause.',
   fix: 'Aucun son ? Retourne le buzzer (+ vers la broche 8). Un buzzer « actif » fait un son fixe : il marche aussi, mais le passif est plus agréable.',
   why: ['Un buzzer passif joue la fréquence qu’on lui envoie : tone() fabrique ce signal pour nous.']},
  {t: 'Tester l’écran OLED tout seul', duree: '20 min',
   parts: [['Écran OLED 0,96" I2C (SSD1306)', 1], ['Câbles mâle-femelle', 4], ['Câble mâle-mâle', 1]],
   wire: [['5V', 'VCC de l’écran'], ['GND', 'GND de l’écran'], ['A4', 'SDA'], ['A5', 'SCL']],
   code: `// Étape 7 : on teste l'écran seul avant de l'intégrer
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 ecran(128, 64, &Wire, -1);

void setup() {
  ecran.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  ecran.clearDisplay();
  ecran.setTextColor(SSD1306_WHITE);
  ecran.setTextSize(2);
  ecran.setCursor(0, 20);
  ecran.print("Bonjour !");
  ecran.display();
}

void loop() {
}`,
   check: '« Bonjour ! » s’affiche sur l’écran. Les LEDs et le bouton restent branchés, ils ne gênent pas.',
   fix: 'Installe d’abord « Adafruit SSD1306 » et « Adafruit GFX » (Outils › Gérer les bibliothèques). Écran noir : essaie l’adresse 0x3D, et vérifie que SDA et SCL ne sont pas inversés.',
   why: ['L’I2C n’utilise que deux fils de données : SDA (données) et SCL (horloge). Sur l’Uno, ce sont A4 et A5.', 'Tester un composant seul avant de l’intégrer, c’est la meilleure façon de savoir d’où vient une panne.']},
  {t: 'Tout réunir : le compte à rebours', duree: '20 min',
   parts: [],
   wire: [['—', 'Même montage qu’à l’étape 7']],
   code: '// Étape 8 : le programme complet du robot timer\n' + FINAL,
   check: 'L’écran affiche « PRET : appuie ». Après un appui : bip, LED rouge, « TRAVAIL » et le décompte. Quand tout marche, mets MODE_TEST à false.',
   fix: 'Le décompte saute ou l’écran clignote ? Vérifie les fils SDA/SCL. Le programme ne compile pas ? Vérifie que les deux bibliothèques de l’étape 7 sont installées.',
   why: ['On ne redessine l’écran qu’une fois par seconde : le dessin prend du temps, et le bouton doit rester réactif.', 'C’est le même programme qu’à l’étape 6, avec la fonction afficher() en plus.']},
  {t: 'Le boîtier imprimé en 3D', duree: '≈ 7 h d’impression + 30 min',
   parts: [['Boîtier imprimé (robot_boitier.stl)', 1], ['Fond imprimé (robot_fond.stl)', 1], ['Vis M3 × 6 (Arduino)', 4], ['Vis M3 × 10 autotaraudeuses (fond)', 4], ['Bouton poussoir de panneau 12 mm', 1], ['Câbles mâle-femelle', 6]],
   wireHead: ['Emplacement', 'Composant'],
   wire: [['Yeux (face avant)', 'LED rouge à gauche, LED verte à droite'], ['Bouche (face avant)', 'Écran OLED, collé derrière la fenêtre'], ['Dessus', 'Bouton de panneau 12 mm (remplace le bouton de la breadboard)'], ['Côté droit', 'Buzzer, contre la grille'], ['Fond', 'Arduino sur les 4 entretoises, breadboard dans le repère'], ['Arrière', 'Câble USB et alimentation']],
   code: null, image: 'apercu_robot',
   check: 'Le robot fonctionne boîtier fermé : le câble USB rentre à l’arrière, l’écran se lit par la bouche et le bouton se presse sur le dessus.',
   fix: 'Imprime le boîtier à l’envers (dessus sur le plateau), sans support. Un trou trop serré ? Agrandis-le à la lime : chaque imprimante a ± 0,2 mm d’écart.',
   why: ['Réglages conseillés : PLA, couches de 0,2 mm, 15 % de remplissage, aucun support.', 'Le programme ne change pas : c’est celui de l’étape 8.']}
  ]},
coffre: {
  titre: 'Coffre-fort à téléphone',
  intro: 'Un servomoteur verrouille le couvercle pendant le travail. Se branche sur le robot timer.',
  niveau: 'Intermédiaire',
  steps: [
  {t: 'Imprimer le coffre', duree: '≈ 6 h d’impression',
   parts: [['Coffre imprimé (coffre_base.stl)', 1], ['Couvercle imprimé (coffre_couvercle.stl)', 1]],
   wireHead: ['Réglage', 'Valeur'],
   wire: [['Matière', 'PLA'], ['Couches', '0,2 mm'], ['Remplissage', '15 %'], ['Supports', 'Aucun']],
   code: null, image: 'apercu_coffre',
   check: 'Le couvercle glisse dans les rainures par l’avant et ferme tout le coffre.',
   fix: 'Le couvercle force ? Ponce légèrement ses bords. Il flotte ? Une bande d’adhésif sur les côtés suffit.',
   why: ['Le coffre fait 100 × 215 × 32 mm : la plupart des téléphones y rentrent, coque comprise.']},
  {t: 'Tester le servomoteur seul', duree: '15 min',
   parts: [['Servomoteur SG90', 1], ['Câbles mâle-mâle', 3]],
   wire: [['6', 'Fil orange (signal)'], ['5V', 'Fil rouge'], ['GND', 'Fil marron']],
   code: `// Coffre, étape 2 : le bras bouge entre ouvert et fermé
#include <Servo.h>

Servo verrou;

void setup() {
  verrou.attach(6);
}

void loop() {
  verrou.write(0);    // ouvert : bras couché
  delay(2000);
  verrou.write(90);   // fermé : bras levé
  delay(2000);
}`,
   check: 'Toutes les 2 secondes, le bras passe de couché à levé.',
   fix: 'L’Arduino redémarre tout seul ? Le servo tire trop de courant : ajoute un condensateur de 100 µF entre 5V et GND.',
   why: ['Un servo ne tourne pas en continu : on lui donne un angle (0 à 180°) et il s’y place.']},
  {t: 'Monter le servo dans le coffre', duree: '20 min',
   parts: [['Colle chaude', 1]],
   wireHead: ['Emplacement', 'Pièce'],
   wire: [['Berceau (avant gauche)', 'Servo couché, axe vers la droite'], ['Trou avant', 'Câble du servo vers le robot timer'], ['Fente du couvercle', 'Passage du bras quand il est levé']],
   code: `// Coffre, étape 3 : on place le servo en position "ouvert"
#include <Servo.h>

Servo verrou;

void setup() {
  verrou.attach(6);
  verrou.write(0);   // bras couché
}

void loop() {
}`,
   check: 'Bras couché : le couvercle glisse librement. Avec write(90), le bras passe dans la fente et bloque le couvercle.',
   fix: 'Le bras touche le couvercle quand il est couché ? Retire-le et remets-le un cran plus bas sur l’axe.',
   why: ['On fixe le bras quand le servo est déjà à 0° : ainsi « 0 » veut toujours dire ouvert.']},
  {t: 'Relier le coffre au robot timer', duree: '15 min',
   parts: [],
   wire: [['6', 'Fil orange du servo'], ['5V', 'Fil rouge du servo'], ['GND', 'Fil marron du servo']],
   code: '// Coffre, étape 4 : programme du robot timer + verrou\n' + AVEC_COFFRE,
   check: 'Au début du travail, le coffre se verrouille. À la pause, il s’ouvre. Un appui sur le bouton arrête la session et ouvre le coffre.',
   fix: 'Le servo tremble ? C’est souvent l’alimentation : utilise un bloc secteur 9 V sur le jack de l’Arduino plutôt que l’USB.',
   why: ['Sécurité : le bouton ouvre toujours le coffre. On ne reste jamais bloqué sans son téléphone.', 'Seules 5 lignes ont été ajoutées au programme de l’étape 8 du robot.']}
  ]}
};
