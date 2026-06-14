// Core Match Clock and Simulation Loop Ticker
import { state, resetMatchState } from "./state.js";
import { generateMatchEvent } from "./events.js";
import { getCommentaryLine } from "./commentary.js";
import { playWhistle, playGoal, adjustAmbientVolume } from "./audio.js";

// Helper to format game timer (seconds) to MM:SS string
export function formatChrono(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
}

export function setBallPosition(nx, ny) { state.match.ball = { x: nx, y: ny }; }

export function startSimulation(onTickCallback, onPeriodEndCallback, onMatchEndCallback) {
  if (state.match.isPlaying) return;
  
  state.match.isPlaying = true;
  
  // Synthesize referee whistle at kickoff if it's the start of a period
  if (state.match.timer === 0 || state.match.timer === 2700 || (state.match.activeScenario && state.match.feed.length <= 3)) {
    playWhistle();
    
    // Kickoff commentary (if not running a loaded scenario which already has logs)
    if (!state.match.activeScenario) {
      const kickoffEvent = {
        type: "periodStart",
        detail: state.match.period
      };
      logEvent(kickoffEvent);
    }
  }
  
  const tickDurationMs = 1000 / state.config.speedFactor;
  
  state.match.timerInterval = setInterval(() => {
    runMatchTick(onTickCallback, onPeriodEndCallback, onMatchEndCallback);
  }, tickDurationMs);
}

export function pauseSimulation() {
  if (!state.match.isPlaying) return;
  state.match.isPlaying = false;
  if (state.match.timerInterval) {
    clearInterval(state.match.timerInterval);
    state.match.timerInterval = null;
  }
}

function runMatchTick(onTick, onPeriodEnd, onMatchEnd) {
  // CRITICAL: Freeze all clock increments and strategic checks during REPLAY sequences!
  if (state.match.isReplaying) return;

  // 1. Calculate time step
  // Standard match has 90 minutes = 5400 game seconds.
  // A standard half has 45 minutes = 2700 game seconds.
  // If config.duration is in minutes, total real match duration = duration * 60 seconds.
  const durationInRealSeconds = state.config.duration * 60;
  const gameSecondsPerTick = 5400 / durationInRealSeconds;
  
  const oldTimer = state.match.timer;
  state.match.timer += gameSecondsPerTick;
  state.match.timer = Math.round(state.match.timer);
  
  // 2. Control periods boundaries
  const halfTime = 2700; // 45:00
  const fullTime = 5400; // 90:00
  
  let periodCompleted = false;
  let matchCompleted = false;
  
  if (state.match.period === 1 && state.match.timer >= halfTime) {
    state.match.timer = halfTime;
    state.match.period = 2;
    periodCompleted = true;
  } else if (state.match.period === 2 && state.match.timer >= fullTime) {
    state.match.timer = fullTime;
    matchCompleted = true;
  }
  
  // 3. Check for specific fatigue notifications (e.g. at 45' half time or 60' mark)
  if (oldTimer < 3600 && state.match.timer >= 3600) {
    // 60 minutes exhaustion check: Log alerts into feed
    logEvent({
      type: "pass", // neutral
      teamId: null,
      text: "⚡ NOTIFICATION DU PREPARATEUR : La fatigue individuelle se fait ressentir. Les joueurs ayant moins de 40% d'endurance subissent des malus physiques (-20% stats) !"
    });
  }

  // 4. Dynamic possession updates & stats simulation
  simulatePossessionAndMomentum();
  
  // 5. Probability-based match events trigger
  const eventProbabilityPerSecondOfGameTime = 0.007; 
  const accumulatedEventChance = gameSecondsPerTick * eventProbabilityPerSecondOfGameTime;
  
  if (!periodCompleted && !matchCompleted && Math.random() < accumulatedEventChance) {
    // Choose who attacks based on current possession share
    const possessor = Math.random() * 100 < state.match.stats.possession.home ? "home" : "away";
    const event = generateMatchEvent(possessor);
    
    if (event) {
      logEvent(event);
      
      // Visual feedback triggers for canvas
      state.match.activeVisualTrigger = event.type;
      state.match.triggerSide = event.teamId || possessor;
      
      // Synthesis of goal sounds immediately
      if (event.type === "goal") {
        playGoal();
      } else if (event.type === "foul" || event.type === "red-card" || event.type === "yellow-card") {
        playWhistle();
      }
      
      // Dynamic crowd audio adjustment
      adjustAmbientVolume(Math.abs(state.match.momentum) / 100);
    }
  } else {
    // Reset visual trigger if no event occurred this tick
    state.match.activeVisualTrigger = null;
    state.match.triggerSide = null;
  }
  
  // 6. Periodic UI updates
  onTick();
  
  // 7. Handle Period / Match Ends
  if (periodCompleted) {
    pauseSimulation();
    playWhistle();
    logEvent({ type: "periodEnd", detail: 1 });
    onPeriodEnd(1);
  } else if (matchCompleted) {
    pauseSimulation();
    playWhistle();
    logEvent({ type: "periodEnd", detail: 2 });
    
    // Check scenario challenges objectives at full time!
    if (state.match.activeScenario) {
      evaluateScenarioSuccess();
    }
    
    calculateMatchMVP();
    onMatchEnd();
  }
}

function simulatePossessionAndMomentum() {
  state.match.momentum = state.match.momentum * 0.96;
  state.match.momentum += (Math.random() - 0.5) * 6;
  state.match.momentum = Math.max(-100, Math.min(100, state.match.momentum));
  
  const baseHomePoss = 50 + (state.match.momentum / 4);
  const clampedHomePoss = Math.max(30, Math.min(70, Math.round(baseHomePoss)));
  
  state.match.stats.possession.home = clampedHomePoss;
  state.match.stats.possession.away = 100 - clampedHomePoss;
}

function logEvent(event) {
  const timeFormatted = formatChrono(state.match.timer);
  let loggedItem = {
    time: timeFormatted,
    type: event.type ?? "pass",
    teamId: event.teamId || null,
    text: event.text ?? getCommentaryLine(event)
  };
  
  state.match.feed.unshift(loggedItem);
  
  if (state.match.feed.length > 50) {
    state.match.feed.pop();
  }
}

function evaluateScenarioSuccess() {
  const scId = state.match.activeScenario;
  const scoreHome = state.match.score.home;
  const scoreAway = state.match.score.away;
  
  let success = false;
  if (scId === "remontada") {
    // Objective: Senegal draw or win
    success = (scoreHome >= scoreAway);
  } else if (scId === "tempete") {
    // Objective: France win
    success = (scoreAway > scoreHome);
  } else if (scId === "resistance") {
    // Objective: Senegal win
    success = (scoreHome > scoreAway);
  }
  
  state.match.scenarioSuccess = success;
}

function calculateMatchMVP() {
  let mvp = { name: "Sadio Mané", number: 10, teamId: "home", rating: 8.5, mvpScore: 0 };
  let bestMvpScore = 0.0;
  
  ["home", "away"].forEach(teamId => {
    const players = state.match.playerPerformance[teamId];
    for (const number in players) {
      const perf = players[number];
      // Calculate MVP score based on detailed stats
      const mvpScore = (perf.goals * 3) + (perf.assists * 1.5) + (perf.saves * 1.2) + (perf.tackles * 0.5);
      
      if (mvpScore > bestMvpScore) {
        bestMvpScore = mvpScore;
        mvp = {
          name: perf.name,
          number: parseInt(number),
          teamId: teamId,
          rating: perf.rating,
          mvpScore: mvpScore
        };
      }
    }
  });
  
  state.match.mvp = mvp;
}
