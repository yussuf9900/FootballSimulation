// Unified UI Controller and Visual Render Engine
import { state, resetMatchState } from "./state.js";
import { teams } from "./teams.js";
import { startSimulation, pauseSimulation, formatChrono } from "./engine.js";
import * as audio from "./audio.js";
import { scenarios } from "./scenarios.js";

// Global Chart Instance for results screen
let resultsChart = null;

// Responsive canvas helpers
function debounce(fn, wait = 100) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

function resizeMatchCanvas() {
  const canvasEl = document.getElementById('match-canvas');
  const container = document.querySelector('.canvas-radar-container');
  if (!canvasEl || !container) return;

  const width = Math.max(200, Math.min(container.clientWidth, window.innerWidth));
  const height = Math.round(width / 2); // 2:1 ratio

  // Set CSS size so element scales responsively
  canvasEl.style.width = `${width}px`;
  canvasEl.style.height = `${height}px`;

  // Reinitialize internal buffer to match new display size
  try {
    if (typeof initCanvasVisualizer === 'function') {
      if (typeof canvasAnimId !== 'undefined' && canvasAnimId) cancelAnimationFrame(canvasAnimId);
      initCanvasVisualizer();
    }
  } catch (e) {
    // ignore
    console.warn('[resizeMatchCanvas] resize error', e);
  }
}

function setupCanvasResizeHandlers() {
  // On load and on resize keep canvas proportional
  window.addEventListener('load', () => resizeMatchCanvas());
  window.addEventListener('resize', debounce(() => resizeMatchCanvas(), 120));
  // Observe container size changes
  const container = document.querySelector('.canvas-radar-container');
  if (container && window.ResizeObserver) {
    const ro = new ResizeObserver(debounce(() => resizeMatchCanvas(), 120));
    ro.observe(container);
  }
}

// Replay System Variables
let isReplayPromptActive = false;
let replayPromptTimeout = null;
let replayPromptInterval = null;
let activeReplayAction = null;
let replayStartTime = 0;
const replayDuration = 4000; // 4 seconds

// Substitution System Variables
let currentSwapStarter = null;
let currentSwapTeamId = null;

// ==========================================================
   // 1. LOADER & INITIALIZATION SYSTEM
   // ==========================================================
window.addEventListener("DOMContentLoaded", () => {
  initializeLoader();
  initializeCustomCursor();
  initializeNavigation();
  initializeSetupScreen();
  initializeSimulationControls();
  initializeResultsScreen();
  
  // Custom interactive initializations
  initializeMetrologyDrawer();
  initializeFormationsMiniPitch();
  initializeSubstitutionsSystem();
  initializeScenariosSystem();
  initializeReplaySystem();
  initializeGoalModalStyles();
  
  lucide.createIcons();
  // Setup responsive canvas handlers
  setupCanvasResizeHandlers();
});

function initializeLoader() {
  const progressEl = document.getElementById("loader-progress");
  const textEl = document.getElementById("loader-text");
  const loaderEl = document.getElementById("loader");
  
  const loadingSteps = [
    { percent: 15, text: "CHARGEMENT DU CONFIGURATEUR..." },
    { percent: 35, text: "CHARGEMENT DE LA BASE DE DONNÉES DES ROSTERS..." },
    { percent: 55, text: "SYNTHÈSE DU MODULE D'ACOUSTIQUE STADIALE..." },
    { percent: 78, text: "CALIBRATION DU RADAR HOLOGRAPHIQUE INTERACTIF..." },
    { percent: 95, text: "CHARGEMENT DES COMPOSANTS ANTI-GRAVITÉ VISIONOS..." },
    { percent: 100, text: "MOTEUR D'INTELLIGENCE TACTIQUE OPÉRATIONNEL !" }
  ];
  
  let currentStep = 0;
  
  const interval = setInterval(() => {
    if (currentStep < loadingSteps.length) {
      const step = loadingSteps[currentStep];
      progressEl.style.width = `${step.percent}%`;
      textEl.textContent = step.text;
      currentStep++;
      
      // Play a quick synth hover sound as elements initialize
      audio.playHover();
    } else {
      clearInterval(interval);
      
      // Fade out loader with GSAP
      gsap.to(loaderEl, {
        opacity: 0,
        duration: 0.8,
        ease: "power2.out",
        onComplete: () => {
          loaderEl.style.visibility = "hidden";
          document.body.classList.remove("loading-state");
          
          // Trigger entry animation for homepage hero cards
          animateHeroEntry();
        }
      });
    }
  }, 350);
}

function animateHeroEntry() {
  gsap.from(".hero-headline", { opacity: 0, y: 30, duration: 0.8, ease: "power3.out" });
  gsap.from(".hero-subtitle", { opacity: 0, y: 20, duration: 0.8, delay: 0.15, ease: "power3.out" });
  gsap.from(".hero-description", { opacity: 0, y: 20, duration: 0.8, delay: 0.25, ease: "power3.out" });
  gsap.from(".hero-cta-deck button", { opacity: 0, y: 20, stagger: 0.12, duration: 0.8, delay: 0.35, ease: "power3.out" });
  gsap.from(".holo-glass-card", { opacity: 0, scale: 0.9, duration: 1, delay: 0.45, ease: "back.out(1.2)" });
}

// ==========================================================
   // 2. CUSTOM MAGNETIC CURSOR TACTILITY
   // ==========================================================
function initializeCustomCursor() {
  const cursor = document.getElementById("custom-cursor");
  const glow = document.getElementById("custom-cursor-glow");
  
  let mouseX = 0, mouseY = 0;
  let cursorX = 0, cursorY = 0;
  let glowX = 0, glowY = 0;
  
  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });
  
  // High-performance lerping frame ticks
  function tickCursor() {
    // 1. Smooth inner dot
    cursorX += (mouseX - cursorX) * 0.22;
    cursorY += (mouseY - cursorY) * 0.22;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
    
    // 2. Smooth outer glow circle (slower for lagging depth effect)
    glowX += (mouseX - glowX) * 0.095;
    glowY += (mouseY - glowY) * 0.095;
    glow.style.left = `${glowX}px`;
    glow.style.top = `${glowY}px`;
    
    requestAnimationFrame(tickCursor);
  }
  tickCursor();
  
  // Custom button interactions
  document.body.addEventListener("mouseover", (e) => {
    const target = e.target.closest("button, a, input, select, [data-nav]");
    if (target) {
      document.body.classList.add("hover-btn");
      audio.playHover();
      
      // Customize hover color according to team branding tags
      if (target.closest(".side-senegal") || target.closest(".home-team-block") || target.classList.contains("fill-green") || target.textContent.includes("SÉNÉGAL")) {
        document.body.classList.add("hover-green");
      } else if (target.closest(".side-france") || target.closest(".away-team-block") || target.classList.contains("fill-blue") || target.textContent.includes("FRANCE")) {
        document.body.classList.add("hover-blue");
      }
    }
  });
  
  document.body.addEventListener("mouseout", (e) => {
    const target = e.target.closest("button, a, input, select, [data-nav]");
    if (target) {
      document.body.classList.remove("hover-btn", "hover-green", "hover-blue");
    }
  });
}

// ==========================================================
   // 3. SPA ROUTING & PAGES TRANSITIONS
   // ==========================================================
function initializeNavigation() {
  const navItems = document.querySelectorAll(".nav-item, [data-target]");
  
  navItems.forEach(item => {
    item.addEventListener("click", () => {
      const targetSectionId = item.getAttribute("data-target");
      if (targetSectionId) {
        navigateTo(targetSectionId);
      }
    });
  });
  
  // Branding click goes home
  document.querySelector(".nav-branding").addEventListener("click", () => {
    navigateTo("home");
  });
  
  // Global Sound volume toggle btn
  const soundBtn = document.getElementById("sound-btn");
  const soundIcon = document.getElementById("sound-icon");
  
  soundBtn.addEventListener("click", () => {
    state.config.soundEnabled = !state.config.soundEnabled;
    audio.playClick();
    
    if (state.config.soundEnabled) {
      soundIcon.setAttribute("data-lucide", "volume-2");
      if (state.match.isPlaying) {
        audio.startStadiumAmbient();
      }
      showToast("Audio et synthèse sonore réactivés.");
    } else {
      soundIcon.setAttribute("data-lucide", "volume-x");
      audio.stopStadiumAmbient();
      showToast("Audio désactivé.");
    }
    lucide.createIcons();
  });
  
  // Scroll Listener for Navbar floating effects
  window.addEventListener("scroll", () => {
    const navbar = document.querySelector(".glass-navbar");
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });
}

