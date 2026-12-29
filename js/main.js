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

  function init() {
    canvas = document.getElementById("game-canvas");
    ctx = canvas.getContext("2d");

    grainBarEl = document.getElementById("grain-bar");
    grainValueEl = document.getElementById("grain-value");
    plumbAngleEl = document.getElementById("plumb-angle");
    arraysLockedEl = document.getElementById("arrays-locked");
    statusEl = document.getElementById("game-status");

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
  }

  function updateHUD() {
    const grainPct = Math.round(state.grainLoad);
    grainBarEl.style.width = grainPct + "%";
    grainBarEl.style.backgroundColor = grainPct < cfg.GRAIN_MIN_QUOTA + 10 ? "#fb4934" : "#d79921";
    grainValueEl.textContent = grainPct + "%";

    const plumbDeg = ((rig.plumbAngle * 180) / Math.PI).toFixed(1);
    plumbAngleEl.textContent = plumbDeg + "°";
    arraysLockedEl.textContent = state.arraysLocked + " / " + state.totalArrays;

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
