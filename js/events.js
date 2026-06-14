// Probability calculations and tactical match event generator
import { teams } from "./teams.js";
import { setBallPosition } from "./engine.js";
import { state, recordPlayerStat } from "./state.js";

// Helper to choose a random starting player from a list based on position
function getRandomStartingPlayer(team, positions) {
  // Filter only starting active players (not substitute red-carded ones)
  let playerPool = team.players.filter(p => p.starting);
  
  // Exclude red-carded players (check performance array)
  playerPool = playerPool.filter(p => {
    const record = state.match.playerPerformance[team.id]?.[p.number];
    return !(record && record.redCards > 0);
  });
  
  if (positions && positions.length > 0) {
    const posFiltered = playerPool.filter(p => positions.includes(p.position));
    if (posFiltered.length > 0) playerPool = posFiltered;
  }
  
  if (playerPool.length === 0) {
    // Fallback to any starter
    playerPool = team.players.filter(p => p.starting);
  }
  
  return playerPool[Math.floor(Math.random() * playerPool.length)];
}

// Stamina decay helper
function decayPlayerStamina(teamId, playerNumber, amt) {
  if (state.match.playerStamina[teamId] && state.match.playerStamina[teamId][playerNumber] !== undefined) {
    const currentStamina = state.match.playerStamina[teamId][playerNumber];
    state.match.playerStamina[teamId][playerNumber] = Math.max(0, currentStamina - amt);
  }
}

// Get player stats incorporating fatigue penalties
function getAdjustedPlayerStats(teamId, player) {
  const stamina = state.match.playerStamina[teamId]?.[player.number] ?? 100;
  const ratingMult = stamina < 40 ? 0.8 : 1.0; // -20% stats penalty under 40 stamina
  
  return {
    speed: player.stats.speed * ratingMult,
    passing: player.stats.passing * ratingMult,
    defense: player.stats.defense * ratingMult,
    shooting: player.stats.shooting * ratingMult,
    rating: player.rating * ratingMult
  };
}

