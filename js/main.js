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
      } else if ((e.code === "ShiftLeft" || e.code === "ShiftRight") && state.status === "ACTIVE") {
        G.Physics.triggerLaunch(rig);
      }
    });

    window.addEventListener("keyup", (e) => {
      state.keys[e.code] = false;
    });

    resetGame();
    requestAnimationFrame(gameLoop);
  }

  function resetGame() {
    level = G.Level.createLevel1();
    rig = G.Physics.createRig(level.spawn.x, level.spawn.y);

    state.status = "ACTIVE";
    state.loseReason = "";
    state.grainLoad = cfg.GRAIN_START;
    state.arraysLocked = 0;
    state.totalArrays = level.arrays.length;
    updateHUD();
  }

  function update(dt) {
    if (state.status !== "ACTIVE") return;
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
    const dt = Math.min(0.033, (timestamp - lastTime) / 1000 || 0.016);
    lastTime = timestamp;

    update(dt);
    G.Renderer.render(ctx, rig, level, state);
    updateHUD();

    requestAnimationFrame(gameLoop);
  }

  window.addEventListener("DOMContentLoaded", init);
})();
