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

    // 2. Clogged Auger Hoppers (suction/vibration + lethal contact)
    for (const auger of level.augers) {
      const dist = Math.hypot(rig.x - auger.x, rig.y - auger.y);
      if (dist < rig.radius + auger.radius) {
        state.status = "LOST";
        state.loseReason = "Rig shredded by clogged auger hopper!";
        return;
      }
      // Vibration aura disturbs plumb-bob
      if (dist < auger.auraRadius) {
        const pull = (1 - dist / auger.auraRadius) * 2.2;
        rig.plumbVel += Math.sin(performance.now() * 0.02) * pull * dt * 10;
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

    // 4. Terminal Discharge Gate (Win Condition)
    const gate = level.gate;
    if (
      Math.hypot(rig.x - gate.x, rig.y - gate.y) < 34 &&
      state.arraysLocked === state.totalArrays &&
      state.grainLoad >= cfg.GRAIN_MIN_QUOTA
    ) {
      state.status = "WON";
    }
  }
};