export function navigateTo(sectionId) {
  if (state.activeSection === sectionId) return;
  
  const currentSection = document.getElementById(`sec-${state.activeSection}`);
  const nextSection = document.getElementById(`sec-${sectionId}`);
  
  if (!nextSection) return;
  
  // Play select sound
  audio.playClick();
  
  // Update nav buttons active states
  document.querySelectorAll(".nav-item").forEach(btn => {
    if (btn.getAttribute("data-target") === sectionId) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  
  // Dynamic Ambient Lights adjustment according to section theme!
  const greenOrb = document.querySelector(".orb-green");
  const blueOrb = document.querySelector(".orb-blue");
  
  if (sectionId === "setup") {
    gsap.to(greenOrb, { opacity: 0.1, x: "-5vw", duration: 1 });
    gsap.to(blueOrb, { opacity: 0.1, x: "5vw", duration: 1 });
  } else if (sectionId === "simulation") {
    gsap.to(greenOrb, { opacity: 0.22, x: "-10vw", duration: 1.5 });
    gsap.to(blueOrb, { opacity: 0.22, x: "10vw", duration: 1.5 });
    
    // Smooth scroll and play crowd ambient
    audio.startStadiumAmbient();
  } else {
    gsap.to(greenOrb, { opacity: 0.15, x: "0vw", duration: 1 });
    gsap.to(blueOrb, { opacity: 0.15, x: "0vw", duration: 1 });
  }

  // GSAP Tab sweeping transition
  gsap.to(currentSection, {
    opacity: 0,
    y: -20,
    duration: 0.4,
    ease: "power2.in",
    onComplete: () => {
      currentSection.classList.remove("active");
      nextSection.classList.add("active");
      
      // Animate next section entry
      gsap.fromTo(nextSection, 
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }
      );
      
      state.activeSection = sectionId;
      
      // Render results data when navigating to results section
      if (sectionId === "results") {
        renderResultsData();
      }
    }
  });
}

// ==========================================================
   // 4. CONFIGURATION PAGE CONTROLS
   // ==========================================================
let rosterActiveTeam = "home";

function initializeSetupScreen() {
  const rosterTabHome = document.querySelector('.roster-tab-btn[data-team="home"]');
  const rosterTabAway = document.querySelector('.roster-tab-btn[data-team="away"]');
  
  rosterTabHome.addEventListener("click", () => {
    rosterActiveTeam = "home";
    rosterTabHome.classList.add("active");
    rosterTabAway.classList.remove("active");
    renderRosterList();
    audio.playClick();
  });
  
  rosterTabAway.addEventListener("click", () => {
    rosterActiveTeam = "away";
    rosterTabAway.classList.add("active");
    rosterTabHome.classList.remove("active");
    renderRosterList();
    audio.playClick();
  });
  
  // Difficulty Buttons
  const diffBtns = document.querySelectorAll(".difficulty-btn");
  diffBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      diffBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.config.difficulty = btn.getAttribute("data-difficulty");
      audio.playClick();
      showToast(`Difficulté IA définie sur : ${state.config.difficulty.toUpperCase()}`);
    });
  });
  
  // Match Duration Slider
  const durationSlider = document.getElementById("input-duration");
  const durationBadge = document.getElementById("val-duration");
  
  durationSlider.addEventListener("input", () => {
    const mins = durationSlider.value;
    durationBadge.textContent = `${mins} Minute${mins > 1 ? 's' : ''}`;
    state.config.duration = parseInt(mins);
  });
  durationSlider.addEventListener("change", () => audio.playHover());
  
  // Match Speed Slider
  const speedSlider = document.getElementById("input-speed");
  const speedBadge = document.getElementById("val-speed");
  
  speedSlider.addEventListener("input", () => {
    const speed = speedSlider.value;
    speedBadge.textContent = `${parseFloat(speed).toFixed(1)}x`;
    state.config.speedFactor = parseFloat(speed);
  });
  speedSlider.addEventListener("change", () => audio.playHover());
  
  // Weather card select
  const weatherCards = document.querySelectorAll(".weather-card");
  weatherCards.forEach(card => {
    card.addEventListener("click", () => {
      weatherCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      state.config.weather = card.getAttribute("data-weather");
      audio.playClick();
      
      // Dynamic description mapping
      const desc = {
        clear: "Tempéré et Sec. Facteurs de fatigue standard.",
        rainy: "Pluie dense. Ballon fuyant, tacles glissés et glissades fréquents !",
        "neon-storm": "Orage Cybernétique. Électricités statiques, momentum ultra-volatile !",
        altitude: "Altitude extrême. Rareté d'oxygène, tirs de loin fulgurants !"
      };
      
      showToast(`Climatologie réglée : ${desc[state.config.weather]}`);
    });
  });
  
  // Main Launch Button click
  document.getElementById("btn-start-match").addEventListener("click", () => {
    triggerStartMatch();
  });
  
  // Initial roster render
  renderRosterList();
}

function renderRosterList() {
  const container = document.getElementById("squad-display-container");
  const team = teams[rosterActiveTeam];
  
  // Update Tactics gauges
  const attackGauge = document.getElementById("tactics-attack");
  const attackVal = document.getElementById("tactics-attack-val");
  const defenseGauge = document.getElementById("tactics-defense");
  const defenseVal = document.getElementById("tactics-defense-val");
  
  attackGauge.style.width = `${team.tactics.attack}%`;
  attackVal.textContent = team.tactics.attack;
  defenseGauge.style.width = `${team.tactics.defense}%`;
  defenseVal.textContent = team.tactics.defense;
  
  // Roster lists rendering
  container.innerHTML = "";
  
  team.players.forEach(p => {
    const card = document.createElement("div");
    card.className = `player-list-row ${p.starting ? 'starter-row' : 'sub-row'}`;
    card.style.cursor = "pointer";
    card.innerHTML = `
      <span class="p-number">${p.number.toString().padStart(2, "0")}</span>
      <img src="${p.avatar}" alt="${p.name}" class="p-avatar">
      <div class="p-meta">
        <span class="p-name">${p.name} ${p.starting ? '<span style="font-size:9px; color:var(--color-gold); font-weight:bold;">(TITULAIRE)</span>' : '<span style="font-size:9px; opacity:0.5;">(BANC)</span>'}</span>
        <span class="p-position">${p.position}</span>
      </div>
      <span class="p-rating-tag">${p.rating} RATING</span>
    `;
    
    card.addEventListener("click", () => {
      if (p.starting) {
        openSubstitutionsSystemModal(rosterActiveTeam, p);
      } else {
        showToast("Cliquez sur un joueur titulaire (TITULAIRE) pour le remplacer.");
      }
    });
    
    container.appendChild(card);
  });
}

function triggerStartMatch() {
  // 1. Reset match states
  resetMatchState();
  
  // 2. Initialize graphics visuals
  document.getElementById("sim-crest-home").src = teams.home.flag;
  document.getElementById("sim-crest-away").src = teams.away.flag;
  document.getElementById("sim-score-home").textContent = "0";
  document.getElementById("sim-score-away").textContent = "0";
  document.getElementById("sim-chrono-display").textContent = "00:00";
  document.getElementById("sim-period-display").textContent = "1ÈRE MI-TEMPS";
  document.getElementById("sim-status-text").textContent = "SIMULATION OPÉRATIONNELLE";
  document.getElementById("sim-weather-badge").textContent = state.config.weather.toUpperCase();
  
  // Set formation badges
  document.getElementById("sim-form-home").textContent = teams.home.formation;
  document.getElementById("sim-form-away").textContent = teams.away.formation;
  
  // Clear feed terminal
  const terminal = document.getElementById("terminal-feed-container");
  terminal.innerHTML = `
    <div class="terminal-row line-glow row-gold">
      <span class="terminal-time">[00:00]</span>
      <span class="terminal-msg">🏟️ INITIALISATION DES SATELLITES AUDIO-VISUELS POUR SÉNÉGAL VS FRANCE...</span>
    </div>
  `;
  
  // 4. Transition SPA to Simulation page first so canvas gets a physical dimension in DOM
  navigateTo("simulation");

  // 5. Setup canvas after DOM transition - need to wait for the section to become active
  setTimeout(() => {
    const canvasEl = document.getElementById("match-canvas");
    if (canvasEl) {
      const observer = new ResizeObserver((entries) => {
        for (let entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            console.log("[triggerStartMatch] Canvas has valid dimensions:", { width, height });
            observer.disconnect();
            initCanvasVisualizer();
            // Trigger one draw immediately to show empty pitch
            if (canvas && ctx) {
              drawCanvasVisualizer();
            }
          }
        }
      });
      observer.observe(canvasEl);
      
      // Fallback: if after 2 seconds still no dimensions, force init
      setTimeout(() => {
        observer.disconnect();
        const rect = canvasEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          initCanvasVisualizer();
          if (canvas && ctx) {
            drawCanvasVisualizer();
          }
        } else {
          console.error("[triggerStartMatch] Canvas still has no dimensions after 2s");
        }
      }, 2000);
    } else {
      console.error("[triggerStartMatch] Canvas element not found");
    }
  }, 300);
  
  // 5. Start ticking the loop
  setTimeout(() => {
    startSimulation(
      onEngineTick,
      onEnginePeriodCompleted,
      onEngineMatchCompleted
    );
    
    // Toggle buttons display
    document.getElementById("sim-btn-play").classList.remove("active");
    document.getElementById("sim-btn-pause").classList.add("active");
    showToast("Le coup d'envoi a été donné !");
  }, 1000);
}

// ==========================================================
   // 5. LIVE SIMULATION INTERACTION
   // ==========================================================
function initializeSimulationControls() {
  const btnPlay = document.getElementById("sim-btn-play");
  const btnPause = document.getElementById("sim-btn-pause");
  const btnSkip = document.getElementById("sim-btn-skip");
  
  btnPlay.addEventListener("click", () => {
    if (!state.match.isPlaying) {
      audio.playClick();
      btnPlay.classList.add("active");
      btnPause.classList.remove("active");
      
      startSimulation(onEngineTick, onEnginePeriodCompleted, onEngineMatchCompleted);
      document.getElementById("sim-status-text").textContent = "SIMULATION ACTIVE";
      showToast("Match repris.");
    }
  });
  
  btnPause.addEventListener("click", () => {
    if (state.match.isPlaying) {
      audio.playClick();
      btnPause.classList.add("active");
      btnPlay.classList.remove("active");
      
      pauseSimulation();
      document.getElementById("sim-status-text").textContent = "SIMULATION EN PAUSE";
      showToast("Match mis en pause.");
    }
  });
  
  btnSkip.addEventListener("click", () => {
    audio.playClick();
    showToast("Accélération chronométrique activée...");
    
    // Fast-forward period ticker by increasing clock speed temporarily
    const previousSpeed = state.config.speedFactor;
    state.config.speedFactor = 5.0; // Max acceleration
    
    // Restart ticker loop with the new speed
    pauseSimulation();
    startSimulation(onEngineTick, onEnginePeriodCompleted, onEngineMatchCompleted);
    
    setTimeout(() => {
      state.config.speedFactor = previousSpeed;
      pauseSimulation();
      startSimulation(onEngineTick, onEnginePeriodCompleted, onEngineMatchCompleted);
    }, 2500);
  });
}

function onEngineTick() {
  // Sync scoreboard digits
  const scoreHomeEl = document.getElementById("sim-score-home");
  const scoreAwayEl = document.getElementById("sim-score-away");
  const chronoEl = document.getElementById("sim-chrono-display");
  const periodEl = document.getElementById("sim-period-display");
  
  const currentHomeScore = parseInt(scoreHomeEl.textContent);
  const currentAwayScore = parseInt(scoreAwayEl.textContent);
  
  // Score explosions alerts on goals
  if (state.match.score.home > currentHomeScore) {
    scoreHomeEl.textContent = state.match.score.home;
    celebrateGoal("home");
  }
  if (state.match.score.away > currentAwayScore) {
    scoreAwayEl.textContent = state.match.score.away;
    celebrateGoal("away");
  }
  
  chronoEl.textContent = formatChrono(state.match.timer);
  
  const periodNames = {
    1: "1ÈRE MI-TEMPS",
    2: "2ÈME MI-TEMPS",
    3: "PROLONGATIONS (MT 1)",
    4: "PROLONGATIONS (MT 2)",
    5: "TIRS AU BUT"
  };
  periodEl.textContent = periodNames[state.match.period] || "DIRECT MATCH";

  // Sync mini-stats widget
  syncMiniStatsPanel();
  
  // Sync Commentary logs terminal
  syncCommentaryTerminal();

  // Sync retractable metrology drawer meters
  syncDrawerMeters();
  
  // Replay Trigger detection
  const history = state.match.matchHistory;
  if (history.length > 0) {
    const lastAction = history[history.length - 1];
    // Check if this action matches the current game clock and hasn't been replayed yet
    if (lastAction.time === state.match.timer && !isReplayPromptActive && !state.match.isReplaying) {
      showReplayPrompt(lastAction);
    }
  }
}

