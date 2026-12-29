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
        { x1: 640, y1: 185, x2: 880, y2: 260, isSwitchback: true, targetInclination: 17, graded: false },  // Steep switchback right
        { x1: 880, y1: 320, x2: 520, y2: 380, isSwitchback: true, targetInclination: -9, graded: false },  // Lower switchback return
        { x1: 520, y1: 380, x2: 160, y2: 430 },  // Array 2 terrace
        { x1: 160, y1: 430, x2: 420, y2: 490, isSwitchback: true, targetInclination: 13, graded: false },  // Final steep approach
        { x1: 420, y1: 490, x2: 880, y2: 490 }   // Discharge floor
      ],
      // Angled bumper walls for indirect rebounds
      bumpers: [
        { x1: 890, y1: 210, x2: 920, y2: 310 },  // Right shaft bumper
        { x1: 110, y1: 370, x2: 150, y2: 440 }   // Left return bumper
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
      // Clogged Auger Hoppers
      augers: [
        { x: 690, y: 345, radius: 20, auraRadius: 75 }
      ],
      // Crosswind Ventilation Shafts
      winds: [
        { x: 520, y: 100, width: 80, height: 110, force: 3.2 }
      ],
      // Terminal Discharge Gate
      gate: { x: 830, y: 466 }
    };
  }
};