export function generateMatchEvent(attackerId) {
  const defenderId = attackerId === "home" ? "away" : "home";
  
  const attackingTeam = teams[attackerId];
  const defendingTeam = teams[defenderId];
  
  // --- FORMATION INFLUENCE MULTIPLIERS ---
  let attFormationMult = 1.0;
  let defFormationMult = 1.0;
  let midFormationMult = 1.0;
  let opponentShotAccuracyMult = 1.0;
  
  // Attacker Formation
  if (attackingTeam.formation === "4-3-3") {
    attFormationMult = 1.15; // Wing attack boost
  } else if (attackingTeam.formation === "4-4-2") {
    midFormationMult = 1.15; // Midfield control
  } else if (attackingTeam.formation === "3-4-3") {
    attFormationMult = 1.25; // Total press
  } else if (attackingTeam.formation === "5-3-2") {
    defFormationMult = 1.2;  // Defensive starter
  }
  
  // Defender Formation
  if (defendingTeam.formation === "5-3-2") {
    opponentShotAccuracyMult = 0.75; // Central shield: drops opponent shot accuracy by 25%
    defFormationMult = 1.3;
  } else if (defendingTeam.formation === "4-4-2") {
    midFormationMult = 1.1;
    defFormationMult = 1.15;
  } else if (defendingTeam.formation === "3-4-3") {
    defFormationMult = 0.9;  // Weakened defense
  }

  // Base tactical ratings adjusted by momentum
  const momentumEffect = attackerId === "home" ? (state.match.momentum / 100) : (-state.match.momentum / 100);
  
  // Difficulty multiplier
  let difficultyMultiplier = 1.0;
  if (attackerId === "away") { // France (AI)
    if (state.config.difficulty === "amateur") difficultyMultiplier = 0.75;
    if (state.config.difficulty === "legendary") difficultyMultiplier = 1.3;
  } else { // Senegal (Player)
    if (state.config.difficulty === "amateur") difficultyMultiplier = 1.25;
    if (state.config.difficulty === "legendary") difficultyMultiplier = 0.8;
  }

  const attackStrength = attackingTeam.tactics.attack * attFormationMult * (1 + momentumEffect * 0.15) * difficultyMultiplier;
  const defenseStrength = defendingTeam.tactics.defense * defFormationMult * (1 - momentumEffect * 0.1) / difficultyMultiplier;

  // Weather effects - appliqué à chaque calcul d'événement
  const weather = state.config.weather;
  let weatherPassMod = 1.0, weatherShotMod = 1.0, weatherTackleMod = 1.0, weatherSetPieceMod = 1.0;

  if (weather === "rainy") {
    weatherPassMod = 0.85;  // passes -15%
    weatherShotMod = 0.90;  // tirs cadrés -10%
    weatherTackleMod = 1.20; // tacles +20%
  } else if (weather === "neon-storm") {
    // Variance des tirs augmentée (alea)
    const randomVariation = 0.85 + Math.random() * 0.30;
    weatherShotMod = randomVariation;
    weatherSetPieceMod = 1.05; // +5% de but sur coup de pied arrêté
  } else if (weather === "altitude") {
    weatherShotMod = 1.15; // vitesse des frappes de loin +15%
    // Endurance consommée ×2 (géré dans decayPlayerStamina)
  }
  
  // Weather modifications
  let foulChanceFactor = 1.0;
  let shootingAccuracyFactor = 1.0;
  let gkSlippage = 0.0;
  
  if (state.config.weather === "rainy") {
    foulChanceFactor = 1.4;
    shootingAccuracyFactor = 0.85; // Wet ball drops accuracy
    gkSlippage = 0.12;
  } else if (state.config.weather === "neon-storm") {
    foulChanceFactor = 1.5;
    shootingAccuracyFactor = 1.05; // unpredictable fast shots
  } else if (state.config.weather === "altitude") {
    shootingAccuracyFactor = 1.15;
  }

  const randomVal = Math.random() * 100;
  const attackSuccessRatio = attackStrength / (attackStrength + defenseStrength);
  const shotProbability = attackSuccessRatio * 38;
  
  // 1. DANGEROUS ATTACK THRESHOLD (Shots on Target / Goals)
  if (randomVal < shotProbability) {
    const striker = getRandomStartingPlayer(attackingTeam, ["Attaquant", "Milieu"]);
    const keeper = getRandomStartingPlayer(defendingTeam, ["Gardien"]);
    
    const adjStriker = getAdjustedPlayerStats(attackerId, striker);
    const adjKeeper = getAdjustedPlayerStats(defenderId, keeper);
    
    // Stamina Cost for shot action
    decayPlayerStamina(attackerId, striker.number, 3); // Sprint/Shot costs 3
    decayPlayerStamina(defenderId, keeper.number, 1);  // Keeper dives cost 1
    
    // Register shot avec effets météo
    state.match.stats.shots[attackerId]++;
    recordPlayerStat(attackerId, striker.number, striker.name, "shot");
    
    // --- EXPECTED GOALS (xG) CALCULATION ---
    // xG is computed dynamically based on position, weather, player ratings, and defensive systems
    let shotDistance = "box"; // penalty, box, long
    const distRand = Math.random() * 100;
    
    let baseRangeXG = 0.28; // Default shot from inside the box
    if (distRand < 12) {
      shotDistance = "penalty";
      baseRangeXG = 0.79; // Penalty kick
    } else if (distRand > 75) {
      shotDistance = "long";
      baseRangeXG = 0.06; // Shoot from outside the box
    } else if (Math.random() < 0.18) {
      shotDistance = "1v1";
      baseRangeXG = 0.65; // Direct 1v1 with keeper
    }
    
    // Modify based on player ratings, weather, and defenders
    let shotXG = baseRangeXG;
    shotXG *= (adjStriker.shooting / 80);
    
    if (state.config.weather === "rainy") {
      shotXG *= 0.85; // Wet slippery grass reduces accuracy
    } else if (state.config.weather === "altitude" && shotDistance === "long") {
      shotXG *= 1.25; // Long shots fly faster
    }
    
    // Formation blocks drop xG
    shotXG *= opponentShotAccuracyMult;
    
    // Cap xG boundaries
    shotXG = Math.max(0.02, Math.min(0.92, parseFloat(shotXG.toFixed(2))));
    
    // Accumulate team xG
    state.match.stats.xg[attackerId] = parseFloat((state.match.stats.xg[attackerId] + shotXG).toFixed(2));
    
    // Coords generation on Canvas Pitch (Senegal home, France away)
    // Coords x ranges 0 to 100, Y ranges 0 to 100. Goal is vertically center (y=50)
    let targetY = 32 + Math.random() * 36;
    let targetX = attackerId === "home" ? 84 + Math.random() * 11 : 5 + Math.random() * 11;
    // Normaliser les coordonnées (0‑1) et mettre à jour la position du ballon
    setBallPosition(targetX / 100, targetY / 100);
    
    // Shot On Target vs Missed
    const strikerAccuracy = (adjStriker.shooting + attackingTeam.tactics.attack) / 2 * shootingAccuracyFactor * opponentShotAccuracyMult;
    const shotOnTargetProb = 40 + (strikerAccuracy - 75) * 0.8;
    
    if (Math.random() * 100 < shotOnTargetProb) {
      state.match.stats.shotsOnTarget[attackerId]++;
      
      // Goal vs Save
      const gkRating = (adjKeeper.defense + defendingTeam.tactics.goalkeeping) / 2 * (1 - gkSlippage);
      const goalThreshold = (shotXG * 100) + (adjStriker.shooting - gkRating) * 0.3 + (momentumEffect * 10);
      
      if (Math.random() * 100 < goalThreshold) {
        // GOAL!
        state.match.score[attackerId]++;
        recordPlayerStat(attackerId, striker.number, striker.name, "goal");
        
        // Random assist from teammate (30% chance)
        if (Math.random() < 0.3) {
          const assister = getRandomStartingPlayer(attackingTeam, ["Milieu", "Attaquant"]);
          if (assister.number !== striker.number) {
            recordPlayerStat(attackerId, assister.number, assister.name, "assist");
          }
        }
        
        // Large momentum shift
        const shiftAmt = attackerId === "home" ? 35 : -35;
        state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum + shiftAmt));
        
        // Log in Match History for REPLAY triggers
        state.match.matchHistory.push({
          type: "goal",
          time: state.match.timer,
          x: targetX,
          y: targetY,
          teamId: attackerId,
          playerName: striker.name,
          playerNumber: striker.number,
          xg: shotXG
        });

        // Trigger premium EA Sports style goal modal overlay
        if (typeof window !== "undefined" && window.showGoalModal) {
          const gameMins = Math.floor(state.match.timer / 60);
          window.showGoalModal(attackerId, striker.name, `${gameMins}e`);
        }
        
        return {
          type: "goal",
          teamId: attackerId,
          playerName: striker.name,
          playerNumber: striker.number,
          detail: "scored"
        };
      } else {
        // Goalkeeper Flying Save!
        state.match.stats.saves[defenderId]++;
        recordPlayerStat(defenderId, keeper.number, keeper.name, "save");
        
        const shiftAmt = defenderId === "home" ? 12 : -12;
        state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum + shiftAmt));
        
        // Log big chances in history for REPLAY triggers (xG > 0.35 or outstanding save)
        if (shotXG >= 0.32) {
          state.match.matchHistory.push({
            type: "big chance",
            time: state.match.timer,
            x: targetX,
            y: targetY,
            teamId: attackerId,
            playerName: striker.name,
            playerNumber: striker.number,
            xg: shotXG
          });
        }
        
        return {
          type: "save",
          teamId: defenderId,
          playerName: keeper.name,
          playerNumber: keeper.number,
          detail: "saved"
        };
      }
    } else {
      // Off target shot
      return {
        type: "shot-missed",
        teamId: attackerId,
        playerName: striker.name,
        playerNumber: striker.number,
        detail: "missed"
      };
    }
  }
  
  // 2. DEFENSIVE FOULS & EXCLUSIONS
  const foulProbability = 12 * foulChanceFactor;
  if (randomVal < shotProbability + foulProbability) {
    const defender = getRandomStartingPlayer(defendingTeam, ["Défenseur", "Milieu"]);
    const adjDef = getAdjustedPlayerStats(defenderId, defender);
    
    // Tackle stamina cost is 5
    decayPlayerStamina(defenderId, defender.number, 5);
    
    state.match.stats.fouls[defenderId]++;
    recordPlayerStat(defenderId, defender.number, defender.name, "tackle", -1);
    
    const cardRand = Math.random() * 100;
    if (cardRand < 5) {
      // Direct red card
      state.match.stats.redCards[defenderId]++;
      recordPlayerStat(defenderId, defender.number, defender.name, "red");
      
      const shiftAmt = defenderId === "home" ? -30 : 30;
      state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum + shiftAmt));
      
      return {
        type: "red-card",
        teamId: defenderId,
        playerName: defender.name,
        playerNumber: defender.number,
        detail: "red"
      };
    } else if (cardRand < 30) {
      // Yellow card
      state.match.stats.yellowCards[defenderId]++;
      recordPlayerStat(defenderId, defender.number, defender.name, "yellow");
      
      return {
        type: "yellow-card",
        teamId: defenderId,
        playerName: defender.name,
        playerNumber: defender.number,
        detail: "yellow"
      };
    }
    
    return {
      type: "foul",
      teamId: defenderId,
      playerName: defender.name,
      playerNumber: defender.number,
      detail: "foul"
    };
  }
  
  // 3. CORNER KICKS
  const cornerProbability = 8;
  if (randomVal < shotProbability + foulProbability + cornerProbability) {
    state.match.stats.corners[attackerId]++;
    return {
      type: "corner",
      teamId: attackerId,
      detail: "corner"
    };
  }
  
  // 4. OFFSIDE
  const offsideProbability = 5;
  if (randomVal < shotProbability + foulProbability + cornerProbability + offsideProbability) {
    state.match.stats.offsides[attackerId]++;
    return {
      type: "offside",
      teamId: attackerId,
      detail: "offside"
    };
  }
  
  // 5. STANDARD BUILD-UP / INTERCEPTIONS & PASSES
  // Midfield control determines pass completion rate
  const midHome = teams.home.tactics.midfield * midFormationMult * (1 + state.match.momentum / 200);
  const midAway = teams.away.tactics.midfield * midFormationMult * (1 - state.match.momentum / 200) * difficultyMultiplier;
  
  const midRatio = midHome / (midHome + midAway);
  const interceptThreshold = midRatio * 100;
  
  const buildUpStriker = getRandomStartingPlayer(attackingTeam, ["Milieu", "Défenseur"]);
  const interceptDefender = getRandomStartingPlayer(defendingTeam, ["Milieu", "Défenseur"]);
  
  // Pass action cost 1 stamina
  decayPlayerStamina(attackerId, buildUpStriker.number, 1);
  
  if (Math.random() * 100 > interceptThreshold) {
    // Tackle won / Intercepted!
    decayPlayerStamina(defenderId, interceptDefender.number, 2); // defensive interception effort costs 2
    
    state.match.stats.tacklesWon[defenderId]++;
    recordPlayerStat(defenderId, interceptDefender.number, interceptDefender.name, "tackle");
    
    const shiftAmt = defenderId === "home" ? 4 : -4;
    state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum + shiftAmt));
    
    return {
      type: "intercept",
      teamId: defenderId,
      playerName: interceptDefender.name,
      playerNumber: interceptDefender.number,
      detail: "interception"
    };
  } else {
    // Completed Pass!
    state.match.stats.passesCompleted[attackerId]++;
    
    const shiftAmt = attackerId === "home" ? 2 : -2;
    state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum + shiftAmt));
    
    return {
      type: "pass",
      teamId: attackerId,
      playerName: buildUpStriker.name,
      playerNumber: buildUpStriker.number,
      detail: "pass"
    };
  }
}
