/**
 * HTML5 Canvas renderer for Granary Inclinometer.
 */
window.Granary = window.Granary || {};

window.Granary.Renderer = {
  render(ctx, rig, level, state) {
    const cfg = window.Granary.CONFIG;
    ctx.clearRect(0, 0, cfg.CANVAS_WIDTH, cfg.CANVAS_HEIGHT);

    // 1. Crosswind Shafts
    for (const wind of level.winds) {
      ctx.fillStyle = "rgba(131, 165, 152, 0.12)";
      ctx.fillRect(wind.x, wind.y, wind.width, wind.height);
      ctx.strokeStyle = "rgba(131, 165, 152, 0.35)";
      ctx.strokeRect(wind.x, wind.y, wind.width, wind.height);
    }

    // 2. Terraced Chutes / Slopes
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#7c6f64";
    for (const seg of level.segments) {
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();
    }

    // 3. Angled Bumper Walls
    ctx.lineWidth = 10;
    ctx.strokeStyle = "#fe8019";
    for (const bumper of level.bumpers) {
      ctx.beginPath();
      ctx.moveTo(bumper.x1, bumper.y1);
      ctx.lineTo(bumper.x2, bumper.y2);
      ctx.stroke();
    }

    // 4. Silo-Chute Inclinometer Arrays
    for (const arr of level.arrays) {
      ctx.fillStyle = arr.locked ? "rgba(104, 157, 106, 0.25)" : "rgba(215, 153, 33, 0.18)";
      ctx.fillRect(arr.x, arr.y - 36, arr.width, 36);

      // Lock-in progress bar
      const ratio = arr.locked ? 1 : arr.progress / cfg.ARRAY_LOCK_TIME;
      ctx.fillStyle = arr.locked ? "#8ec07c" : "#fabd2f";
      ctx.fillRect(arr.x, arr.y - 42, arr.width * ratio, 4);
    }

    // 5. Clogged Auger Hoppers
    for (const auger of level.augers) {
      ctx.beginPath();
      ctx.arc(auger.x, auger.y, auger.auraRadius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(204, 36, 29, 0.08)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(auger.x, auger.y, auger.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#cc241d";
      ctx.fill();
      ctx.strokeStyle = "#fb4934";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // 6. Terminal Discharge Gate
    const gate = level.gate;
    const gateReady = state.arraysLocked === state.totalArrays;
    ctx.fillStyle = gateReady ? "#689d6a" : "#504945";
    ctx.fillRect(gate.x - 18, gate.y - 36, 36, 36);
    ctx.strokeStyle = "#ebdbb2";
    ctx.lineWidth = 2;
    ctx.strokeRect(gate.x - 18, gate.y - 36, 36, 36);

    // 7. Player Inclinometer Rig, Grain Load & Plumb-Bob
    ctx.save();
    ctx.translate(rig.x, rig.y);

    // Chassis & Dynamic Grain Load
    ctx.save();
    ctx.rotate(rig.tilt);
    ctx.fillStyle = "#3c3836";
    ctx.fillRect(-16, -12, 32, 20);

    // Grain load fill inside hopper
    const grainRatio = Math.max(0, Math.min(1, state.grainLoad / cfg.GRAIN_START));
    const grainHeight = 14 * grainRatio;
    ctx.fillStyle = "#fabd2f";
    ctx.fillRect(-14, 6 - grainHeight, 28, grainHeight);

    ctx.strokeStyle = "#fbf1c7";
    ctx.lineWidth = 2;
    ctx.strokeRect(-16, -12, 32, 20);
    ctx.restore();

    // Suspended Plumb-Bob
    const bobX = Math.sin(rig.plumbAngle) * cfg.PLUMB_LENGTH;
    const bobY = Math.cos(rig.plumbAngle) * cfg.PLUMB_LENGTH;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = "#ebdbb2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bobX, bobY, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fabd2f";
    ctx.fill();

    ctx.restore();

    // 8. Win / Lose Overlay
    if (state.status !== "ACTIVE") {
      ctx.fillStyle = "rgba(24, 22, 20, 0.72)";
      ctx.fillRect(0, 0, cfg.CANVAS_WIDTH, cfg.CANVAS_HEIGHT);
      ctx.fillStyle = "#fbf1c7";
      ctx.font = "bold 28px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        state.status === "WON" ? "DISCHARGE COMPLETE!" : "OPERATION FAILED",
        cfg.CANVAS_WIDTH / 2,
        cfg.CANVAS_HEIGHT / 2 - 12
      );
      ctx.font = "16px Segoe UI, sans-serif";
      ctx.fillStyle = "#d5c4a1";
      ctx.fillText(
        state.status === "WON"
          ? "Press R to run another calibration."
          : state.loseReason + " Press R to retry.",
        cfg.CANVAS_WIDTH / 2,
        cfg.CANVAS_HEIGHT / 2 + 22
      );
    }
  }
};
