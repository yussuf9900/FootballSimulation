# 🏟️ CLASH OF TITANS – Sénégal vs France
### Simulateur Tactique de Football Ultra-Premium & Holographique

**Clash of Titans** est une application web de simulation de football immersive et futuriste, centrée sur la rencontre légendaire entre le **Sénégal** et la **France**. 

Inspiré des chartes graphiques de **EA Sports FC**, des designs haptiques tridimensionnels d'**Apple VisionOS**, et de l'ingénierie visuelle de plateformes de premier plan comme **Linear**, **Vercel** ou **Stripe**, ce projet offre une expérience utilisateur interactive de type *Awwwards*, associant la légèreté du code natif (Vanilla JavaScript) à de puissants rendus géométriques sur Canvas et des animations cinématiques fluides.

---

## 🌌 Concept Visuel et Art Direction

*   **Esthétique Anti-Gravité (Floating UI) :** Les cartes et panneaux de contrôle utilisent un système de superposition en profondeur (Parallaxe 3D, flous de profondeur dégradés, translations orbitales lentes et ombres portées intenses) pour donner l'impression de flotter au-dessus du stade.
*   **Aura Premium Glassmorphism :** L'interface repose sur des conteneurs en verre dépoli (`backdrop-filter: blur(25px)`), des micro-frontières translucides (`border: 1px solid rgba(255, 255, 255, 0.08)`) et des reflets lumineux directionnels.
*   **Palette de Couleurs Luminescentes :** 
    *   *Sénégal Green :* `#00C853` (avec lueur néon verte)
    *   *France Blue :* `#2962FF` (avec lueur électrique bleue)
    *   *Gold Accent :* `#FFCA28` (symbole de la Coupe du Monde)
    *   *Cyber Dark :* Fonds bleus nuit profonds et masques atmosphériques noirs.
*   **Typographie Distinguée :** Utilisation croisée de l'**Outfit** pour les titrages géométriques massifs et du **Geist Mono** pour les affichages techniques et les commentaires.
*   **Curseur Interactif Cyber-Cursor :** Un curseur sur mesure composé d'un point central blanc et d'un halo orbital translucide qui réagit magnétiquement aux éléments cliquables et adopte la couleur de l'équipe ciblée.

---

## ⚡ Fonctionnalités Clés

### 1. Splash Screen et Intro Cinématique
Lors du chargement initial, une barre de progression couplée à un synthétiseur audio initialise les modules de l'application (synchronisation des satellites, chargement des effectifs, initialisation de l'audio), avant de faire glisser l'écran vers le bas via **GSAP** pour révéler le Hero principal.

### 2. Centre de Contrôle Tactique (Configuration)
Inspiré des cockpits Tesla et de l'interface VisionOS, cette section permet d'ajuster les variables stratégiques avant le coup d'envoi :
*   **Difficulté de l'IA :** Amateur (boost Sénégal), Professionnel (équilibré) ou Légendaire (boost IA France).
*   **Durée & Vitesse du Match :** Ajustement de la durée de simulation (1 à 15 minutes réelles) et de la vitesse d'écoulement du chronomètre (0.5x à 5x).
*   **Variable Climatologique (Moteur Météo) :** 
    *   *Temps clair/sec :* Facteurs de fatigue nominaux.
    *   *Pluie dense :* Réduit la précision des passes, augmente la glisse du gardien et la probabilité de tacles glissés manqués (fautes).
    *   *Orage Cybernétique :* Crée des surtensions atmosphériques qui accentuent la volatilité du momentum de match.
    *   *Altitude extrême :* Accélère la vitesse des trajectoires aériennes (frappes de loin plus dangereuses) mais draine l'endurance.
*   **Visualisation des Effectifs (Roster confirmation) :** Fiches complètes des joueurs (numéro officiel, poste de jeu, note générale FIFA et caractéristiques individuelles comme la vitesse ou la défense) avec affichage interactif sous forme d'onglets réactifs.

### 3. Visualiseur Tactique Canvas 2D
Pendant le match, le jeu n'est pas représenté en 3D réaliste mais sous forme de **radar holographique d'avant-garde** rendu sur un conteneur HTML5 Canvas de 60 images par seconde :
*   **Orbites de possession :** Une sphère néon centrale se déplace vers le camp dominant en fonction des pourcentages de possession réels calculés en temps réel.
*   **Ondes de Momentum :** Deux courbes sinusoïdales s'entrecroisent à l'arrière-plan du terrain. Leur amplitude et leur fréquence s'amplifient ou se calment en fonction de la pression exercée par chaque équipe.
*   **Vagues d'attaques néon :** Lors d'un tir ou d'une occasion franche, des ondes de choc concentriques vertes ou bleues se diffusent vers la cage adverse.
*   **Zones de chaleur de gardien (Heatmap) :** Des dégradés radiaux orange/rouge s'allument à proximité des cages lors des situations de danger immédiat.

### 4. Console de Commentaires en Geist Mono
Un flux textuel typé "Terminal de Sécurité" affiche en temps réel les actions marquantes du match (dribbles de Mané, arrêts de Mendy, interceptions de Koulibaly, percées de Mbappé, tacles de Saliba).
*   Chaque ligne apparaît lettre par lettre grâce à un effet de dactylo haptique.
*   La couleur de bordure de chaque ligne change de couleur (verte pour le Sénégal, bleue pour la France, or pour les temps forts) pour une lisibilité instantanée.