function syncMiniStatsPanel() {
  // Possession
  document.getElementById("mini-poss-home").textContent = `${state.match.stats.possession.home}%`;
  document.getElementById("mini-poss-away").textContent = `${state.match.stats.possession.away}%`;
  document.getElementById("mini-poss-bar-home").style.width = `${state.match.stats.possession.home}%`;
  document.getElementById("mini-poss-bar-away").style.width = `${state.match.stats.possession.away}%`;
  
  // Shots on target (max scale is 12 shots)
  const maxShots = 12;
  const homeShotsPercent = Math.min(100, (state.match.stats.shotsOnTarget.home / maxShots) * 100);
  const awayShotsPercent = Math.min(100, (state.match.stats.shotsOnTarget.away / maxShots) * 100);
  
  document.getElementById("mini-shots-home").textContent = state.match.stats.shotsOnTarget.home;
  document.getElementById("mini-shots-away").textContent = state.match.stats.shotsOnTarget.away;
  document.getElementById("mini-shots-bar-home").style.width = `${homeShotsPercent}%`;
  document.getElementById("mini-shots-bar-away").style.width = `${awayShotsPercent}%`;
  
  // Text boxes
  document.getElementById("mini-corners-home").textContent = state.match.stats.corners.home;
  document.getElementById("mini-corners-away").textContent = state.match.stats.corners.away;
  
  document.getElementById("mini-fouls-home").textContent = state.match.stats.fouls.home;
  document.getElementById("mini-fouls-away").textContent = state.match.stats.fouls.away;
  
  document.getElementById("mini-cards-home").textContent = `${state.match.stats.yellowCards.home}/${state.match.stats.redCards.home}`;
  document.getElementById("mini-cards-away").textContent = `${state.match.stats.yellowCards.away}/${state.match.stats.redCards.away}`;
}

function syncCommentaryTerminal() {
  const container = document.getElementById("terminal-feed-container");
  
  // Check if we need to render new logs
  const renderedCount = container.children.length;
  const totalCount = state.match.feed.length;
  
  if (totalCount > renderedCount) {
    // Append the newly created feed items
    const diff = totalCount - renderedCount;
    for (let i = diff - 1; i >= 0; i--) {
      const item = state.match.feed[i];
      const row = document.createElement("div");
      
      let rowColorClass = "";
      if (item.teamId === "home") rowColorClass = "row-green";
      else if (item.teamId === "away") rowColorClass = "row-blue";
      else if (item.type === "periodStart" || item.type === "periodEnd" || item.type === "goal") rowColorClass = "row-gold";
      
      row.className = `terminal-row ${rowColorClass} ${item.type === 'goal' ? 'line-glow' : ''}`;
      row.innerHTML = `
        <span class="terminal-time">[${item.time}]</span>
        <span class="terminal-msg" id="msg-t-${renderedCount + i}"></span>
      `;
      
      container.prepend(row);
      
      // Geist Mono letter-by-letter typing animation for high-end cinematic feel!
      typeWriter(row.querySelector(".terminal-msg"), item.text, 0, 15);
    }
  }
}

function typeWriter(element, text, index, speed) {
  if (!element) return;
  if (index < text.length) {
    element.innerHTML += text.charAt(index);
    setTimeout(() => {
      typeWriter(element, text, index + 1, speed);
    }, speed);
  }
}

function celebrateGoal(teamId) {
  // Screen shake and color flash on goal explosions!
  const container = document.getElementById("sec-simulation");
  const color = teamId === "home" ? "rgba(0, 200, 83, 0.4)" : "rgba(41, 98, 255, 0.4)";
  
  gsap.fromTo(container, 
    { filter: `drop-shadow(0 0 40px ${color})`, x: -10 },
    { x: 0, filter: "none", duration: 0.1, repeat: 5, yoyo: true }
  );
  
  const scoreBox = document.getElementById(`sim-score-${teamId}`);
  gsap.fromTo(scoreBox, 
    { scale: 1.5, color: "#ffffff" },
    { scale: 1, color: "var(--color-gold)", duration: 0.6, ease: "bounce.out" }
  );
  
  showToast(`GOOOAL POUR LE ${teamId === 'home' ? 'SÉNÉGAL' : 'FRANCE'} !`);
}

function onEnginePeriodCompleted(periodNum) {
  document.getElementById("sim-status-text").textContent = `MI-TEMPS ${periodNum}`;
  document.getElementById("sim-btn-play").classList.remove("active");
  document.getElementById("sim-btn-pause").classList.add("active");
  
  showToast("Fin de la période. Analyse de vestiaire requise.");
}

function onEngineMatchCompleted() {
  audio.stopStadiumAmbient();
  document.getElementById("sim-status-text").textContent = "SIMULATION TERMINÉE";
  document.getElementById("nav-btn-results").style.display = "block"; // Unlock results nav btn
  
  // Check scenario challenges objectives at full time!
  if (state.match.activeScenario) {
    if (state.match.scenarioSuccess) {
      showScenarioVictoryOverlay();
      return; // Don't transition automatically, let user close victory overlay
    }
  }
  
  // Transition to results screen automatically after 2.5 seconds
  setTimeout(() => {
    navigateTo("results");
    showToast("Rapport tactique final généré.");
  }, 2500);
}

// ==========================================================
   // 6. HIGH-PERFORMANCE CANVAS MATCH VISUALIZER
   // ==========================================================
let canvas = null;
let ctx = null;
let canvasAnimId = null;

function initCanvasVisualizer() {
  canvas = document.getElementById("match-canvas");
  if (!canvas) {
    console.error("[initCanvasVisualizer] Canvas element not found!");
    return;
  }
  
  ctx = canvas.getContext("2d");
  if (!ctx) {
    console.error("[initCanvasVisualizer] Could not get 2d context!");
    return;
  }
  
  // Handle high-dpi monitors for super sharp glowing line renders
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  // Check if canvas has valid dimensions
  if (!rect.width || !rect.height) {
    console.error("[initCanvasVisualizer] Canvas has invalid dimensions:", rect);
    return;
  }
  
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  
  console.log("[initCanvasVisualizer] Canvas initialized:", { width: canvas.width, height: canvas.height, dpr });
  
  // Start the animation loop only after canvas is properly initialized
  if (!canvasAnimId) {
    drawCanvasVisualizer();
  }
}

// Global visual elements positions
let orbitX = 0;
let timeIndex = 0;

