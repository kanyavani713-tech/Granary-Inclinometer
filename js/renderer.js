/**
 * HTML5 Canvas renderer for Granary Inclinometer.
 */
window.Granary = window.Granary || {};

window.Granary.Renderer = {
  particles: null,

  initParticles(cfg) {
    this.particles = [];
    for (let i = 0; i < 45; i++) {
      this.particles.push({
        x: Math.random() * cfg.CANVAS_WIDTH,
        y: Math.random() * cfg.CANVAS_HEIGHT,
        r: 0.8 + Math.random() * 1.6,
        vx: -8 + Math.random() * 16,
        vy: 6 + Math.random() * 14,
        alpha: 0.15 + Math.random() * 0.35
      });
    }
  },

  drawBackdrop(ctx, cfg, time) {
    // Warm industrial ambient gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, cfg.CANVAS_HEIGHT);
    bgGrad.addColorStop(0, "#1c1814");
    bgGrad.addColorStop(1, "#12100e");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, cfg.CANVAS_WIDTH, cfg.CANVAS_HEIGHT);

    // Large background storage silos (low contrast)
    const silos = [
      { x: 60, w: 110, top: 40 },
      { x: 200, w: 130, top: 20 },
      { x: 740, w: 140, top: 30 }
    ];
    for (const s of silos) {
      const grad = ctx.createLinearGradient(s.x, 0, s.x + s.w, 0);
      grad.addColorStop(0, "#1f1b17");
      grad.addColorStop(0.45, "#2b251f");
      grad.addColorStop(1, "#181512");
      ctx.fillStyle = grad;
      ctx.fillRect(s.x, s.top, s.w, cfg.CANVAS_HEIGHT - s.top);

      // Corrugated horizontal bands
      ctx.strokeStyle = "rgba(92, 77, 60, 0.22)";
      ctx.lineWidth = 1;
      for (let y = s.top + 20; y < cfg.CANVAS_HEIGHT; y += 24) {
        ctx.beginPath();
        ctx.moveTo(s.x, y);
        ctx.lineTo(s.x + s.w, y);
        ctx.stroke();
      }
    }

    // Metallic support truss beams
    ctx.strokeStyle = "rgba(80, 73, 69, 0.25)";
    ctx.lineWidth = 2;
    for (let x = 140; x < cfg.CANVAS_WIDTH; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, cfg.CANVAS_HEIGHT);
      ctx.moveTo(x + 28, 0);
      ctx.lineTo(x + 28, cfg.CANVAS_HEIGHT);
      for (let y = 0; y < cfg.CANVAS_HEIGHT; y += 40) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 28, y + 40);
        ctx.moveTo(x + 28, y);
        ctx.lineTo(x, y + 40);
      }
      ctx.stroke();
    }

    // Animated background conveyor belt
    const beltY = 120;
    ctx.fillStyle = "rgba(40, 35, 30, 0.6)";
    ctx.fillRect(340, beltY, 260, 10);
    ctx.strokeStyle = "rgba(215, 153, 33, 0.25)";
    ctx.lineWidth = 2;
    const offset = (time * 40) % 20;
    for (let bx = 345 + offset; bx < 595; bx += 20) {
      ctx.beginPath();
      ctx.moveTo(bx, beltY + 2);
      ctx.lineTo(bx + 6, beltY + 8);
      ctx.stroke();
    }

    // Warm overhead lamp cones
    const lamps = [240, 560, 820];
    for (const lx of lamps) {
      const cone = ctx.createRadialGradient(lx, 0, 10, lx, 160, 260);
      cone.addColorStop(0, "rgba(250, 189, 47, 0.10)");
      cone.addColorStop(1, "rgba(250, 189, 47, 0)");
      ctx.fillStyle = cone;
      ctx.fillRect(lx - 260, 0, 520, 420);
    }

    // Ambient floating grain dust particles
    if (!this.particles) this.initParticles(cfg);
    for (const p of this.particles) {
      p.x = (p.x + p.vx * 0.016 + cfg.CANVAS_WIDTH) % cfg.CANVAS_WIDTH;
      p.y = (p.y + p.vy * 0.016) % cfg.CANVAS_HEIGHT;
      ctx.fillStyle = `rgba(250, 189, 47, ${p.alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  render(ctx, rig, level, state) {
    const cfg = window.Granary.CONFIG;
    const time = performance.now() * 0.001;
    ctx.clearRect(0, 0, cfg.CANVAS_WIDTH, cfg.CANVAS_HEIGHT);

    // 0. Industrial Grain Elevator Backdrop & Particles
    this.drawBackdrop(ctx, cfg, time);

    // Tutorial instructions overlay (Level 1)
    if (level.isTutorial) {
      ctx.fillStyle = "rgba(24, 22, 20, 0.72)";
      ctx.fillRect(14, 14, 340, 68);
      ctx.strokeStyle = "rgba(215, 153, 33, 0.45)";
      ctx.lineWidth = 1;
      ctx.strokeRect(14, 14, 340, 68);
      ctx.fillStyle = "#fabd2f";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("TUTORIAL: GRANARY INCLINOMETER", 24, 32);
      ctx.fillStyle = "#ebdbb2";
      ctx.font = "11px Segoe UI, sans-serif";
      ctx.fillText("• A/D: Balance load   Q/E: Align plumb-bob", 24, 48);
      ctx.fillText("• Mouse: Aim & drag bumpers   Space: Launch", 24, 63);
      ctx.fillText("• Grade switchbacks & deliver to Lane A + B", 24, 78);
    }

    // 1. Crosswind Shafts
    for (const wind of level.winds) {
      ctx.fillStyle = "rgba(131, 165, 152, 0.12)";
      ctx.fillRect(wind.x, wind.y, wind.width, wind.height);
      ctx.strokeStyle = "rgba(131, 165, 152, 0.35)";
      ctx.strokeRect(wind.x, wind.y, wind.width, wind.height);
    }

    // 2. Terraced Chutes / Steep Switchbacks
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    for (const seg of level.segments) {
      ctx.strokeStyle = seg.isSwitchback
        ? seg.graded
          ? "#689d6a"
          : "#d79921"
        : seg.isSafePad
        ? "#83a598"
        : "#7c6f64";
      ctx.beginPath();
      ctx.moveTo(seg.x1, seg.y1);
      ctx.lineTo(seg.x2, seg.y2);
      ctx.stroke();

      if (seg.isSwitchback) {
        const mx = (seg.x1 + seg.x2) / 2;
        const my = (seg.y1 + seg.y2) / 2 - 16;
        const prog = seg.graded ? 1 : (seg.gradeProgress || 0);
        ctx.fillStyle = "rgba(24, 22, 20, 0.75)";
        ctx.fillRect(mx - 28, my - 10, 56, 14);
        ctx.fillStyle = seg.graded ? "#8ec07c" : "#fabd2f";
        ctx.fillRect(mx - 26, my + 1, 52 * prog, 2);
        ctx.font = "bold 9px Segoe UI, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(seg.graded ? "GRADED ✓" : `${seg.targetInclination}°`, mx, my - 1);
      }
    }

    // 2b. Rectangular Structural Barriers
    if (level.barriers) {
      ctx.fillStyle = "#504945";
      ctx.strokeStyle = "#a89984";
      ctx.lineWidth = 2;
      for (const box of level.barriers) {
        ctx.fillRect(box.x, box.y, box.width, box.height);
        ctx.strokeRect(box.x, box.y, box.width, box.height);
      }
    }

    // 3. Angled Bumper Walls & Rebound Direction Indicators
    for (const bumper of level.bumpers) {
      const pts = window.Granary.Level.getBumperEndpoints(bumper);
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.strokeStyle = "#fe8019";
      ctx.beginPath();
      ctx.moveTo(pts.x1, pts.y1);
      ctx.lineTo(pts.x2, pts.y2);
      ctx.stroke();

      // Center pivot & directional rebound normal indicator
      ctx.fillStyle = bumper.adjustable ? "#fbf1c7" : "#a89984";
      ctx.beginPath();
      ctx.arc(bumper.x, bumper.y, 4, 0, Math.PI * 2);
      ctx.fill();

      const nx = -Math.sin(bumper.angle);
      const ny = Math.cos(bumper.angle);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(254, 128, 25, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bumper.x - nx * 24, bumper.y - ny * 24);
      ctx.lineTo(bumper.x + nx * 24, bumper.y + ny * 24);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Silo-Chute Inclinometer Arrays & Circular Gauges
    for (const arr of level.arrays) {
      ctx.fillStyle = arr.locked
        ? "rgba(104, 157, 106, 0.25)"
        : arr.aligned
        ? "rgba(142, 192, 124, 0.22)"
        : "rgba(215, 153, 33, 0.18)";
      ctx.fillRect(arr.x, arr.y - 36, arr.width, 36);

      // Lock-in progress bar
      const ratio = arr.locked ? 1 : arr.progress / cfg.ARRAY_LOCK_TIME;
      ctx.fillStyle = arr.locked || arr.aligned ? "#8ec07c" : "#fabd2f";
      ctx.fillRect(arr.x, arr.y - 42, arr.width * ratio, 4);

      // Circular Inclinometer Gauge above array
      const gx = arr.x + arr.width / 2;
      const gy = arr.y - 74;
      const gr = 22;

      ctx.save();
      ctx.translate(gx, gy);

      // Gauge housing
      ctx.beginPath();
      ctx.arc(0, 0, gr, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(29, 26, 23, 0.88)";
      ctx.fill();
      ctx.strokeStyle = arr.locked ? "#8ec07c" : arr.aligned ? "#b8bb26" : "#a89984";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Target tolerance arc
      const tolRad = (arr.tolerance * Math.PI) / 180;
      const targetRad = Math.PI / 2 + (arr.targetAngle * Math.PI) / 180;
      ctx.beginPath();
      ctx.arc(0, 0, gr - 4, targetRad - tolRad, targetRad + tolRad);
      ctx.strokeStyle = arr.aligned || arr.locked ? "#8ec07c" : "#fabd2f";
      ctx.lineWidth = 4;
      ctx.stroke();

      // Angular tick markings (-30, -15, 0, +15, +30 deg)
      ctx.strokeStyle = "#ebdbb2";
      ctx.lineWidth = 1;
      for (let deg = -30; deg <= 30; deg += 15) {
        const a = Math.PI / 2 + (deg * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * (gr - 6), Math.sin(a) * (gr - 6));
        ctx.lineTo(Math.cos(a) * (gr - 1), Math.sin(a) * (gr - 1));
        ctx.stroke();
      }

      // Suspended plumb-bob needle inside gauge
      const needleRad = Math.PI / 2 + (arr.currentInclination * Math.PI) / 180;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(needleRad) * (gr - 5), Math.sin(needleRad) * (gr - 5));
      ctx.strokeStyle = arr.aligned || arr.locked ? "#8ec07c" : "#fb4934";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Real-time slope readout & status
      ctx.fillStyle = "#fbf1c7";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      const label = arr.locked
        ? "LOCKED"
        : arr.active
        ? `${arr.currentInclination.toFixed(1)}°`
        : "IDLE";
      ctx.fillText(label, 0, -gr - 5);

      // Aim vector line when grounded
    if (rig.onGround && state.mouse) {
      const ang = Math.atan2(state.mouse.y - rig.y, state.mouse.x - rig.x);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 55, Math.sin(ang) * 55);
      ctx.strokeStyle = "rgba(250, 189, 47, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    }

    // 5. Clogged Auger Hoppers (NORMAL / WARNING / CLOGGED / RECOVERY + countdown)
    for (const auger of level.augers) {
      const isClogged = auger.status === "CLOGGED";
      const isWarning = auger.status === "WARNING";
      const isRecovery = auger.status === "RECOVERY";

      const dur =
        auger.status === "NORMAL"
          ? auger.normalDuration
          : isWarning
          ? auger.warningDuration
          : isClogged
          ? auger.cloggedDuration
          : auger.recoveryDuration;
      const remaining = Math.max(0, dur - (auger.timer || 0));

      if (isClogged || isWarning) {
        ctx.beginPath();
        ctx.arc(auger.x, auger.y, auger.auraRadius, 0, Math.PI * 2);
        ctx.fillStyle = isClogged ? "rgba(204, 36, 29, 0.12)" : "rgba(250, 189, 47, 0.08)";
        ctx.fill();
      }

      ctx.save();
      ctx.translate(auger.x, auger.y);
      ctx.rotate(time * (isClogged ? 4.5 : isWarning ? 2.0 : isRecovery ? -1.5 : 0.6));
      ctx.beginPath();
      ctx.arc(0, 0, auger.radius, 0, Math.PI * 2);
      ctx.fillStyle = isClogged ? "#9d0006" : isWarning ? "#b57614" : isRecovery ? "#076678" : "#3c3836";
      ctx.fill();
      ctx.strokeStyle = isClogged ? "#fb4934" : isWarning ? "#fabd2f" : isRecovery ? "#83a598" : "#7c6f64";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Auger screw blades
      ctx.beginPath();
      ctx.moveTo(-auger.radius + 3, 0);
      ctx.lineTo(auger.radius - 3, 0);
      ctx.moveTo(0, -auger.radius + 3);
      ctx.lineTo(0, auger.radius - 3);
      ctx.strokeStyle = isClogged ? "#fabd2f" : "#a89984";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      if (isClogged) {
        ctx.fillStyle = "#d79921";
        ctx.beginPath();
        ctx.arc(auger.x - 10, auger.y - auger.radius + 2, 5, 0, Math.PI * 2);
        ctx.arc(auger.x + 8, auger.y - auger.radius + 3, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      const lightOn = isClogged || (isWarning && Math.sin(time * 14) > 0);
      ctx.beginPath();
      ctx.arc(auger.x, auger.y - auger.radius - 7, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isClogged ? "#fb4934" : lightOn ? "#fabd2f" : isRecovery ? "#83a598" : "#504945";
      ctx.fill();

      // Countdown indicator
      ctx.fillStyle = "#fbf1c7";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${auger.status} ${remaining.toFixed(1)}s`, auger.x, auger.y - auger.radius - 14);
    }
      // Aim vector line when grounded
    if (rig.onGround && state.mouse) {
      const ang = Math.atan2(state.mouse.y - rig.y, state.mouse.x - rig.x);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 55, Math.sin(ang) * 55);
      ctx.strokeStyle = "rgba(250, 189, 47, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    }

    // 6. Dual Delivery Destinations (Split Lanes)
    for (const gate of level.gates) {
      ctx.fillStyle = gate.completed ? "#689d6a" : "#504945";
      ctx.fillRect(gate.x - 18, gate.y - 36, 36, 36);
      ctx.strokeStyle = gate.completed ? "#8ec07c" : "#ebdbb2";
      ctx.lineWidth = 2;
      ctx.strokeRect(gate.x - 18, gate.y - 36, 36, 36);

      ctx.fillStyle = "#fbf1c7";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(gate.completed ? `${gate.label} ✓` : gate.label, gate.x, gate.y - 42);
    }

    // Grain-spilling particles
    if (rig.spillParticles) {
      for (const p of rig.spillParticles) {
        ctx.fillStyle = `rgba(250, 189, 47, ${Math.max(0, p.life * 1.5)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. Player Inclinometer Rig, Visible Grain Container & Plumb-Bob
    ctx.save();
    ctx.translate(rig.x, rig.y);

    // Chassis & Dynamic Grain Load
    ctx.save();
    ctx.rotate(rig.tilt);
    const hw = rig.width / 2;
    const hh = rig.height / 2;

    // Hopper container body
    ctx.fillStyle = "#3c3836";
    ctx.fillRect(-hw, -hh, rig.width, rig.height);

    // Animated grain load surface responding to loadSlosh
    const grainRatio = Math.max(0, Math.min(1, state.grainLoad / cfg.GRAIN_START));
    const baseTop = hh - 2 - (rig.height - 6) * grainRatio;
    const sloshOffset = Math.max(-6, Math.min(6, Math.sin(rig.loadSlosh) * 10));

    ctx.beginPath();
    ctx.moveTo(-hw + 2, hh - 2);
    ctx.lineTo(-hw + 2, baseTop - sloshOffset);
    ctx.lineTo(hw - 2, baseTop + sloshOffset);
    ctx.lineTo(hw - 2, hh - 2);
    ctx.closePath();
    ctx.fillStyle = "#fabd2f";
    ctx.fill();

    // Container frame & wheels
    ctx.strokeStyle = "#fbf1c7";
    ctx.lineWidth = 2;
    ctx.strokeRect(-hw, -hh, rig.width, rig.height);

    ctx.fillStyle = "#a89984";
    ctx.beginPath();
    ctx.arc(-hw + 6, hh + 3, 4, 0, Math.PI * 2);
    ctx.arc(hw - 6, hh + 3, 4, 0, Math.PI * 2);
    ctx.fill();
    // Aim vector line when grounded
    if (rig.onGround && state.mouse) {
      const ang = Math.atan2(state.mouse.y - rig.y, state.mouse.x - rig.x);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 55, Math.sin(ang) * 55);
      ctx.strokeStyle = "rgba(250, 189, 47, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Balance Zone Arcs (Safe / Warning / Critical)
    const arcR = cfg.PLUMB_LENGTH + 4;
    const critRad = (32 * Math.PI) / 180;
    const warnRad = (18 * Math.PI) / 180;
    const safeRad = (cfg.ARRAY_TOLERANCE_DEG * Math.PI) / 180;

    ctx.lineWidth = 3;
    // Critical zone (red)
    ctx.beginPath();
    ctx.arc(0, 0, arcR, Math.PI / 2 - critRad, Math.PI / 2 + critRad);
    ctx.strokeStyle = "rgba(251, 73, 52, 0.5)";
    ctx.stroke();

    // Warning zone (amber)
    ctx.beginPath();
    ctx.arc(0, 0, arcR, Math.PI / 2 - warnRad, Math.PI / 2 + warnRad);
    ctx.strokeStyle = "rgba(250, 189, 47, 0.7)";
    ctx.stroke();

    // Safe zone (green)
    ctx.beginPath();
    ctx.arc(0, 0, arcR, Math.PI / 2 - safeRad, Math.PI / 2 + safeRad);
    ctx.strokeStyle = "rgba(142, 192, 124, 0.9)";
    ctx.stroke();

    // Suspended Plumb-Bob
    const bobX = Math.sin(rig.plumbAngle) * cfg.PLUMB_LENGTH;
    const bobY = Math.cos(rig.plumbAngle) * cfg.PLUMB_LENGTH;
    const plumbDeg = Math.abs((rig.plumbAngle * 180) / Math.PI);
    const bobColor =
      plumbDeg <= cfg.ARRAY_TOLERANCE_DEG
        ? "#8ec07c"
        : plumbDeg <= 18
        ? "#fabd2f"
        : "#fb4934";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bobX, bobY);
    ctx.strokeStyle = "#ebdbb2";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bobX, bobY, 5, 0, Math.PI * 2);
    ctx.fillStyle = bobColor;
    ctx.fill();

    // Aim vector line when grounded
    if (rig.onGround && state.mouse) {
      const ang = Math.atan2(state.mouse.y - rig.y, state.mouse.x - rig.x);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * 55, Math.sin(ang) * 55);
      ctx.strokeStyle = "rgba(250, 189, 47, 0.65)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();

    // Critical Tipping Warning Indicator
    if (rig.stability <= 35 && state.status === "ACTIVE") {
      const pulse = 0.55 + 0.45 * Math.sin(time * 12);
      ctx.fillStyle = `rgba(251, 73, 52, ${pulse})`;
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⚠ TIPPING RISK", rig.x, rig.y - 26);
    }

    // Level & Time Limit Display
    if (state.timeRemaining !== null) {
      ctx.fillStyle = state.timeRemaining <= 20 ? "#fb4934" : "#fbf1c7";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "right";
      ctx.fillText(`LVL ${state.currentLevel}  TIME: ${state.timeRemaining.toFixed(1)}s`, cfg.CANVAS_WIDTH - 16, 26);
    }
    // 8. Win / Lose Overlay
    if (state.status === "WON" || state.status === "LOST") {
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
          ? state.currentLevel === 1
            ? "LEVEL 1 COMPLETE! Advancing to Level 2..."
            : "ALL LEVELS COMPLETE! Press R to replay."
          : state.loseReason + " Press R to retry.",
        cfg.CANVAS_WIDTH / 2,
        cfg.CANVAS_HEIGHT / 2 + 22
      );
    }
  }
};
