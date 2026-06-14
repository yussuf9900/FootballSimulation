// Sports commentary library with BeIN Sports and Canal+ style phrases
// Dynamically constructs immersive French sentences based on live events

const commentaryDictionary = {
  goal: [
    "⚽ INCROYABLE ! {player} déclenche un coup de foudre qui nettoie la lucarne ! BUT pour le {team} !",
    "⚽ GOOOOAL !!! L'inévitable {player} surgit dans la surface et crucifie le gardien d'une frappe surpuissante !",
    "⚽ EXTRAORDINAIRE ! Le stade s'embrase alors que {player} place une tête impériale hors de portée ! But pour le {team} !",
    "⚽ BUUUT ! Action d'école conclue avec sang-froid par {player} ! Quelle démonstration collective du {team} !",
    "⚽ CHOC DES TITANS ! {player} fait parler son génie individuel et propulse le ballon au fond des filets !"
  ],
  save: [
    "🧤 PARADE EXCEPTIONNELLE ! {player} s'envole horizontalement et détourne le ballon en corner !",
    "🧤 QUEL ARRÊT MENTOR ! {player} repousse un ballon brûlant d'une main ferme ! Masterclass du portier !",
    "🧤 Incroyable réflexe de {player} sur sa ligne de but ! Il maintient l'espoir pour sa patrie !",
    "🧤 Le gardien {player} réalise un véritable miracle ! Face-à-face remporté avec une autorité absolue !"
  ],
  "shot-missed": [
    "⚡ Ouh ! La frappe enveloppée de {player} rase de très peu le montant droit ! Grosse frayeur !",
    "⚡ {player} s'infiltre dans l'intervalle et décoche un missile... juste au-dessus de la barre transversale !",
    "⚡ Tentative audacieuse de {player} des 25 mètres, mais le ballon s'envole dans les tribunes.",
    "⚡ Dommage ! {player} manque de précision sur ce coup de pied instantané qui passe juste à côté !"
  ],
  foul: [
    "⚠️ Tacle appuyé de {player} ! L'arbitre interrompt immédiatement le jeu. Coup franc.",
    "⚠️ Contact rugueux au milieu de terrain. {player} est rappelé à l'ordre verbalement par l'arbitre.",
    "⚠️ Faute tactique commise par {player} pour couper court à la contre-attaque rapide adverse.",
    "⚠️ Le défenseur {player} intervient à contretemps. L'engagement physique monte d'un cran."
  ],
  "yellow-card": [
    "🟨 CARTON JAUNE ! L'arbitre n'hésite pas une seconde et avertit {player} pour cette intervention dangereuse.",
    "🟨 Avertissement officiel pour {player} après un tacle à retardement sévère !",
    "🟨 Tension extrême ! {player} écope d'un carton jaune mérité après contestation virulente."
  ],
  "red-card": [
    "🟥 DIRECT ROUGE !!! Exclusion dramatique pour {player} coupable d'un tacle assassin en dernier défenseur !",
    "🟥 COUP DE THÉÂTRE ! {player} reçoit un carton rouge direct ! Le match bascule dans la folie !",
    "🟥 L'arbitre sort le rouge pour {player} ! Le {team} va devoir terminer la rencontre à 10 contre 11 !"
  ],
  corner: [
    "🚩 Le {team} obtient un corner précieux après une déviation défensive. La tension monte dans la surface.",
    "🚩 Corner à suivre pour le {team}. Les grands gabarits montent en renfort.",
    "🚩 Corner repoussé en catastrophe ! La défense reste sous haute pression."
  ],
  offside: [
    "🏁 Hors-jeu signalé ! {player} s'était élancé une fraction de seconde trop tôt derrière la défense.",
    "🏁 L'arbitre de touche lève son drapeau. Le but potentiel est instantanément annulé pour hors-jeu.",
    "🏁 Position illicite de l'attaque du {team}. Le ballon est rendu à l'adversaire."
  ],
  intercept: [
    "🛡️ Interception impériale de {player} qui stoppe net la progression adverse !",
    "🛡️ {player} lit parfaitement la trajectoire de passe et relance proprement vers l'avant.",
    "🛡️ Récupération haute de {player} qui impose son impact physique dans les duels !",
    "🛡️ Le rideau défensif s'organise : {player} subtilise le ballon avec classe."
  ],
  pass: [
    "🔄 Transition rapide initiée par {player} avec une transversale millimétrée.",
    "🔄 Le {team} fait tourner le ballon patiemment, cherchant la faille dans le bloc adverse.",
    "🔄 Superbe une-deux initié par {player} au milieu de terrain.",
    "🔄 {player} oriente le jeu vers l'aile opposée avec beaucoup de fluidité tactique."
  ],
  periodStart: {
    1: "🏟️ COUP D'ENVOI ! Les 22 acteurs s'élancent sur la pelouse sacrée sous les acclamations du public ! Que la simulation commence !",
    2: "🏟️ Début de la seconde période ! Les entraîneurs ont ajusté leurs schémas tactiques. Le suspense reste entier !",
    3: "🏟️ PROLONGATIONS ! Égalité parfaite au terme du temps réglementaire. Place aux 15 premières minutes supplémentaires !",
    4: "🏟️ Seconde période des prolongations ! Les corps sont fatigués, les esprits sont tendus. Qui fera la différence ?",
    5: "🎯 TIRS AU BUT ! Fin du suspense footballistique... Les tireurs vont devoir affronter leur destin face aux gardiens !"
  },
  periodEnd: {
    1: "⏸️ MI-TEMPS ! L'arbitre renvoie les deux équipes aux vestiaires pour une pause bien méritée. Les tactiques vont chauffer !",
    2: "⏱️ FIN DU TEMPS RÉGLEMENTAIRE ! Score de parité. Nous nous dirigeons tout droit vers les prolongations !",
    3: "⏸️ Fin de la première période des prolongations. Changement de côté rapide pour les joueurs exténués.",
    4: "⏱️ FIN DES PROLONGATIONS ! Toujours aucune équipe pour se détacher. La séance fatidique des tirs au but va décider du vainqueur !",
    5: "🏁 MATCH TERMINÉ ! Scénario légendaire ! Les héros entrent dans l'histoire, la foule exulte !"
  }
};

export function getCommentaryLine(event) {
  const { type, teamId, playerName, playerNumber, detail } = event;
  
  const teamName = teamId === "home" ? "Sénégal" : "France";
  const playerString = playerName ? `${playerName} (N°${playerNumber})` : "";
  
  if (type === "periodStart") {
    return commentaryDictionary.periodStart[detail] || "Le jeu reprend.";
  }
  
  if (type === "periodEnd") {
    return commentaryDictionary.periodEnd[detail] || "Fin de la période.";
  }
  
  const phrases = commentaryDictionary[type];
  if (!phrases || phrases.length === 0) {
    return `Action de jeu menée par le ${teamName}.`;
  }
  
  const randomIndex = Math.floor(Math.random() * phrases.length);
  let phrase = phrases[randomIndex];
  
  // Replace template strings
  phrase = phrase.replace(/{player}/g, playerString);
  phrase = phrase.replace(/{team}/g, teamName);
  
  return phrase;
}
