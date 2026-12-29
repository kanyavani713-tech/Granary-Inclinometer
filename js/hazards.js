/**
 * Environmental hazards (clogged auger hoppers, crosswinds) and inclinometer alignment arrays.
 */
window.Granary = window.Granary || {};

window.Granary.Hazards = {
  update(rig, level, state, dt) {
    const cfg = window.Granary.CONFIG;

    // 1. Silo-Chute Inclinometer Arrays
    let lockedCount = 0;
    const plumbDeg = (rig.plumbAngle * 180) / Math.PI;
    for (const arr of level.arrays) {
      if (arr.locked) {
        arr.active = false;
        arr.aligned = true;
        lockedCount++;
        continue;
      }
      const inZone =
        rig.x >= arr.x &&
        rig.x <= arr.x + arr.width &&
        Math.abs(rig.y - arr.y) < 48;

      arr.active = inZone;
      arr.currentInclination = plumbDeg;
      const diff = Math.abs(arr.currentInclination - arr.targetAngle);
      arr.aligned = inZone && diff <= (arr.tolerance || cfg.ARRAY_TOLERANCE_DEG);

      if (arr.aligned) {
        arr.progress = Math.min(cfg.ARRAY_LOCK_TIME, arr.progress + dt);
        if (arr.progress >= cfg.ARRAY_LOCK_TIME) {
          arr.locked = true;
          lockedCount++;
        }
      } else {
        arr.progress = Math.max(0, arr.progress - dt * 0.6);
      }
    }
    state.arraysLocked = lockedCount;

    // 1b. Steep Switchback Grading
    let gradedCount = 0;
    let totalSwitchbacks = 0;
    for (const seg of level.segments) {
      if (!seg.isSwitchback) continue;
      totalSwitchbacks++;
      if (seg.graded) {
        gradedCount++;
        continue;
      }
      const minX = Math.min(seg.x1, seg.x2);
      const maxX = Math.max(seg.x1, seg.x2);
      const onSwitchback = rig.onGround && rig.x >= minX && rig.x <= maxX;
      const slopeDeg = (rig.slopeAngle * 180) / Math.PI;
      const slopeAligned = Math.abs(slopeDeg - seg.targetInclination) <= 8;

      if (onSwitchback && slopeAligned && rig.stability >= 50 && Math.abs(plumbDeg) <= 18) {
        seg.gradeProgress = Math.min(1, (seg.gradeProgress || 0) + dt * 0.9);
        if (seg.gradeProgress >= 1) {
          seg.graded = true;
          gradedCount++;
        }
      }
    }
    state.switchbacksGraded = gradedCount;
    state.totalSwitchbacks = totalSwitchbacks;

    // 2. Clogged Auger Hoppers (4-phase predictable cycle + instability + lethal contact)
    for (const auger of level.augers) {
      auger.timer = (auger.timer || 0) + dt;
      if (auger.status === "NORMAL" && auger.timer >= auger.normalDuration) {
        auger.status = "WARNING";
        auger.timer = 0;
      } else if (auger.status === "WARNING" && auger.timer >= auger.warningDuration) {
        auger.status = "CLOGGED";
        auger.timer = 0;
      } else if (auger.status === "CLOGGED" && auger.timer >= auger.cloggedDuration) {
        auger.status = "RECOVERY";
        auger.timer = 0;
      } else if (auger.status === "RECOVERY" && auger.timer >= auger.recoveryDuration) {
        auger.status = "NORMAL";
        auger.timer = 0;
      }

      if (auger.status !== "CLOGGED") continue;

      const dist = Math.hypot(rig.x - auger.x, rig.y - auger.y);
      if (dist < rig.radius + auger.radius) {
        state.status = "LOST";
        state.loseReason = "Rig shredded by clogged auger hopper!";
        return;
      }
      // Vibration aura disturbs plumb-bob & grain-load stability
      if (dist < auger.auraRadius) {
        const pull = (1 - dist / auger.auraRadius) * 2.2;
        rig.plumbVel += Math.sin(performance.now() * 0.02) * pull * dt * 10;
        rig.stability = Math.max(0, rig.stability - pull * 10 * dt);
      }
    }

    // 3. Crosswind Ventilation Shafts
    for (const wind of level.winds) {
      if (
        rig.x >= wind.x &&
        rig.x <= wind.x + wind.width &&
        rig.y >= wind.y &&
        rig.y <= wind.y + wind.height
      ) {
        rig.plumbVel += wind.force * dt;
      }
    }

    // 4. Dual Delivery Destinations (Preserve completed lanes)
    let gatesCompleted = 0;
    for (const gate of level.gates) {
      if (gate.completed) {
        gatesCompleted++;
        continue;
      }
      if (
        Math.hypot(rig.x - gate.x, rig.y - gate.y) < 34 &&
        state.grainLoad >= cfg.GRAIN_MIN_QUOTA
      ) {
        gate.completed = true;
        gatesCompleted++;
      }
    }
    state.gatesCompleted = gatesCompleted;
    state.totalGates = level.gates.length;

    if (
      gatesCompleted === level.gates.length &&
      state.arraysLocked === state.totalArrays &&
      state.switchbacksGraded === state.totalSwitchbacks
    ) {
      state.status = "WON";
    }
  }
};
