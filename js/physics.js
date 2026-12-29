/**
 * Physics module: load movement, plumb-bob balance, rebound physics, and collision detection.
 */
window.Granary = window.Granary || {};

window.Granary.Physics = {
  createRig(x, y) {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      width: 36,
      height: 22,
      radius: 16,
      tilt: 0,          // Chassis roll angle (rad)
      stability: 100,   // Stability level (0 - 100%)
      criticalTimer: 0, // Duration spent in critical tipping state
      impactShock: 0,   // Decaying collision impact factor
      spillParticles: [],
      loadSlosh: 0,     // Dynamic grain surface angle (rad)
      loadSloshVel: 0,
      leanInput: 0,
      onGround: false,
      slopeAngle: 0,
      // Plumb-bob pendulum state (angle relative to vertical, 0 = straight down)
      plumbAngle: 0,
      plumbVel: 0
    };
  },

  updateRig(rig, level, state, dt) {
    const cfg = window.Granary.CONFIG;
    const keys = state.keys;

    // 1. Load Balance (A/D) — no direct directional thrust after launch
    let drive = 0;
    if (keys["KeyA"] || keys["ArrowLeft"]) drive -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) drive += 1;

    if (rig.onGround) {
      // Slope-dependent gravity component + momentum & friction
      const slopeAccel = cfg.GRAVITY * Math.sin(rig.slopeAngle) * 0.55;
      rig.vx += (drive * cfg.RIG_ACCEL + slopeAccel) * dt;
      rig.vx *= Math.pow(cfg.RIG_FRICTION, dt * 60);
      rig.vx = Math.max(-cfg.RIG_MAX_SPEED, Math.min(cfg.RIG_MAX_SPEED, rig.vx));
    }

    // 2. Inclinometer Alignment & Counter-Lean (Q/E)
    let lean = 0;
    if (keys["KeyQ"] || keys["ArrowUp"]) lean -= 1;
    if (keys["KeyE"] || keys["ArrowDown"]) lean += 1;
    rig.leanInput = lean;
    rig.tilt += (lean + (rig.onGround ? 0 : drive * 0.6)) * cfg.LEAN_SPEED * dt;

    // Gently relax tilt toward slope angle when on ground and not leaning
    if (rig.onGround && lean === 0) {
      rig.tilt += (rig.slopeAngle - rig.tilt) * Math.min(1, dt * 4);
    }

    // Check tip-over lose condition
    if (Math.abs(rig.tilt) >= cfg.MAX_TILT_RAD) {
      state.status = "LOST";
      state.loseReason = "Rig capsized on slope!";
      return;
    }

    // 3. Gravity, Controlled Speed Limits & Integration
    rig.vy += cfg.GRAVITY * dt;
    const speed = Math.hypot(rig.vx, rig.vy);
    const maxTotalSpeed = 620;
    if (speed > maxTotalSpeed) {
      const scale = maxTotalSpeed / speed;
      rig.vx *= scale;
      rig.vy *= scale;
    }
    rig.x += rig.vx * dt;
    rig.y += rig.vy * dt;

    // 4. Terrain / Slope Collision Detection
    rig.onGround = false;
    for (const seg of level.segments) {
      this.resolveSegmentCollision(rig, seg);
    }

    // 5. Angled Bumper Wall Rebound Physics
    for (const bumper of level.bumpers) {
      this.resolveBumperRebound(rig, bumper, cfg.BUMPER_RESTITUTION);
    }

    // 5b. Rectangular Structural Barriers (AABB Collision)
    if (level.barriers) {
      for (const box of level.barriers) {
        this.resolveAABBCollision(rig, box);
      }
    }

    // 5c. Environmental Boundaries (Left, Right, Ceiling)
    if (rig.x < rig.radius) {
      rig.x = rig.radius;
      if (rig.vx < 0) rig.vx = -rig.vx * 0.4;
    } else if (rig.x > cfg.CANVAS_WIDTH - rig.radius) {
      rig.x = cfg.CANVAS_WIDTH - rig.radius;
      if (rig.vx > 0) rig.vx = -rig.vx * 0.4;
    }
    if (rig.y < rig.radius) {
      rig.y = rig.radius;
      if (rig.vy < 0) rig.vy = 0;
    }

    // 6. Plumb-Bob Pendulum & Dynamic Grain Load Slosh
    const prevSlope = rig.slopeAngle;
    const slopeDelta = (rig.slopeAngle - prevSlope) * 12;
    const horizAccel = drive * 0.8 + Math.sin(rig.tilt) * 1.4 + slopeDelta;
    const counterTorque = lean * 2.4; // Counterweight stabilization control
    const angularAccel = -cfg.PLUMB_GRAVITY_FACTOR * Math.sin(rig.plumbAngle) - horizAccel + counterTorque;
    rig.plumbVel += angularAccel * dt;
    rig.plumbVel *= Math.pow(cfg.PLUMB_DAMPING, dt * 60);
    rig.plumbAngle += rig.plumbVel * dt;

    // Successful balancing improves grain load stability
    const plumbDeg = Math.abs((rig.plumbAngle * 180) / Math.PI);
    const sloshDamping = plumbDeg <= cfg.ARRAY_TOLERANCE_DEG ? 0.86 : 0.94;
    const sloshAccel = -18 * rig.loadSlosh - horizAccel * 1.4;
    rig.loadSloshVel += sloshAccel * dt;
    rig.loadSloshVel *= Math.pow(sloshDamping, dt * 60);
    rig.loadSlosh += rig.loadSloshVel * dt;

    // 7. Grain Load Stability, Recovery & Critical Tipping Timer
    rig.impactShock = Math.max(0, rig.impactShock - dt * 2.5);
    const speedFactor = Math.min(1, Math.hypot(rig.vx, rig.vy) / cfg.RIG_MAX_SPEED) * 0.18;
    const effectiveTilt =
      Math.abs(rig.tilt) +
      Math.abs(rig.plumbAngle) * 0.35 +
      Math.abs(rig.loadSlosh) * 0.25 +
      speedFactor +
      rig.impactShock * 0.2;

    if (effectiveTilt > cfg.GRAIN_SLOSH_THRESHOLD) {
      rig.stability = Math.max(0, rig.stability - 34 * dt);
      state.grainLoad = Math.max(0, state.grainLoad - cfg.GRAIN_SPILL_RATE * dt);
      // Spawn grain-spilling animation particles
      if (Math.random() < 0.65) {
        rig.spillParticles.push({
          x: rig.x + (Math.random() - 0.5) * 20,
          y: rig.y - 6,
          vx: rig.vx * 0.3 + (Math.random() - 0.5) * 60,
          vy: -20 - Math.random() * 40,
          life: 0.6
        });
      }
      if (state.grainLoad < cfg.GRAIN_MIN_QUOTA) {
        state.status = "LOST";
        state.loseReason = "Grain load dropped below 70% quota!";
      }
    } else {
      // Gradually recover stability when balance is restored
      rig.stability = Math.min(100, rig.stability + 18 * dt);
    }

    if (rig.stability <= 20) {
      rig.criticalTimer += dt;
      if (rig.criticalTimer >= 1.5) {
        state.status = "LOST";
        state.loseReason = "Grain load tipped past critical threshold!";
      }
    } else {
      rig.criticalTimer = Math.max(0, rig.criticalTimer - dt * 1.5);
    }

    // Update spill particles
    for (let i = rig.spillParticles.length - 1; i >= 0; i--) {
      const p = rig.spillParticles[i];
      p.vy += cfg.GRAVITY * 0.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) rig.spillParticles.splice(i, 1);
    }

    // 8. World Bounds
    if (rig.y > cfg.CANVAS_HEIGHT + 60) {
      state.status = "LOST";
      state.loseReason = "Fell into unguarded elevator shaft!";
    }
  },

  triggerLaunch(rig, mouse) {
    const cfg = window.Granary.CONFIG;
    if (!rig.onGround) return;
    const dx = mouse ? mouse.x - rig.x : Math.sin(rig.tilt);
    const dy = mouse ? mouse.y - rig.y : -1;
    const angle = Math.atan2(dy, dx);
    rig.vx = Math.cos(angle) * cfg.LAUNCH_IMPULSE * 0.75;
    rig.vy = Math.sin(angle) * cfg.LAUNCH_IMPULSE;
    rig.onGround = false;
  },

  resolveSegmentCollision(rig, seg) {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return;

    let t = ((rig.x - seg.x1) * dx + (rig.y - seg.y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const closestX = seg.x1 + t * dx;
    const closestY = seg.y1 + t * dy;
    const distX = rig.x - closestX;
    const distY = rig.y - closestY;
    const dist = Math.hypot(distX, distY);

    if (dist < rig.radius && dist > 0.0001) {
      const nx = distX / dist;
      const ny = distY / dist;
      const overlap = rig.radius - dist;

      rig.x += nx * overlap;
      rig.y += ny * overlap;

      const vn = rig.vx * nx + rig.vy * ny;
      if (vn < 0) {
        rig.vx -= vn * nx;
        rig.vy -= vn * ny;
        // Sudden collision disturbs plumb-bob & adds impact shock
        if (Math.abs(vn) > 90) {
          rig.plumbVel += (rig.vx >= 0 ? 1 : -1) * Math.min(3.0, Math.abs(vn) * 0.008);
          rig.impactShock = Math.min(1, rig.impactShock + Math.abs(vn) * 0.002);
        }
      }

      if (ny < -0.3) {
        rig.onGround = true;
        rig.slopeAngle = Math.atan2(dy, dx);
      }
    }
  },

  resolveBumperRebound(rig, bumper, defaultRestitution) {
    const pts = window.Granary.Level.getBumperEndpoints(bumper);
    const dx = pts.x2 - pts.x1;
    const dy = pts.y2 - pts.y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return;

    let t = ((rig.x - pts.x1) * dx + (rig.y - pts.y1) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));

    const closestX = pts.x1 + t * dx;
    const closestY = pts.y1 + t * dy;
    const distX = rig.x - closestX;
    const distY = rig.y - closestY;
    const dist = Math.hypot(distX, distY);

    if (dist < rig.radius + 4 && dist > 0.0001) {
      const nx = distX / dist;
      const ny = distY / dist;
      const overlap = rig.radius + 4 - dist;

      rig.x += nx * overlap;
      rig.y += ny * overlap;

      const restitution = bumper.restitution || defaultRestitution;
      const vn = rig.vx * nx + rig.vy * ny;
      if (vn < 0) {
        rig.vx -= (1 + restitution) * vn * nx;
        rig.vy -= (1 + restitution) * vn * ny;
        rig.plumbVel += (nx >= 0 ? 1 : -1) * Math.min(4.0, Math.abs(vn) * 0.01);
        if (window.Granary.Audio) window.Granary.Audio.playRebound();
      }
    }
  },

  resolveAABBCollision(rig, box) {
    const closestX = Math.max(box.x, Math.min(rig.x, box.x + box.width));
    const closestY = Math.max(box.y, Math.min(rig.y, box.y + box.height));
    const dx = rig.x - closestX;
    const dy = rig.y - closestY;
    const dist = Math.hypot(dx, dy);

    if (dist < rig.radius && dist > 0.0001) {
      const nx = dx / dist;
      const ny = dy / dist;
      const overlap = rig.radius - dist;
      rig.x += nx * overlap;
      rig.y += ny * overlap;

      const vn = rig.vx * nx + rig.vy * ny;
      if (vn < 0) {
        rig.vx -= 1.3 * vn * nx;
        rig.vy -= 1.3 * vn * ny;
      }
    }
  }
};
