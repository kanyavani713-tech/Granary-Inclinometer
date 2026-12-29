/**
 * Level definition: terraced grain elevator with switchbacks, inclinometer arrays,
 * angled bumper walls, clogged auger hoppers, and terminal discharge gate.
 */
window.Granary = window.Granary || {};

window.Granary.Level = {
  createLevel1() {
    return {
      spawn: { x: 80, y: 120 },
      // Terraced slopes & steep switchbacks
      segments: [
        { x1: 30, y1: 160, x2: 320, y2: 200 },   // Upper intake chute
        { x1: 320, y1: 200, x2: 640, y2: 185 },  // Array 1 catwalk
        { x1: 640, y1: 185, x2: 880, y2: 260, isSwitchback: true, targetInclination: 17, gradeProgress: 0, graded: false },  // Steep switchback right
        { x1: 580, y1: 295, x2: 660, y2: 295, isSafePad: true }, // Safe waiting & launch platform before auger
        { x1: 680, y1: 230, x2: 800, y2: 230 },  // Alternative upper rebound route
        { x1: 880, y1: 320, x2: 520, y2: 380, isSwitchback: true, targetInclination: -9, gradeProgress: 0, graded: false },  // Lower switchback return
        { x1: 520, y1: 380, x2: 160, y2: 430 },  // Array 2 terrace
        { x1: 160, y1: 430, x2: 420, y2: 490, isSwitchback: true, targetInclination: 13, gradeProgress: 0, graded: false },  // Final steep approach
        { x1: 420, y1: 490, x2: 880, y2: 490 }   // Discharge floor
      ],
      // Angled bumper walls for indirect rebounds
      bumpers: [
        { x: 905, y: 260, length: 100, angle: 1.28, restitution: 0.95, adjustable: true },  // Right shaft bumper
        { x: 130, y: 405, length: 82, angle: 1.05, restitution: 0.92, adjustable: true }    // Left return bumper
      ],
      // Silo-Chute Inclinometer Arrays
      arrays: [
        {
          x: 400, y: 192, width: 140,
          currentInclination: 0, targetAngle: 0, tolerance: 6.0,
          active: false, aligned: false, progress: 0, locked: false
        },
        {
          x: 240, y: 418, width: 140,
          currentInclination: 0, targetAngle: 0, tolerance: 6.0,
          active: false, aligned: false, progress: 0, locked: false
        }
      ],
      // Clogged Auger Hoppers (4-phase predictable cycle)
      augers: [
        {
          x: 690, y: 345, radius: 20, auraRadius: 75,
          status: "NORMAL", // "NORMAL" | "WARNING" | "CLOGGED" | "RECOVERY"
          normalDuration: 2.5,
          warningDuration: 1.8,
          cloggedDuration: 3.5,
          recoveryDuration: 1.5,
          timer: 0
        }
      ],
      // Crosswind Ventilation Shafts
      winds: [
        { x: 520, y: 100, width: 80, height: 110, force: 3.2 }
      ],
      // Rectangular Structural Barriers
      barriers: [
        { x: 620, y: 270, width: 24, height: 70 }
      ],
      // Dual Delivery Destinations (Split Lanes)
      gates: [
        { id: "A", x: 775, y: 206, label: "LANE A", completed: false },
        { id: "B", x: 830, y: 466, label: "LANE B", completed: false }
      ]
    };
  },

  getBumperEndpoints(b) {
    const half = b.length / 2;
    const dx = Math.cos(b.angle) * half;
    const dy = Math.sin(b.angle) * half;
    return { x1: b.x - dx, y1: b.y - dy, x2: b.x + dx, y2: b.y + dy };
  }
};
