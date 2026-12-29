/**
 * Main entry point and game loop for Granary Inclinometer.
 */
(function () {
  const G = window.Granary;
  const cfg = G.CONFIG;
  const state = G.GAME_STATE;

  let canvas, ctx;
  let rig, level;
  let lastTime = 0;
  let accumulator = 0;
  let transitionTimer = 0;

  // HUD elements
  let grainBarEl, grainValueEl, plumbAngleEl, arraysLockedEl, statusEl;
  let levelEl, inclEl, switchbackEl, deliveryEl, hopperEl, timeEl;
  let menuEl, instructionsEl;

  function init() {
    canvas = document.getElementById("game-canvas");
    ctx = canvas.getContext("2d");

    grainBarEl = document.getElementById("grain-bar");
    grainValueEl = document.getElementById("grain-value");
    plumbAngleEl = document.getElementById("plumb-angle");
    arraysLockedEl = document.getElementById("arrays-locked");
    statusEl = document.getElementById("game-status");
    levelEl = document.getElementById("hud-level");
    inclEl = document.getElementById("hud-inclination");
    switchbackEl = document.getElementById("hud-switchbacks");
    deliveryEl = document.getElementById("hud-delivery");
    hopperEl = document.getElementById("hud-hopper");
    timeEl = document.getElementById("hud-time");
    menuEl = document.getElementById("main-menu");
    instructionsEl = document.getElementById("instructions-panel");

    document.getElementById("btn-play").addEventListener("click", () => {
      menuEl.classList.add("hidden");
      resetGame();
    });
    document.getElementById("btn-instructions").addEventListener("click", () => {
      instructionsEl.classList.toggle("hidden");
    });
    document.getElementById("btn-restart").addEventListener("click", () => {
      menuEl.classList.add("hidden");
      resetGame();
    });
    const muteBtn = document.getElementById("btn-mute");
    muteBtn.addEventListener("click", () => {
      G.Audio.muted = !G.Audio.muted;
      muteBtn.textContent = G.Audio.muted ? "🔇" : "🔊";
    });

    window.addEventListener("keydown", (e) => {
      state.keys[e.code] = true;
      if (e.code === "KeyR") {
        resetGame();
      } else if (e.code === "Digit1") {
        state.currentLevel = 1;
        resetGame();
      } else if (e.code === "Digit2") {
        state.currentLevel = 2;
        resetGame();
      } else if (e.code === "Space" && state.status === "ACTIVE") {
        e.preventDefault();
        G.Physics.triggerLaunch(rig, state.mouse);
      }
    });

    window.addEventListener("keyup", (e) => {
      state.keys[e.code] = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      state.mouse.x = ((e.clientX - rect.left) / rect.width) * cfg.CANVAS_WIDTH;
      state.mouse.y = ((e.clientY - rect.top) / rect.height) * cfg.CANVAS_HEIGHT;

      if (state.mouse.down && level) {
        for (const b of level.bumpers) {
          if (b.adjustable && Math.hypot(state.mouse.x - b.x, state.mouse.y - b.y) < 70) {
            b.angle = Math.atan2(state.mouse.y - b.y, state.mouse.x - b.x);
          }
        }
      }
    });

    canvas.addEventListener("mousedown", () => { state.mouse.down = true; });
    window.addEventListener("mouseup", () => { state.mouse.down = false; });

    resetGame();
    state.status = "MENU";
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    requestAnimationFrame(gameLoop);
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = cfg.CANVAS_WIDTH * dpr;
    canvas.height = cfg.CANVAS_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resetGame() {
    level = G.Level.getLevel(state.currentLevel);
    rig = G.Physics.createRig(level.spawn.x, level.spawn.y);

    state.status = "ACTIVE";
    state.timeRemaining = level.timeLimit || null;
    state.loseReason = "";
    state.grainLoad = cfg.GRAIN_START;
    state.arraysLocked = 0;
    state.totalArrays = level.arrays.length;
    state.switchbacksGraded = 0;
    state.totalSwitchbacks = level.segments.filter((s) => s.isSwitchback).length;
    state.gatesCompleted = 0;
    state.totalGates = level.gates.length;
    transitionTimer = 0;
    updateHUD();
  }

  function update(dt) {
    if (state.status === "WON" && state.currentLevel === 1) {
      transitionTimer += dt;
      if (transitionTimer >= 2.5) {
        state.currentLevel = 2;
        resetGame();
      }
      return;
    }
    if (state.status !== "ACTIVE") return;
    if (state.timeRemaining !== null) {
      state.timeRemaining = Math.max(0, state.timeRemaining - dt);
      if (state.timeRemaining <= 0) {
        state.status = "LOST";
        state.loseReason = "150s time limit expired!";
        return;
      }
    }
    G.Physics.updateRig(rig, level, state, dt);
    G.Hazards.update(rig, level, state, dt);
    if (state.status === "WON") {
      G.Audio.playWin();
    }
  }

  function updateHUD() {
    const grainPct = Math.round(rig ? rig.stability : state.grainLoad);
    grainBarEl.style.width = grainPct + "%";
    grainBarEl.style.backgroundColor = grainPct <= 35 ? "#fb4934" : "#d79921";
    grainValueEl.textContent = grainPct + "%";

    const plumbDeg = ((rig.plumbAngle * 180) / Math.PI).toFixed(1);
    plumbAngleEl.textContent = plumbDeg + "°";
    levelEl.textContent = state.currentLevel;

    const slopeDeg = ((rig.slopeAngle * 180) / Math.PI).toFixed(1);
    const activeArr = level.arrays.find((a) => a.active);
    const tgtDeg = activeArr ? activeArr.targetAngle : 0;
    inclEl.textContent = `${slopeDeg}° / ${tgtDeg}°`;

    switchbackEl.textContent = `${state.switchbacksGraded || 0} / ${state.totalSwitchbacks || 0}`;
    arraysLockedEl.textContent = `${state.arraysLocked} / ${state.totalArrays}`;
    deliveryEl.textContent = `${state.gatesCompleted || 0} / ${state.totalGates || 0}`;

    const hasClogged = level.augers.some((a) => a.status === "CLOGGED");
    const hasWarn = level.augers.some((a) => a.status === "WARNING");
    hopperEl.textContent = hasClogged ? "CLOGGED" : hasWarn ? "WARNING" : "SAFE";
    hopperEl.className = "status-badge" + (hasClogged ? " lost" : "");

    timeEl.textContent = state.timeRemaining !== null ? state.timeRemaining.toFixed(1) + "s" : "--";

    statusEl.textContent = state.status;
    statusEl.className = "status-badge" + (state.status === "WON" ? " won" : state.status === "LOST" ? " lost" : "");
  }

  function gameLoop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const frameDt = Math.min(cfg.MAX_FRAME_DT, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    accumulator += frameDt;
    while (accumulator >= cfg.FIXED_DT) {
      update(cfg.FIXED_DT);
      accumulator -= cfg.FIXED_DT;
    }

    G.Renderer.render(ctx, rig, level, state);
    updateHUD();

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