function drawCanvasVisualizer() {
  try {
  // Early check: if no canvas, just continue animation loop
  if (!canvas) {
    console.log("[drawCanvasVisualizer] No canvas, waiting...");
    canvasAnimId = requestAnimationFrame(drawCanvasVisualizer);
    return;
  }

  // Canvas needs to be initialized - try again if not ready
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) {
    console.log("[drawCanvasVisualizer] Canvas has no dimensions:", rect);
    canvasAnimId = requestAnimationFrame(drawCanvasVisualizer);
    return;
  }
  
  // Helper to draw the ball (neon sphere)
  function drawBall() {
    const ballPos = state.match.ball;
    const bx = ballPos.x * w;
    const by = ballPos.y * h;
    const radius = 6;
    const grad = ctx.createRadialGradient(bx, by, 2, bx, by, radius);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.6, "rgba(255,255,255,0.7)");
    grad.addColorStop(1, "rgba(255,255,255,0.0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(bx, by, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helper to draw goal cages (simple glowing rectangles)
  function drawGoalCages() {
    // Home goal on the left side
    const goalWidth = 20;
    const goalHeight = 140;
    const padding = 20; // distance from canvas border
    const homeX = padding;
    const homeY = (h - goalHeight) / 2;
    const awayX = w - padding - goalWidth;
    const awayY = homeY;

    // Gradient for glow effect
    const homeGrad = ctx.createLinearGradient(homeX, homeY, homeX + goalWidth, homeY + goalHeight);
    homeGrad.addColorStop(0, "rgba(0, 200, 83, 0.2)");
    homeGrad.addColorStop(1, "rgba(0, 200, 83, 0.05)");
    const awayGrad = ctx.createLinearGradient(awayX, awayY, awayX + goalWidth, awayY + goalHeight);
    awayGrad.addColorStop(0, "rgba(41, 98, 255, 0.2)");
    awayGrad.addColorStop(1, "rgba(41, 98, 255, 0.05)");

    // Draw home goal
    ctx.fillStyle = homeGrad;
    ctx.fillRect(homeX, homeY, goalWidth, goalHeight);
    // Draw away goal
    ctx.fillStyle = awayGrad;
    ctx.fillRect(awayX, awayY, goalWidth, goalHeight);
  }
  
  const w = canvas.width / (window.devicePixelRatio || 1);
  const h = canvas.height / (window.devicePixelRatio || 1);

    
  // Freeze and delegate to Replay playback visualizer if active
  if (state.match.isReplaying && activeReplayAction) {
    drawReplaySequence(w, h);
    canvasAnimId = requestAnimationFrame(drawCanvasVisualizer);
    return;
  }
  
  // Clear and set deep glass translucent dark background
  ctx.fillStyle = "rgba(4, 6, 17, 0.4)";
  ctx.fillRect(0, 0, w, h);

  // Increment tickers
  timeIndex += 0.03;
  
  // 1. Draw glowing tactical grid
  ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
  ctx.lineWidth = 1;
  const gridSize = 25;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  
  // 2. Draw Pitch boundaries outlines
      // Draw goal cages first
      drawGoalCages();
      // Draw the ball at its current position
      drawBall();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  
  // Center line
  ctx.beginPath();
  ctx.moveTo(w / 2, 20);
  ctx.lineTo(w / 2, h - 20);
  ctx.stroke();
  
  // Center circle
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 55, 0, Math.PI * 2);
  ctx.stroke();
  
  // Penalty Areas
  ctx.strokeRect(20, h/2 - 70, 70, 140); // Home goal area
  ctx.strokeRect(w - 90, h/2 - 70, 70, 140); // Away goal area
  
  // 3. Draw Dynamic Momentum Sinus waves in the background
  // Home waves (Green) vs Away waves (Blue)
  const momentum = state.match.momentum; // -100 to +100
  const waveAmplitude = 10 + Math.abs(momentum) * 0.35;
  const waveFreq = 0.01 + Math.abs(momentum) * 0.0001;
  const waveSpeed = 0.05 + Math.abs(momentum) * 0.001;

  // Home wave (Green) - stronger when momentum positive
  ctx.beginPath();
  ctx.strokeStyle = momentum >= 0 ? "rgba(0, 200, 83, 0.25)" : "rgba(0, 200, 83, 0.08)";
  ctx.lineWidth = momentum >= 0 ? 4 : 2;
  for (let sx = 20; sx < w - 20; sx++) {
    const sy = h / 2 + Math.sin(sx * waveFreq + timeIndex * waveSpeed) * waveAmplitude;
    if (sx === 20) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Away wave (Blue) - stronger when momentum negative
  ctx.beginPath();
  ctx.strokeStyle = momentum < 0 ? "rgba(41, 98, 255, 0.25)" : "rgba(41, 98, 255, 0.08)";
  ctx.lineWidth = momentum < 0 ? 4 : 2;
  for (let sx = 20; sx < w - 20; sx++) {
    const sy = h / 2 + Math.sin(sx * waveFreq + timeIndex * waveSpeed + Math.PI) * waveAmplitude * 0.7;
    if (sx === 20) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.stroke();
  
  // 4. Draw pressure heatzones (red pulsing zones on goals)
  if (Math.abs(momentum) > 30) {
    const isHomeAttacking = momentum > 0;
    const pulseRad = 40 + Math.sin(timeIndex * 3) * 20;
    
    const grad = ctx.createRadialGradient(
      isHomeAttacking ? w - 40 : 40, h / 2, 5,
      isHomeAttacking ? w - 40 : 40, h / 2, pulseRad
    );
    
    const color = isHomeAttacking ? "rgba(0, 200, 83," : "rgba(41, 98, 255,";
    grad.addColorStop(0, `${color} 0.3)`);
    grad.addColorStop(1, `${color} 0.0)`);
    
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(isHomeAttacking ? w - 40 : 40, h / 2, pulseRad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Draw Active Attack waves pulses
  if (state.match.activeVisualTrigger === "goal" || state.match.activeVisualTrigger === "shot") {
    const side = state.match.triggerSide;
    const centerAttX = side === "home" ? w - 70 : 70;
    const pulseRadius = (timeIndex * 150) % 180;
    
    ctx.strokeStyle = side === "home" ? `rgba(0, 200, 83, ${1 - pulseRadius/180})` : `rgba(41, 98, 255, ${1 - pulseRadius/180})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(centerAttX, h/2, pulseRadius, 0, Math.PI * 2);
    ctx.stroke();
  }
  
  // Render starting active team players dots
  drawTacticalStarters(w, h);
  
  // 6. Draw central orbital possession particle
  // Moves horizontally from left to right based on momentum (-100 to +100)
  const targetOrbitX = w / 2 + state.match.momentum * (w / 300); // momentum scales from -100 to +100
  orbitX += (targetOrbitX - orbitX) * 0.08; // smooth horizontal spring interpolation
  const orbitY = h / 2 + Math.sin(timeIndex * 1.5) * 25; // slowly floats vertically
  
  // Draw core central neon sphere
  const sphereGrad = ctx.createRadialGradient(orbitX, orbitY, 2, orbitX, orbitY, 20);
  const colorSphere = state.match.momentum >= 0 ? "rgba(0, 200, 83," : "rgba(41, 98, 255,";
  sphereGrad.addColorStop(0, "#ffffff");
  sphereGrad.addColorStop(0.3, `${colorSphere} 0.9)`);
  sphereGrad.addColorStop(1, `${colorSphere} 0.0)`);
  
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(orbitX, orbitY, 20, 0, Math.PI * 2);
  ctx.fill();
  
  // Specular ring surrounding the sphere
  ctx.strokeStyle = "rgba(255,255,255,0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(orbitX, orbitY, 8 + Math.cos(timeIndex * 2) * 3, 0, Math.PI * 2);
  ctx.stroke();

  // Floating tactical text indicator in canvas
  if (state.match.activeVisualTrigger) {
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 12px 'Outfit'";
    ctx.textAlign = "center";
    ctx.shadowBlur = 10;
    ctx.shadowColor = state.match.triggerSide === "home" ? varColorToHex("senegal") : varColorToHex("france");
    
    const alertLabel = {
      goal: "⚽ ACTION CONCLUE : GOOOAL !!!",
      save: "🧤 PARADE DU GARDIEN CONCORDÉE !",
      "shot-missed": "⚡ FRARE ENROULÉE NON CADRÉE",
      foul: "⚠️ INFRACTION DÉTECTÉE - COUP FRANC",
      "yellow-card": "🟨 SANCTION ADMINISTRATIVE : JAUNE",
      "red-card": "🟥 INCIDENT MAJEUR : EXCLUSION DIRECTE",
      corner: "🚩 CORNER DÉCIDÉ"
    };
    
    ctx.fillText(alertLabel[state.match.activeVisualTrigger] || "TACTIQUE MODIFIÉE", orbitX, orbitY - 32);
    ctx.shadowBlur = 0; // reset shadows
  }
  
  canvasAnimId = requestAnimationFrame(drawCanvasVisualizer);
  } catch (e) {
    console.error("[drawCanvasVisualizer] error:", e);
  }
}

function varColorToHex(varName) {
  return varName === "senegal" ? "#00c853" : "#2962ff";
}

// ==========================================================
   // 7. RESULTS PAGE & NEON CHART INTERACTION
   // ==========================================================
function initializeResultsScreen() {
  document.getElementById("btn-re-simulate").addEventListener("click", () => {
    // Reset match completely
    resetMatchState();
    
    // Navigate back to setup
    navigateTo("setup");
    
    // Hide results nav btn
    document.getElementById("nav-btn-results").style.display = "none";
    showToast("Prêt pour une nouvelle configuration.");
  });
  
  document.getElementById("btn-share-results").addEventListener("click", () => {
    audio.playClick();
    
    // Synthesize clipboard copy
    const textToCopy = `Choc des Titans Sénégal vs France : ${state.match.score.home} - ${state.match.score.away} ! MVP : ${state.match.mvp.name} (${state.match.mvp.rating})`;
    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        showToast("✓ Copié dans le presse-papiers ! Partagez vos statistiques.");
      })
      .catch(() => {
        showToast("Échec de la copie.");
      });
  });
}

function renderResultsData() {
  // Sync score tags
  document.getElementById("final-score-home-digits").textContent = state.match.score.home;
  document.getElementById("final-score-away-digits").textContent = state.match.score.away;
  
  // Sync details table
  document.getElementById("stat-pos-home").textContent = `${state.match.stats.possession.home}%`;
  document.getElementById("stat-pos-away").textContent = `${state.match.stats.possession.away}%`;
  
  document.getElementById("stat-shots-home").textContent = `${state.match.stats.shots.home} (${state.match.stats.shotsOnTarget.home})`;
  document.getElementById("stat-shots-away").textContent = `${state.match.stats.shots.away} (${state.match.stats.shotsOnTarget.away})`;
  
  document.getElementById("stat-saves-home").textContent = state.match.stats.saves.home;
  document.getElementById("stat-saves-away").textContent = state.match.stats.saves.away;
  
  document.getElementById("stat-corners-home").textContent = state.match.stats.corners.home;
  document.getElementById("stat-corners-away").textContent = state.match.stats.corners.away;
  
  document.getElementById("stat-fouls-home").textContent = state.match.stats.fouls.home;
  document.getElementById("stat-fouls-away").textContent = state.match.stats.fouls.away;
  
  document.getElementById("stat-cards-home").textContent = `${state.match.stats.yellowCards.home} / ${state.match.stats.redCards.home}`;
  document.getElementById("stat-cards-away").textContent = `${state.match.stats.yellowCards.away} / ${state.match.stats.redCards.away}`;
  
  // Render MVP Profile
  renderMVPProfile();
  
  // Initialize Chart.js Neon Radar Chart
  renderChartJSRadar();
}

function renderMVPProfile() {
  const mvp = state.match.mvp;
  const avatarEl = document.getElementById("mvp-avatar");
  const nameEl = document.getElementById("mvp-name-val");
  const subEl = document.getElementById("mvp-sub-val");
  const statsDeck = document.getElementById("mvp-stats-deck");
  
  nameEl.textContent = mvp.name;
  subEl.textContent = `${mvp.teamId === 'home' ? 'Sénégal' : 'France'} • RATING ${mvp.rating}`;
  
  // Search detailed player avatar in teams info
  const player = teams[mvp.teamId].players.find(p => p.number === mvp.number);
  avatarEl.src = player ? player.avatar : "https://flagcdn.com/w160/sn.png";
  
  // Draw detailed stats tags
  const record = state.match.playerPerformance[mvp.teamId][mvp.number] || { goals: 0, assists: 0, shots: 0, saves: 0, tackles: 0 };
  
  statsDeck.innerHTML = `
    <div class="mvp-stat-badge">
      <span class="mvp-stat-num">${record.goals || 0}</span>
      <span class="mvp-stat-name">Buts</span>
    </div>
    <div class="mvp-stat-badge">
      <span class="mvp-stat-num">${record.assists || 0}</span>
      <span class="mvp-stat-name">Passes D.</span>
    </div>
    <div class="mvp-stat-badge">
      <span class="mvp-stat-num">${record.shots || 0}</span>
      <span class="mvp-stat-name">Tirs</span>
    </div>
    <div class="mvp-stat-badge">
      <span class="mvp-stat-num">${mvp.teamId === 'home' ? (record.tackles || 2) : (record.tackles || 1)}</span>
      <span class="mvp-stat-name">${player.position === 'Gardien' ? 'Arrêts' : 'Interceptions'}</span>
    </div>
  `;
}

function renderChartJSRadar() {
  const ctx = document.getElementById("results-radar-chart").getContext("2d");
  
  if (resultsChart) {
    resultsChart.destroy();
  }
  
  // Extrapolate statistical nodes
  const s = state.match.stats;
  
  const homeData = [
    s.possession.home,
    Math.min(100, (s.shots.home / 15) * 100),
    Math.min(100, (s.shotsOnTarget.home / 10) * 100),
    Math.min(100, (s.saves.home / 8) * 100),
    Math.min(100, (s.passesCompleted.home / 200) * 100),
    Math.min(100, (s.tacklesWon.home / 15) * 100),
    Math.max(10, 100 - (s.fouls.home * 8))
  ];
  
  const awayData = [
    s.possession.away,
    Math.min(100, (s.shots.away / 15) * 100),
    Math.min(100, (s.shotsOnTarget.away / 10) * 100),
    Math.min(100, (s.saves.away / 8) * 100),
    Math.min(100, (s.passesCompleted.away / 200) * 100),
    Math.min(100, (s.tacklesWon.away / 15) * 100),
    Math.max(10, 100 - (s.fouls.away * 8))
  ];
  
  Chart.defaults.color = "rgba(255, 255, 255, 0.6)";
  Chart.defaults.font.family = "'Outfit', sans-serif";
  Chart.defaults.font.size = 10;
  
  resultsChart = new Chart(ctx, {
    type: "radar",
    data: {
      labels: ["POSSESSION", "TIRS", "TIRS CADRÉS", "ARRÊTS", "PASSES", "INTERCEPTIONS", "DISCIPLINE"],
      datasets: [
        {
          label: "SÉNÉGAL",
          data: homeData,
          backgroundColor: "rgba(0, 200, 83, 0.18)",
          borderColor: "#00c853",
          borderWidth: 2,
          pointBackgroundColor: "#00c853",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "#00c853"
        },
        {
          label: "FRANCE",
          data: awayData,
          backgroundColor: "rgba(41, 98, 255, 0.18)",
          borderColor: "#2962ff",
          borderWidth: 2,
          pointBackgroundColor: "#2962ff",
          pointBorderColor: "#fff",
          pointHoverBackgroundColor: "#fff",
          pointHoverBorderColor: "#2962ff"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          grid: {
            color: "rgba(255, 255, 255, 0.05)"
          },
          angleLines: {
            color: "rgba(255, 255, 255, 0.05)"
          },
          suggestedMin: 10,
          suggestedMax: 100,
          ticks: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: true,
          position: "top",
          labels: {
            font: {
              weight: "bold"
            }
          }
        }
      }
    }
  });
}

// Hook results rendering to page navigator updates
window.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-target]");
  if (navBtn) {
    const id = navBtn.getAttribute("data-target");
    if (id === "results" && state.match.mvp) {
      renderResultsData();
    }
  }
});

// ==========================================================
   // 8. TOASTER NOTIFICATION SYSTEM
   // ==========================================================
export function showToast(message) {
  const toaster = document.getElementById("toaster");
  const msgEl = document.getElementById("toaster-msg");
  
  if (!toaster || !msgEl) return;
  
  msgEl.textContent = message;
  toaster.classList.add("active");
  
  // Automatic fadeout after 3.5 seconds
  setTimeout(() => {
    toaster.classList.remove("active");
  }, 3500);
}

// ==========================================================
// 9. METROLOGY DRAWER INTEGRATION
// ==========================================================
function initializeMetrologyDrawer() {
  const btnToggleDrawer = document.getElementById("btn-toggle-drawer");
  const metrologyDrawer = document.getElementById("metrology-drawer");
  
  if (btnToggleDrawer && metrologyDrawer) {
    btnToggleDrawer.addEventListener("click", () => {
      metrologyDrawer.classList.toggle("open");
      audio.playClick();
    });
  }
}

function renderDrawerStaminaList() {
  const drawerContent = document.querySelector("#metrology-drawer .drawer-content");
  if (!drawerContent) return;
  
  let staminaSection = document.getElementById("drawer-stamina-section");
  if (!staminaSection) {
    staminaSection = document.createElement("div");
    staminaSection.id = "drawer-stamina-section";
    staminaSection.className = "drawer-metric-section";
    drawerContent.appendChild(staminaSection);
  }
  
  // Store active team for substitutions
  if (!window.staminaActiveTeam) {
    window.staminaActiveTeam = "home";
  }
  
  const teamId = window.staminaActiveTeam;
  const starters = teams[teamId].players.filter(p => p.starting && !(state.match.playerPerformance[teamId]?.[p.number]?.redCards > 0));
  
  staminaSection.innerHTML = `
    <span class="metric-section-title">ENDURANCE ET CHANGEMENTS</span>
    
    <!-- Team Tabs -->
    <div style="display: flex; gap: 8px; margin-top: 10px;">
      <button class="stamina-tab-btn ${teamId === 'home' ? 'active' : ''}" data-team="home" style="flex: 1; padding: 8px; border-radius: 6px; border: 1px solid ${teamId === 'home' ? 'rgba(0, 200, 83, 0.4)' : 'rgba(255,255,255,0.1)'}; background: ${teamId === 'home' ? 'rgba(0, 200, 83, 0.15)' : 'rgba(255,255,255,0.02)'}; color: ${teamId === 'home' ? '#00c853' : 'rgba(255,255,255,0.6)'}; font-size: 11px; font-weight: 600; cursor: pointer; transition: 0.2s;">
        SÉNÉGAL
      </button>
      <button class="stamina-tab-btn ${teamId === 'away' ? 'active' : ''}" data-team="away" style="flex: 1; padding: 8px; border-radius: 6px; border: 1px solid ${teamId === 'away' ? 'rgba(41, 98, 255, 0.4)' : 'rgba(255,255,255,0.1)'}; background: ${teamId === 'away' ? 'rgba(41, 98, 255, 0.15)' : 'rgba(255,255,255,0.02)'}; color: ${teamId === 'away' ? '#2962ff' : 'rgba(255,255,255,0.6)'}; font-size: 11px; font-weight: 600; cursor: pointer; transition: 0.2s;">
        FRANCE
      </button>
    </div>
    
    <div style="display: flex; flex-direction: column; gap: 8px; margin-top: 10px;">
      ${starters.map(p => {
        const stamina = state.match.playerStamina[teamId]?.[p.number] ?? 100;
        const colorClass = stamina < 40 ? "text-orange-color font-bold animate-pulse" : "text-green-color";
        const fillClass = stamina < 40 ? "fill-orange" : "fill-green";
        return `
          <div class="stamina-row-btn" style="cursor: pointer; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); padding: 6px 10px; border-radius: 6px; display: flex; align-items: center; justify-content: space-between; transition: 0.2s;" data-number="${p.number}">
            <div style="display: flex; align-items: center; gap: 6px;">
              <span style="font-family: 'Geist Mono'; font-size: 11px; opacity: 0.6;">N°${p.number}</span>
              <span style="font-size: 12px; font-weight: 600;">${p.name}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 10px;">
              <span class="${colorClass}" style="font-size: 11px; font-family: 'Geist Mono';">${stamina}%</span>
              <div class="progress-track" style="width: 50px; height: 4px; background: rgba(255,255,255,0.1); border-radius: 2px;">
                <div class="progress-fill ${fillClass}" style="width: ${stamina}%; height: 100%; border-radius: 2px; transition: width 0.3s ease;"></div>
              </div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
  
  // Hook tab click listeners
  staminaSection.querySelectorAll(".stamina-tab-btn").forEach(tab => {
    tab.addEventListener("click", () => {
      window.staminaActiveTeam = tab.getAttribute("data-team");
      renderDrawerStaminaList();
    });
  });
  
  // Hook click listeners for substitution
  staminaSection.querySelectorAll(".stamina-row-btn").forEach(row => {
    row.addEventListener("click", () => {
      const number = parseInt(row.getAttribute("data-number"));
      const player = teams[teamId].players.find(p => p.number === number);
      if (player) {
        if (state.match.isPlaying) {
          showToast("Mettez la simulation en pause pour effectuer des changements.");
        } else {
          openSubstitutionsSystemModal(teamId, player);
        }
      }
    });
  });
}

function syncDrawerMeters() {
  const s = state.match.stats;
  
  const xgHomeVal = document.getElementById("drawer-xg-home-val");
  const xgHomeBar = document.getElementById("drawer-xg-home-bar");
  const xgAwayVal = document.getElementById("drawer-xg-away-val");
  const xgAwayBar = document.getElementById("drawer-xg-away-bar");
  
  if (xgHomeVal) xgHomeVal.textContent = s.xg.home.toFixed(2);
  if (xgHomeBar) xgHomeBar.style.width = `${Math.min(100, s.xg.home * 25)}%`;
  if (xgAwayVal) xgAwayVal.textContent = s.xg.away.toFixed(2);
  if (xgAwayBar) xgAwayBar.style.width = `${Math.min(100, s.xg.away * 25)}%`;
  
  const passesHome = document.getElementById("drawer-passes-home");
  const passesAway = document.getElementById("drawer-passes-away");
  if (passesHome) passesHome.textContent = s.passesCompleted.home;
  if (passesAway) passesAway.textContent = s.passesCompleted.away;
  
  const tacklesHome = document.getElementById("drawer-tackles-home");
  const tacklesAway = document.getElementById("drawer-tackles-away");
  if (tacklesHome) tacklesHome.textContent = s.tacklesWon.home;
  if (tacklesAway) tacklesAway.textContent = s.tacklesWon.away;
  
  // Also update stamina list in drawer
  renderDrawerStaminaList();
}

// ==========================================================
// 10. TACTICAL FORMATIONS MINI PITCH TOOLTIP
// ==========================================================
function initializeFormationsMiniPitch() {
  const selectFormation = document.getElementById("select-formation");
  if (selectFormation) {
    selectFormation.addEventListener("change", () => {
      // Update tactical scheme for active team in setup page
      teams[rosterActiveTeam].formation = selectFormation.value;
      renderMiniPitchSVG(selectFormation.value);
      audio.playClick();
    });
  }
  
  // Hover events on HELP icon / trigger
  const trigger = document.querySelector(".formation-hover-trigger");
  if (trigger) {
    trigger.addEventListener("mouseenter", () => {
      const activeFormation = teams[rosterActiveTeam].formation;
      renderMiniPitchSVG(activeFormation);
    });
  }
}

function renderMiniPitchSVG(formation) {
  const container = document.getElementById("mini-pitch-tactical-layout");
  if (!container) return;
  
  const teamColor = teams[rosterActiveTeam].primaryColor;
  
  // Get positions based on formation
  let playerCoords = [];
  const keeperCoord = { x: 50, y: 90 };
  
  if (formation === "4-3-3") {
    playerCoords = [
      keeperCoord,
      // Defenders (4)
      { x: 18, y: 72 }, { x: 38, y: 75 }, { x: 62, y: 75 }, { x: 82, y: 72 },
      // Midfielders (3)
      { x: 30, y: 50 }, { x: 50, y: 55 }, { x: 70, y: 50 },
      // Forwards (3)
      { x: 22, y: 24 }, { x: 50, y: 20 }, { x: 78, y: 24 }
    ];
  } else if (formation === "4-4-2") {
    playerCoords = [
      keeperCoord,
      // Defenders (4)
      { x: 18, y: 72 }, { x: 38, y: 75 }, { x: 62, y: 75 }, { x: 82, y: 72 },
      // Midfielders (4 - diamond)
      { x: 50, y: 64 }, { x: 28, y: 48 }, { x: 72, y: 48 }, { x: 50, y: 36 },
      // Forwards (2)
      { x: 35, y: 20 }, { x: 65, y: 20 }
    ];
  } else if (formation === "5-3-2") {
    playerCoords = [
      keeperCoord,
      // Defenders (5)
      { x: 14, y: 72 }, { x: 32, y: 75 }, { x: 50, y: 77 }, { x: 68, y: 75 }, { x: 86, y: 72 },
      // Midfielders (3)
      { x: 30, y: 50 }, { x: 50, y: 55 }, { x: 70, y: 50 },
      // Forwards (2)
      { x: 35, y: 20 }, { x: 65, y: 20 }
    ];
  } else if (formation === "3-4-3") {
    playerCoords = [
      keeperCoord,
      // Defenders (3)
      { x: 28, y: 75 }, { x: 50, y: 77 }, { x: 72, y: 75 },
      // Midfielders (4)
      { x: 16, y: 48 }, { x: 38, y: 50 }, { x: 62, y: 50 }, { x: 84, y: 48 },
      // Forwards (3)
      { x: 22, y: 24 }, { x: 50, y: 20 }, { x: 78, y: 24 }
    ];
  } else {
    playerCoords = [
      keeperCoord,
      { x: 18, y: 72 }, { x: 38, y: 75 }, { x: 62, y: 75 }, { x: 82, y: 72 },
      { x: 30, y: 50 }, { x: 50, y: 55 }, { x: 70, y: 50 },
      { x: 22, y: 24 }, { x: 50, y: 20 }, { x: 78, y: 24 }
    ];
  }
  
  // Set tooltip title
  const title = document.getElementById("tooltip-formation-title");
  if (title) title.textContent = `Tactique : ${formation}`;
  
  // Build SVG pitch and glowing player dots
  let svgContent = `
    <svg viewBox="0 0 100 100" style="width: 100%; height: 100%; background: rgba(0,0,0,0.25); border-radius: 8px;">
      <!-- Pitch Lines -->
      <rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>
      <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      <circle cx="50" cy="50" r="15" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      <rect x="25" y="2" width="50" height="15" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      <rect x="25" y="83" width="50" height="15" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="1"/>
      
      <!-- Definitions for glow effects -->
      <defs>
        <filter id="glow-dot" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      
      <!-- Player Dots -->
      ${playerCoords.map(c => `
        <circle cx="${c.x}" cy="${c.y}" r="3" fill="#ffffff" stroke="${teamColor}" stroke-width="1.5" filter="url(#glow-dot)"/>
      `).join('')}
    </svg>
  `;
  
  container.innerHTML = svgContent;
}

// ==========================================================
// 11. SUBSTITUTIONS TACTICAL DECK
// ==========================================================
function initializeSubstitutionsSystem() {
  const modal = document.getElementById("sub-modal-container");
  const closeBtn = document.getElementById("btn-close-sub-modal");
  
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.style.display = "none";
      audio.playClick();
    });
    
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.style.display = "none";
      }
    });
  }
}

function openSubstitutionsSystemModal(teamId, starterPlayer) {
  currentSwapTeamId = teamId;
  currentSwapStarter = starterPlayer;
  
  const modal = document.getElementById("sub-modal-container");
  const teamNameEl = document.getElementById("sub-modal-team-name");
  const targetPlayerEl = document.getElementById("sub-modal-target-player");
  const benchGrid = document.getElementById("sub-bench-players-grid");
  
  if (!modal || !benchGrid) return;
  
  // Set texts
  teamNameEl.textContent = teams[teamId].name.toUpperCase();
  targetPlayerEl.textContent = `${starterPlayer.name} (N°${starterPlayer.number})`;
  
  // Render bench players
  const benchPlayers = teams[teamId].players.filter(p => !p.starting);
  benchGrid.innerHTML = "";
  
  benchPlayers.forEach(p => {
    const card = document.createElement("button");
    card.className = "bench-player-card glass-card btn-magnetic";
    card.style.cssText = "display: flex; align-items: center; gap: 12px; padding: 10px; width: 100%; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02); text-align: left; cursor: pointer; border-radius: 8px; margin-bottom: 8px; transition: 0.2s;";
    
    card.innerHTML = `
      <img src="${p.avatar}" alt="${p.name}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid rgba(255,255,255,0.15);">
      <div style="flex-grow: 1;">
        <div style="font-weight: 600; font-size: 13px;">${p.name}</div>
        <div style="font-size: 11px; opacity: 0.6;">${p.position} • RATING ${p.rating}</div>
      </div>
      <div style="font-family: 'Geist Mono'; font-weight: bold; font-size: 12px; color: var(--color-gold);">N°${p.number}</div>
    `;
    
    card.addEventListener("click", () => {
      executeSubstitution(teamId, starterPlayer, p);
    });
    
    card.addEventListener("mouseover", () => audio.playHover());
    
    benchGrid.appendChild(card);
  });
  
  modal.style.display = "flex";
  audio.playClick();
}

function executeSubstitution(teamId, outPlayer, inPlayer) {
  if (state.match.subsMade[teamId] >= 3) {
    showToast("Limite réglementaire de 3 remplacements atteinte !");
    return;
  }
  
  outPlayer.starting = false;
  inPlayer.starting = true;
  
  state.match.playerStamina[teamId][inPlayer.number] = 100;
  delete state.match.playerStamina[teamId][outPlayer.number];
  
  state.match.subsMade[teamId]++;
  
  document.getElementById("sub-modal-container").style.display = "none";
  
  const timeFormatted = formatChrono(state.match.timer);
  state.match.feed.unshift({
    time: timeFormatted,
    type: "pass",
    teamId: teamId,
    text: `🔄 REMPLACEMENT (${teams[teamId].shortName}) : ↑ ${inPlayer.name} (N°${inPlayer.number}) remplace ↓ ${outPlayer.name} (N°${outPlayer.number})`
  });
  
  renderRosterList();
  renderDrawerStaminaList();
  syncCommentaryTerminal();
  
  showToast(`Remplacement : ${inPlayer.name} entre en jeu.`);
  audio.playClick();
}

// ==========================================================
// 12. SCENARIO CHALLENGES SYSTEM
// ==========================================================
function initializeScenariosSystem() {
  const modal = document.getElementById("scenarios-modal-container");
  const closeBtn = document.getElementById("btn-close-scenarios-modal");
  
  if (closeBtn && modal) {
    closeBtn.addEventListener("click", () => {
      modal.style.display = "none";
      audio.playClick();
    });
    
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        modal.style.display = "none";
      }
    });
  }
  
  const btnHomeScenarios = document.getElementById("btn-home-scenarios");
  if (btnHomeScenarios) {
    btnHomeScenarios.addEventListener("click", () => {
      openScenariosModal();
    });
  }
  
  const btnCloseVictory = document.getElementById("btn-close-victory-overlay");
  const victoryOverlay = document.getElementById("scenario-victory-overlay");
  if (btnCloseVictory && victoryOverlay) {
    btnCloseVictory.addEventListener("click", () => {
      victoryOverlay.style.display = "none";
      audio.playClick();
      navigateTo("results");
    });
  }
}

function openScenariosModal() {
  const modal = document.getElementById("scenarios-modal-container");
  const deck = document.getElementById("scenarios-cards-deck");
  if (!modal || !deck) return;
  
  deck.innerHTML = "";
  
  scenarios.forEach(sc => {
    const card = document.createElement("div");
    card.className = "scenario-glass-card anti-grav-float";
    card.style.cssText = "border: 1px solid rgba(255,255,255,0.08); background: rgba(10,15,30,0.65); backdrop-filter: blur(15px); padding: 20px; border-radius: 12px; display: flex; flex-direction: column; gap: 10px; cursor: pointer; transition: all 0.3s ease; box-shadow: 0 4px 30px rgba(0,0,0,0.4);";
    
    card.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <span style="font-family: 'Geist Mono'; font-size: 11px; color: var(--color-gold); font-weight: bold; text-transform: uppercase;">⚡ CLIMAT : ${sc.weather.toUpperCase()}</span>
        <span style="font-size: 11px; padding: 2px 8px; border-radius: 4px; background: rgba(255,202,40,0.15); color: var(--color-gold); font-weight: bold;">${sc.difficulty.toUpperCase()}</span>
      </div>
      <h3 style="font-family: 'Outfit'; font-weight: 800; font-size: 18px; margin: 0; color: #fff;">${sc.title}</h3>
      <p style="font-size: 12px; opacity: 0.7; line-height: 1.5; margin: 5px 0;">${sc.description}</p>
      <div style="margin-top: auto; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.05); font-family: 'Geist Mono'; font-size: 11px; display: flex; justify-content: space-between; align-items: center;">
        <span>SCORE INITIAL : <span style="font-weight: bold; color: var(--color-gold);">${sc.scoreHome} - ${sc.scoreAway}</span></span>
        <span>CHRONO : <span style="font-weight: bold; color: var(--color-gold);">${sc.minute}'</span></span>
      </div>
    `;
    
    card.addEventListener("click", () => {
      openScenarioBriefing(sc);
    });
    
    card.addEventListener("mouseover", () => audio.playHover());
    
    deck.appendChild(card);
  });
  
  modal.style.display = "flex";
  audio.playClick();
}

function openScenarioBriefing(sc) {
  const briefModal = document.getElementById("scenario-dialog-modal");
  const briefTitle = document.getElementById("brief-scenario-title");
  const briefDesc = document.getElementById("brief-scenario-desc");
  const briefChrono = document.getElementById("brief-scenario-chrono");
  const briefScore = document.getElementById("brief-scenario-score");
  const briefWeather = document.getElementById("brief-scenario-weather");
  const btnTakeCommands = document.getElementById("btn-close-brief-modal");
  
  if (!briefModal) return;
  
  briefTitle.textContent = sc.title.toUpperCase();
  briefDesc.textContent = sc.description;
  briefChrono.textContent = `${sc.minute}:00`;
  briefScore.textContent = `${sc.scoreHome} - ${sc.scoreAway}`;
  
  const weatherMap = {
    clear: "TEMPÉRÉ / SEC",
    rainy: "PLUIE DENSE (GLISSANT)",
    "neon-storm": "ORAGE CYBERNÉTIQUE (INTERFÉRENCE)",
    altitude: "ALTITUDE EXTRÊME (OXYGENE CRITIQUE)"
  };
  briefWeather.textContent = weatherMap[sc.weather] || "TEMPÉRÉ";
  
  btnTakeCommands.onclick = () => {
    briefModal.style.display = "none";
    document.getElementById("scenarios-modal-container").style.display = "none";
    
    import("./state.js").then(module => {
      module.loadScenario(sc.id);
      triggerStartMatch();
    });
  };
  
  briefModal.style.display = "flex";
  audio.playClick();
}

function showScenarioVictoryOverlay() {
  const overlay = document.getElementById("scenario-victory-overlay");
  const feedback = document.getElementById("victory-feedback-text");
  if (!overlay || !feedback) return;
  
  const sc = scenarios.find(s => s.id === state.match.activeScenario);
  const titleUpper = sc ? sc.title.toUpperCase() : "DÉFI COMPLÉTÉ";
  
  feedback.innerHTML = `
    Félicitations ! Défi <strong>${titleUpper}</strong> accompli avec succès.<br>
    Score final : ${state.match.score.home} - ${state.match.score.away} en difficulté ${state.config.difficulty.toUpperCase()}.<br>
    Vous avez repoussé les limites stratégiques et validé l'objectif de mission avec brio.
  `;
  
  audio.playGoal();
  overlay.style.display = "flex";
}

// ==========================================================
// 13. REPLAY CINEMATIC PLAYBACK LOOP
// ==========================================================
function initializeReplaySystem() {
  const btnTriggerReplay = document.getElementById("btn-trigger-replay");
  if (btnTriggerReplay) {
    btnTriggerReplay.addEventListener("click", () => {
      if (isReplayPromptActive && activeReplayAction) {
        hideReplayPrompt();
        startReplayPlayback(activeReplayAction);
      }
    });
  }
}

function showReplayPrompt(action) {
  const hud = document.getElementById("replay-hud-container");
  const bar = document.getElementById("replay-hud-countdown");
  if (!hud || !bar) return;
  
  clearTimeout(replayPromptTimeout);
  clearInterval(replayPromptInterval);
  
  activeReplayAction = action;
  isReplayPromptActive = true;
  hud.style.display = "flex";
  bar.style.width = "100%";
  
  audio.playHover();
  
  const start = Date.now();
  const limit = 5000;
  
  replayPromptInterval = setInterval(() => {
    const elapsed = Date.now() - start;
    const remain = Math.max(0, 100 - (elapsed / limit) * 100);
    bar.style.width = `${remain}%`;
    if (elapsed >= limit) {
      clearInterval(replayPromptInterval);
    }
  }, 30);
  
  replayPromptTimeout = setTimeout(() => {
    hideReplayPrompt();
  }, limit);
}

function hideReplayPrompt() {
  const hud = document.getElementById("replay-hud-container");
  if (hud) hud.style.display = "none";
  isReplayPromptActive = false;
  clearTimeout(replayPromptTimeout);
  clearInterval(replayPromptInterval);
}

function startReplayPlayback(action) {
  audio.adjustAmbientVolume(0.1);
  audio.playWhistle();
  
  state.match.isReplaying = true;
  replayStartTime = Date.now();
  
  const statusText = document.getElementById("sim-status-text");
  if (statusText) statusText.textContent = "RALENTI DIRECT (REPLAY)";
  
  showToast("⏵ REPRODUCTION D'ACTION HOLOGRAPHIQUE...");
  
  setTimeout(() => {
    endReplayPlayback();
  }, replayDuration);
}

function endReplayPlayback() {
  state.match.isReplaying = false;
  activeReplayAction = null;
  
  const statusText = document.getElementById("sim-status-text");
  if (statusText) statusText.textContent = "SIMULATION ACTIVE";
  
  audio.adjustAmbientVolume(Math.abs(state.match.momentum) / 100);
  showToast("Match repris en temps réel.");
}

function drawReplaySequence(w, h) {
  const action = activeReplayAction;
  const elapsed = Date.now() - replayStartTime;
  const progress = Math.min(1.0, elapsed / replayDuration);
  
  ctx.fillStyle = "rgba(4, 6, 17, 0.45)";
  ctx.fillRect(0, 0, w, h);
  
  ctx.strokeStyle = "rgba(0, 200, 83, 0.04)";
  ctx.lineWidth = 1;
  const gridS = 18;
  for (let x = 0; x < w; x += gridS) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += gridS) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }
  
  ctx.strokeStyle = "rgba(255, 202, 40, 0.15)";
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  
  ctx.beginPath();
  ctx.moveTo(w / 2, 20); ctx.lineTo(w / 2, h - 20);
  ctx.stroke();
  
  ctx.strokeRect(20, h/2 - 70, 70, 140);
  ctx.strokeRect(w - 90, h/2 - 70, 70, 140);
  
  const targetX = (action.x / 100) * w;
  const targetY = (action.y / 100) * h;
  
  const t = easeInOutCubic(progress);
  const bx = w/2 + (targetX - w/2) * t;
  const by = h/2 + (targetY - h/2) * t;
  
  const trailLength = 8;
  for (let i = 0; i < trailLength; i++) {
    const trailT = Math.max(0, t - (i * 0.04));
    const tx = w/2 + (targetX - w/2) * easeInOutCubic(trailT);
    const ty = h/2 + (targetY - h/2) * easeInOutCubic(trailT);
    const trailOpacity = (1 - (i / trailLength)) * 0.35;
    
    ctx.fillStyle = action.teamId === "home" ? `rgba(0, 200, 83, ${trailOpacity})` : `rgba(41, 98, 255, ${trailOpacity})`;
    ctx.beginPath();
    ctx.arc(tx, ty, 10 - i, 0, Math.PI * 2);
    ctx.fill();
  }
  
  const gradSphere = ctx.createRadialGradient(bx, by, 1, bx, by, 18);
  const coreColor = action.teamId === "home" ? "rgba(0, 200, 83," : "rgba(41, 98, 255,";
  gradSphere.addColorStop(0, "#ffffff");
  gradSphere.addColorStop(0.3, `${coreColor} 0.95)`);
  gradSphere.addColorStop(1, `${coreColor} 0.0)`);
  
  ctx.fillStyle = gradSphere;
  ctx.beginPath();
  ctx.arc(bx, by, 18, 0, Math.PI * 2);
  ctx.fill();
  
  if (t > 0.8) {
    const pulseT = (t - 0.8) * 5;
    const maxRadius = 120;
    const r = pulseT * maxRadius;
    
    ctx.strokeStyle = action.type === "goal" ? `rgba(255, 202, 40, ${1 - pulseT})` : `rgba(0, 229, 255, ${1 - pulseT})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(targetX, targetY, r, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(targetX, targetY, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.shadowBlur = 15;
  ctx.shadowColor = action.teamId === "home" ? "#00c853" : "#2962ff";
  
  if (progress > 0.35 && progress < 0.85) {
    ctx.font = "800 24px 'Outfit', sans-serif";
    ctx.fillText(`OCCASION FRANCHE DE N°${action.playerNumber} ${action.playerName.toUpperCase()}`, w / 2, h / 2 - 40);
    ctx.font = "bold 14px 'Geist Mono', monospace";
    ctx.fillStyle = "var(--color-gold)";
    ctx.fillText(`VALEUR xG DU TIR : ${action.xg.toFixed(2)}`, w / 2, h / 2 + 60);
  } else if (progress >= 0.85) {
    ctx.font = "900 64px 'Geist Mono', monospace";
    ctx.shadowBlur = 30;
    ctx.shadowColor = action.type === "goal" ? "#ffca28" : "#00c853";
    ctx.fillStyle = action.type === "goal" ? "var(--color-gold)" : "#ffffff";
    ctx.fillText(action.type === "goal" ? "BUT !!!" : "ARRET CAPTE !", w / 2, h / 2 + 10);
  }
  
  const scanY = (Date.now() % 2500 / 2500) * h;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(20, scanY);
  ctx.lineTo(w - 20, scanY);
  ctx.stroke();
  
  ctx.shadowBlur = 0;
}

// ==========================================================
// 14. TACTICAL STARTERS HUD DOTS VISUALIZER ON RADAR
// ==========================================================
function drawTacticalStarters(w, h) {
  const timeSec = timeIndex;
  const isBlinking = Math.floor(timeSec * 5) % 2 === 0;
  
  const homeForm = teams.home.formation;
  const homeColor = teams.home.primaryColor;
  let homePositions = getFormationPositions("home", homeForm, w, h);
  
  const awayForm = teams.away.formation;
  const awayColor = teams.away.primaryColor;
  let awayPositions = getFormationPositions("away", awayForm, w, h);
  
  drawTeamPositions("home", homePositions, homeColor, isBlinking);
  drawTeamPositions("away", awayPositions, awayColor, isBlinking);
}

function getFormationPositions(teamSide, formation, w, h) {
  const gkCoord = teamSide === "home" ? { x: 45, y: h / 2 } : { x: w - 45, y: h / 2 };
  let positions = [gkCoord];
  
  if (teamSide === "home") {
    if (formation === "4-3-3" || formation === "4-4-2") {
      positions.push({ x: 95, y: h/2 - 80 }, { x: 105, y: h/2 - 28 }, { x: 105, y: h/2 + 28 }, { x: 95, y: h/2 + 80 });
    } else if (formation === "3-4-3") {
      positions.push({ x: 105, y: h/2 - 60 }, { x: 95, y: h/2 }, { x: 105, y: h/2 + 60 });
    } else if (formation === "5-3-2") {
      positions.push({ x: 95, y: h/2 - 100 }, { x: 105, y: h/2 - 50 }, { x: 110, y: h/2 }, { x: 105, y: h/2 + 50 }, { x: 95, y: h/2 + 100 });
    }
    
    if (formation === "4-3-3" || formation === "5-3-2") {
      positions.push({ x: 175, y: h/2 - 60 }, { x: 185, y: h/2 }, { x: 175, y: h/2 + 60 });
    } else if (formation === "4-4-2") {
      positions.push({ x: 185, y: h/2 - 40 }, { x: 185, y: h/2 + 40 }, { x: 160, y: h/2 - 80 }, { x: 160, y: h/2 + 80 });
    } else if (formation === "3-4-3") {
      positions.push({ x: 165, y: h/2 - 90 }, { x: 185, y: h/2 - 30 }, { x: 185, y: h/2 + 30 }, { x: 165, y: h/2 + 90 });
    }
    
    if (formation === "4-3-3" || formation === "3-4-3") {
      positions.push({ x: w/2 - 65, y: h/2 - 70 }, { x: w/2 - 50, y: h/2 }, { x: w/2 - 65, y: h/2 + 70 });
    } else if (formation === "4-4-2" || formation === "5-3-2") {
      positions.push({ x: w/2 - 60, y: h/2 - 40 }, { x: w/2 - 60, y: h/2 + 40 });
    }
  } else {
    if (formation === "4-3-3" || formation === "4-4-2") {
      positions.push({ x: w - 95, y: h/2 - 80 }, { x: w - 105, y: h/2 - 28 }, { x: w - 105, y: h/2 + 28 }, { x: w - 95, y: h/2 + 80 });
    } else if (formation === "3-4-3") {
      positions.push({ x: w - 105, y: h/2 - 60 }, { x: w - 95, y: h/2 }, { x: w - 105, y: h/2 + 60 });
    } else if (formation === "5-3-2") {
      positions.push({ x: w - 95, y: h/2 - 100 }, { x: w - 105, y: h/2 - 50 }, { x: w - 110, y: h/2 }, { x: w - 105, y: h/2 + 50 }, { x: w - 95, y: h/2 + 100 });
    }
    
    if (formation === "4-3-3" || formation === "5-3-2") {
      positions.push({ x: w - 175, y: h/2 - 60 }, { x: w - 185, y: h/2 }, { x: w - 175, y: h/2 + 60 });
    } else if (formation === "4-4-2") {
      positions.push({ x: w - 185, y: h/2 - 40 }, { x: w - 185, y: h/2 + 40 }, { x: w - 160, y: h/2 - 80 }, { x: w - 160, y: h/2 + 80 });
    } else if (formation === "3-4-3") {
      positions.push({ x: w - 165, y: h/2 - 90 }, { x: w - 185, y: h/2 - 30 }, { x: w - 185, y: h/2 + 30 }, { x: w - 165, y: h/2 + 90 });
    }
    
    if (formation === "4-3-3" || formation === "3-4-3") {
      positions.push({ x: w/2 + 65, y: h/2 - 70 }, { x: w/2 + 50, y: h/2 }, { x: w/2 + 65, y: h/2 + 70 });
    } else if (formation === "4-4-2" || formation === "5-3-2") {
      positions.push({ x: w/2 + 60, y: h/2 - 40 }, { x: w/2 + 60, y: h/2 + 40 });
    }
  }
  
  return positions;
}

function drawTeamPositions(teamId, positions, baseColor, isBlinking) {
  const starters = teams[teamId].players.filter(p => p.starting && !(state.match.playerPerformance[teamId]?.[p.number]?.redCards > 0));
  
  positions.forEach((pos, index) => {
    const player = starters[index];
    if (!player) return;
    
    const stamina = state.match.playerStamina[teamId]?.[player.number] ?? 100;
    const isFatigued = stamina < 40;
    
    let drawColor = baseColor;
    if (isFatigued) {
      drawColor = isBlinking ? "#FF5722" : "rgba(255, 87, 34, 0.4)";
    }
    
    ctx.shadowBlur = isFatigued ? 10 : 0;
    ctx.shadowColor = drawColor;
    ctx.fillStyle = drawColor;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    
    ctx.strokeStyle = isFatigued ? drawColor : "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, 7, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.fillStyle = isFatigued ? drawColor : "rgba(255, 255, 255, 0.75)";
    ctx.font = "800 8px 'Geist Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(player.number, pos.x, pos.y - 10);
  });
}

// Map the modal opening function globally
window.openSubstitutionsSystemModal = openSubstitutionsSystemModal;

// ==========================================================
// 15. DYNAMIC EA SPORTS STYLE GOAL CELEBRATION OVERLAY SYSTEM
// ==========================================================
let currentGoalModal = null;
let currentGoalTimeout = null;

function initializeGoalModalStyles() {
  const style = document.createElement("style");
  style.innerHTML = `
    .goal-flash {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: #ffffff;
      z-index: 99999;
      opacity: 0.6;
      pointer-events: none;
    }
    .goal-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(4, 6, 17, 0.45);
      backdrop-filter: blur(6px);
      z-index: 9999;
    }
    .goal-modal-box {
      background: rgba(10, 15, 30, 0.82);
      backdrop-filter: blur(30px);
      border: 2px solid rgba(255, 255, 255, 0.1);
      padding: 35px 50px;
      border-radius: 16px;
      text-align: center;
      position: relative;
      box-shadow: 0 12px 40px 0 rgba(0, 0, 0, 0.6), 0 0 25px var(--glow-color);
      animation: modal-border-pulse 2s infinite alternate;
      max-width: 480px;
      width: 90%;
    }
    @keyframes modal-border-pulse {
      0% { border-color: rgba(255, 255, 255, 0.1); }
      100% { border-color: var(--glow-color); }
    }
    .goal-modal-title {
      font-family: 'Outfit', sans-serif;
      font-weight: 900;
      font-size: 38px;
      margin: 0;
      text-transform: uppercase;
      letter-spacing: 1px;
      text-shadow: 0 0 15px var(--glow-color);
    }
    .goal-modal-subtitle {
      font-family: 'Geist Mono', monospace;
      font-size: 18px;
      color: var(--color-gold);
      margin-top: 15px;
      margin-bottom: 0;
      letter-spacing: 0.5px;
    }
    .goal-modal-close {
      position: absolute;
      top: 12px;
      right: 12px;
      background: none;
      border: none;
      color: rgba(255, 255, 255, 0.5);
      cursor: pointer;
      font-size: 24px;
      transition: 0.2s;
      line-height: 1;
    }
    .goal-modal-close:hover {
      color: #ffffff;
    }
    .goal-particle {
      position: fixed;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      pointer-events: none;
      z-index: 10000;
    }
  `;
  document.head.appendChild(style);
}

function spawnGoalParticles(x, y, color) {
  for (let i = 0; i < 30; i++) {
    const particle = document.createElement("div");
    particle.className = "goal-particle";
    particle.style.background = color;
    particle.style.boxShadow = `0 0 10px ${color}`;
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    document.body.appendChild(particle);
    
    // Extrapolate explosive GSAP coordinate projections
    const angle = Math.random() * Math.PI * 2;
    const distance = 80 + Math.random() * 150;
    const destX = x + Math.cos(angle) * distance;
    const destY = y + Math.sin(angle) * distance;
    
    gsap.to(particle, {
      x: destX - x,
      y: destY - y,
      opacity: 0,
      scale: 0.2,
      duration: 1.2 + Math.random() * 0.8,
      ease: "power2.out",
      onComplete: () => {
        particle.remove();
      }
    });
  }
}

window.showGoalModal = function(team, scorerName, minute) {
  // Safe Queue closing: Dismiss old modal if another follows immediately
  if (currentGoalModal) {
    clearTimeout(currentGoalTimeout);
    currentGoalModal.remove();
    currentGoalModal = null;
  }
  
  // Play stadium synthesized chant voice doublets
  audio.playGoalChant();
  
  // Screen overlay full light flash
  const flash = document.createElement("div");
  flash.className = "goal-flash";
  document.body.appendChild(flash);
  gsap.to(flash, {
    opacity: 0,
    duration: 0.25,
    ease: "power2.out",
    onComplete: () => flash.remove()
  });
  
  const isHome = team === "home";
  const glowColor = isHome ? "#00c853" : "#2962ff";
  const teamName = isHome ? "SÉNÉGAL" : "FRANCE";
  
  const overlay = document.createElement("div");
  overlay.className = "goal-modal-overlay";
  
  const box = document.createElement("div");
  box.className = "goal-modal-box";
  box.style.setProperty("--glow-color", glowColor);
  
  box.innerHTML = `
    <button class="goal-modal-close" id="btn-close-goal-modal">&times;</button>
    <h2 class="goal-modal-title" style="color: ${glowColor};">BUT ${teamName} !</h2>
    <p class="goal-modal-subtitle">${scorerName} - ${minute}</p>
  `;
  
  overlay.appendChild(box);
  document.body.appendChild(overlay);
  currentGoalModal = overlay;
  
  // Entry explosive GSAP animation
  gsap.fromTo(box,
    { scale: 0 },
    { scale: 1, duration: 0.45, ease: "back.out(1.7)" }
  );
  
  // Spawn explosive particle sparks
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 2;
  spawnGoalParticles(centerX, centerY, glowColor);
  
  const closeBtn = box.querySelector("#btn-close-goal-modal");
  closeBtn.addEventListener("click", () => {
    closeGoalModal();
  });
  
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeGoalModal();
    }
  });
  
  // Auto close after 3 seconds
  currentGoalTimeout = setTimeout(() => {
    closeGoalModal();
  }, 3000);
  
  function closeGoalModal() {
    clearTimeout(currentGoalTimeout);
    gsap.to(box, {
      scale: 0.5,
      opacity: 0,
      duration: 0.3,
      ease: "power2.in",
      onComplete: () => {
        overlay.remove();
        if (currentGoalModal === overlay) {
          currentGoalModal = null;
        }
      }
    });
  }
};
