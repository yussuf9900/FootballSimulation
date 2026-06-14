// Application State Management for Cinematic Football Simulation
import { teams } from "./teams.js";
import { scenarios } from "./scenarios.js";

export const state = {
  // Navigation / SPA Page Active
  activeSection: "home", // home, setup, simulation, results, about

  // Match Configuration Settings
  config: {
    difficulty: "professional", // amateur, professional, legendary
    duration: 5, // match duration in minutes (simulated)
    weather: "clear", // clear, rainy, neon-storm, altitude
    speedFactor: 2.0, // speed of clock simulation (2.0 = 2x speed)
    soundEnabled: true,
  },

  // Running Match Simulation Stats
  match: {
    // Position du ballon (coordonnées normalisées 0‑1)
    ball: { x: 0.5, y: 0.5 },
    isPlaying: false,
    isReplaying: false, // Freeze gameplay rendering, focus on Canvas sequence play
    period: 1, // 1st half, 2nd half, etc.
    timer: 0, // elapsed match time in seconds
    timerInterval: null,
    
    score: {
      home: 0,
      away: 0
    },
    
    // Live match-tracker metrics
    stats: {
      possession: { home: 50, away: 50 },
      shots: { home: 0, away: 0 },
      shotsOnTarget: { home: 0, away: 0 },
      corners: { home: 0, away: 0 },
      fouls: { home: 0, away: 0 },
      yellowCards: { home: 0, away: 0 },
      redCards: { home: 0, away: 0 },
      saves: { home: 0, away: 0 },
      offsides: { home: 0, away: 0 },
      
      // Advanced Analytics
      xg: { home: 0.0, away: 0.0 }, // Expected Goals
      passesCompleted: { home: 0, away: 0 },
      tacklesWon: { home: 0, away: 0 }
    },

    // Dynamic momentum index (-100 for France, +100 for Senegal)
    momentum: 0,
    
    // Events log & Feed history
    feed: [],
    
    // Individual players records for MVP calculation
    playerPerformance: {
      home: {},
      away: {}
    },
    
    // Individual Stamina meters (0 to 100)
    playerStamina: {
      home: {}, // e.g. { "10": 100, "16": 98 }
      away: {}
    },
    
    // Number of replacements used (limit 3 per team)
    subsMade: {
      home: 0,
      away: 0
    },
    
    // Challenge Scenario State
    activeScenario: null, // "remontada", "tempete", "resistance"
    scenarioSuccess: false,
    
    // Saved big chances / goals for Replay mode
    matchHistory: [],
    
    // Current event tracking (for visualization triggers)
    activeVisualTrigger: null, // "goal", "shot", "foul", etc.
    triggerSide: null // "home" or "away"
  }
};

// Reset match state to defaults for a fresh simulation
export function resetMatchState() {
  state.match.isPlaying = false;
  state.match.isReplaying = false;
  state.match.period = 1;
  state.match.timer = 0;
  
  if (state.match.timerInterval) {
    clearInterval(state.match.timerInterval);
    state.match.timerInterval = null;
  }
  
  state.match.score.home = 0;
  state.match.score.away = 0;
  
  state.match.stats = {
    possession: { home: 50, away: 50 },
    shots: { home: 0, away: 0 },
    shotsOnTarget: { home: 0, away: 0 },
    corners: { home: 0, away: 0 },
    fouls: { home: 0, away: 0 },
    yellowCards: { home: 0, away: 0 },
    redCards: { home: 0, away: 0 },
    saves: { home: 0, away: 0 },
    offsides: { home: 0, away: 0 },
    
    xg: { home: 0.0, away: 0.0 },
    passesCompleted: { home: 0, away: 0 },
    tacklesWon: { home: 0, away: 0 }
  };
  
  state.match.momentum = 0;
  state.match.feed = [];
  state.match.matchHistory = [];
  state.match.activeScenario = null;
  state.match.scenarioSuccess = false;
  state.match.subsMade = { home: 0, away: 0 };
  
  state.match.playerPerformance = {
    home: {},
    away: {}
  };
  
  state.match.playerStamina = {
    home: {},
    away: {}
  };
  
  // Initialize starting players stamina to 100
  ["home", "away"].forEach(teamId => {
    teams[teamId].players.forEach(p => {
      state.match.playerStamina[teamId][p.number] = 100;
    });
  });
  
  state.match.activeVisualTrigger = null;
  state.match.triggerSide = null;
}

// Register detailed events for individual players to calculate match ratings
export function recordPlayerStat(teamId, playerNumber, playerName, statType, val = 1) {
  const teamPerf = state.match.playerPerformance[teamId];
  if (!teamPerf[playerNumber]) {
    teamPerf[playerNumber] = {
      name: playerName,
      goals: 0,
      assists: 0,
      shots: 0,
      saves: 0,
      tackles: 0,
      yellowCards: 0,
      redCards: 0,
      rating: 6.0
    };
  }
  
  const perf = teamPerf[playerNumber];
  
  if (statType === "goal") {
    perf.goals += val;
    perf.rating += 2.0;
  } else if (statType === "assist") {
    perf.assists += val;
    perf.rating += 1.0;
  } else if (statType === "shot") {
    perf.shots += val;
    perf.rating += 0.3;
  } else if (statType === "save") {
    perf.saves += val;
    perf.rating += 0.8;
  } else if (statType === "tackle") {
    perf.tackles += val;
    perf.rating += 0.4;
  } else if (statType === "yellow") {
    perf.yellowCards += val;
    perf.rating -= 1.0;
  } else if (statType === "red") {
    perf.redCards += val;
    perf.rating -= 3.0;
  }
  
  // Cap ratings
  perf.rating = Math.min(10.0, Math.max(1.0, parseFloat(perf.rating.toFixed(1))));
}

// Surcharge states to load scenario parameters
export function loadScenario(scenarioId) {
  const sc = scenarios.find(s => s.id === scenarioId);
  if (!sc) return;
  
  resetMatchState();
  
  state.match.activeScenario = scenarioId;
  state.config.weather = sc.weather;
  state.config.difficulty = sc.difficulty;
  
  state.match.score.home = sc.scoreHome;
  state.match.score.away = sc.scoreAway;
  
  state.match.timer = sc.minute * 60;
  state.match.period = sc.minute >= 45 ? 2 : 1;
  
  // Pre-load red cards if set
  if (sc.redCards) {
    ["home", "away"].forEach(teamId => {
      sc.redCards[teamId].forEach(number => {
        state.match.stats.redCards[teamId]++;
        
        // Find player and record red card
        const player = teams[teamId].players.find(p => p.number === number);
        if (player) {
          recordPlayerStat(teamId, number, player.name, "red");
        }
      });
    });
  }
  
  // Load pre-decayed stamina
  ["home", "away"].forEach(teamId => {
    teams[teamId].players.forEach(p => {
      state.match.playerStamina[teamId][p.number] = Math.round(100 * sc.staminaMultiplier);
    });
  });
  
  // Initial context lines for terminals
  const mins = Math.floor(state.match.timer / 60);
  const secs = state.match.timer % 60;
  const timeFormatted = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  
  state.match.feed.push({
    time: timeFormatted,
    type: "scenario-start",
    teamId: null,
    text: `📋 OBJECTIF DE MISSION : ${sc.objective}`
  });
  
  state.match.feed.push({
    time: timeFormatted,
    type: "scenario-start",
    teamId: null,
    text: `⚠️ DÉFI BRUITÉ : ${sc.title.toUpperCase()} DÉMARRÉ !`
  });
}