### 5. Synthétiseur Sonore Intégré (Web Audio API)
Pour éviter le téléchargement de fichiers audio externes volumineux et lents, l'application génère ses propres signaux sonores natifs :
*   *Survol de bouton :* Une rampe d'onde triangle à haute fréquence.
*   *Clic tactile :* Un signal sec mélangeant des ondes carrées et sinusoïdales.
*   *Coup de sifflet :* Double sifflement réaliste modulé en fréquence à 1800Hz.
*   *Explosion de but :* Un synthétiseur de kick sub-bass descendant, suivi d'une sirène en dents de scie de type arène sportive.
*   *Ambiance de stade :* Un filtre passe-bande appliqué sur un bruit rose qui reproduit fidèlement la clameur continue de la foule, s'amplifiant automatiquement lors des attaques ou des buts.

### 6. Bilan Analytique Final et MVP
À la fin des 90 minutes (ou après accélération chronométrique) :
*   **Radar Chart interactif :** Affichage d'un graphique en radar via **Chart.js**, comparant les statistiques de performance des deux nations (Possession, Attaque, Gardien, Corners, Discipline).
*   **Fiche Homme du Match (MVP) :** Le moteur IA évalue les performances individuelles des joueurs et élit l'homme du match en dressant sa carte d'attributs avec sa note finale de match.
*   **Partage Instantané :** Un bouton permet de copier un condensé des statistiques de la rencontre dans le presse-papiers pour le partager.

---

## 🛠️ Architecture du Projet & Organisation des Modules

L'application est architecturée selon une approche modulaire à responsabilité unique (Single Responsibility Principle) en Vanilla JavaScript (ES Modules), éliminant les surcharges de frameworks tout en restant évolutive et lisible.

```
/X09/
├── index.html          # Structure de l'application Single Page (SPA)
├── css/
│   └── style.css       # Charte graphique globale, tokens CSS, animations et glassmorphism
├── js/
│   ├── state.js        # Gestionnaire centralisé des données d'état de l'application
│   ├── teams.js        # Base de données immuable des équipes et attributs des joueurs
│   ├── audio.js        # Moteur de synthèse acoustique en temps réel (Web Audio API)
│   ├── events.js       # Algorithmes probabilistes de calcul d'événements sportifs
│   ├── commentary.js   # Dictionnaire de phrases et générateur linguistique
│   ├── engine.js       # Boucle temporelle globale du simulateur et calcul de momentum
│   └── ui.js           # Contrôleur DOM principal, moteur Canvas et intégration Chart.js
└── assets/
    ├── stadium.mp4     # Vidéo atmosphérique d'ambiance de stade en arrière-plan
    └── world-cup.mp4   # Vidéo historique cinématique d'introduction
```

### Description Détaillée des Modules JavaScript :

1.  **`state.js` :** Maintient l'état dynamique global (page active, score actuel, temps écoulé, statistiques cumulées comme le nombre de corners ou de tirs cadrés, ainsi que le tableau individuel de notation de performance de chaque joueur).
2.  **`teams.js` :** Contient la base de données qualitative des sélections nationales. Chaque joueur y est inscrit avec son numéro réel, sa position, sa note globale de carte et son spectre d'attributs (vitesse, tirs, passes, défense, physique).
3.  **`audio.js` :** Initialise le contexte audio et gère les oscillateurs, filtres passe-bande, noeuds de gain et générateurs de bruit pour synthétiser des effets audio de manière totalement logicielle et sans latence.
4.  **`events.js` :** Le "cerveau" mathématique du jeu. À partir de la force théorique des attaquants et défenseurs en présence, de la difficulté choisie (qui agit comme un multiplicateur de puissance sur l'IA adverse) et du climat (la pluie augmente la probabilité de tacles manqués et d'arrêts relâchés), il calcule les actions à la seconde (tirs, buts, arrêts, corners, hors-jeux, fautes tactiques, exclusions par carton rouge).
5.  **`commentary.js` :** Bibliothèque de commentaires sportifs dynamiques inspirés des plus grands diffuseurs de télévision. Le module assemble les variables dynamiques (nom du joueur, numéro, équipe) avec des adjectifs contextuels intenses.
6.  **`engine.js` :** Gère la boucle de simulation. Il prend en compte le facteur de vitesse (accélération chronométrique) et calcule le momentum de la rencontre (un curseur oscillant qui modifie les probabilités d'attaque en fonction de la domination territoriale). À 45 minutes et 90 minutes, il déclenche les arrêts de période et élit le joueur MVP.
7.  **`ui.js` :** Le liant graphique. Il écoute les actions de l'utilisateur, anime les ouvertures de pages via GSAP, synchronise les tableaux d'affichage, dessine à 60fps le terrain virtuel sur le Canvas et instancie le graphique radar néon lors du coup de sifflet final.

---

## ⚙️ Installation et Lancement Local

L'application intègre un serveur de développement ultra-léger et rapide basé sur **Vite** pour servir proprement les modules ES6 locaux sans restrictions de sécurité CORS.

### Prérequis
*   Avoir installé **Node.js** (version 18+) sur sa machine.

### Instructions de Lancement

1.  **Ouvrez votre terminal** dans le dossier racine du projet `/home/ichigo/Bureau/PROJETS-PERSO/X09`.
2.  **Installez le serveur de développement Vite** (uniquement requis au premier lancement) :
    ```bash
    npm install
    ```
3.  **Lancez le serveur local** :
    ```bash
    npm run dev
    ```
4.  **Accédez à l'application :**
    Ouvrez votre navigateur sur l'adresse locale imprimée dans le terminal (généralement `http://localhost:5173`).

### Autres commandes utiles
*   **Compiler pour la production :** `npm run build` (génère un dossier static optimisé `dist/`).
*   **Prévisualiser la compilation :** `npm run preview` (lance un serveur de test sur le build de production).
