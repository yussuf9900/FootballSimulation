// Cinematic Scenario Presets for Clash of Titans Challenge Mode
export const scenarios = [
  {
    id: "remontada",
    title: "Remontada Sénégalaise",
    description: "Le Sénégal est mené 2-0 par la France à la 75e minute sous une pluie battante. De plus, le pilier défensif Kalidou Koulibaly a été exclu (carton rouge) ! Vous contrôlez le Sénégal : accomplissez l'exploit d'égaliser ou de gagner à 10 contre 11.",
    scoreHome: 0,
    scoreAway: 2,
    minute: 75,
    weather: "rainy",
    difficulty: "legendary",
    teamId: "home", // Senegal player control
    redCards: {
      home: [3], // Koulibaly gets a red card
      away: []
    },
    staminaMultiplier: 0.8,
    objective: "Égaliser ou remporter le match avant le coup de sifflet final !"
  },
  {
    id: "tempete",
    title: "Tempête Bleue",
    description: "La France est menée 1-0 par le Sénégal à la 80e minute au beau milieu d'un orage cybernétique déchaîné. Vous pilotez la France (Les Bleus) : retournez la situation et remportez la victoire dans ce climat électrique instable !",
    scoreHome: 1,
    scoreAway: 0,
    minute: 80,
    weather: "neon-storm",
    difficulty: "professional",
    teamId: "away", // France player control
    redCards: {
      home: [],
      away: []
    },
    staminaMultiplier: 0.95,
    objective: "Inscrire 2 buts minimum et remporter la victoire !"
  },
  {
    id: "resistance",
    title: "Résistance en Altitude",
    description: "Égalité 1-1 à la 70e minute en altitude extrême. L'oxygène est rare, la fatigue est critique : l'endurance de tous vos titulaires est amputée de moitié (50%). Résistez à la pression et marquez le but de la victoire pour le Sénégal !",
    scoreHome: 1,
    scoreAway: 1,
    minute: 70,
    weather: "altitude",
    difficulty: "legendary",
    teamId: "home",
    redCards: {
      home: [],
      away: []
    },
    staminaMultiplier: 0.5, // All players stamina is pre-decayed to 50%
    objective: "Marquer le but libérateur et s'imposer !"
  }
];
