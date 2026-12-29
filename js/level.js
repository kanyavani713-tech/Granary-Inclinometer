/**
 * Level definition: terraced grain elevator with switchbacks, inclinometer arrays,
 * angled bumper walls, clogged auger hoppers, and terminal discharge gate.
 */
window.Granary = window.Granary || {};

window.Granary.Level = {
  createLevel1() {
    return {
      isTutorial: true,
      spawn: { x: 80, y: 120 },
      // Terraced slopes & one simple tutorial switchback
      segments: [
        { x1: 30, y1: 160, x2: 320, y2: 200 },   // Upper intake chute
        { x1: 320, y1: 200, x2: 640, y2: 185 },  // Array 1 catwalk
        { x1: 640, y1: 185, x2: 880, y2: 250, isSwitchback: true, targetInclination: 12, gradeProgress: 0, graded: false },  // Simple tutorial switchback
        { x1: 580, y1: 295, x2: 660, y2: 295, isSafePad: true }, // Safe launch platform
        { x1: 680, y1: 230, x2: 800, y2: 230 },  // Upper rebound lane
        { x1: 880, y1: 320, x2: 520, y2: 380 },  // Lower return chute
        { x1: 520, y1: 380, x2: 160, y2: 430 },  // Array 2 terrace
        { x1: 160, y1: 430, x2: 420, y2: 490 },  // Final approach
        { x1: 420, y1: 490, x2: 880, y2: 490 }   // Discharge floor
      ],
      // Adjustable angled bumper walls
      bumpers: [
        { x: 905, y: 260, length: 100, angle: 1.28, restitution: 0.95, adjustable: true },
        { x: 130, y: 405, length: 82, angle: 1.05, restitution: 0.92, adjustable: true }
      ],
      // Two Inclinometer Grading Zones with generous 10° tolerance
      arrays: [
        {
          x: 400, y: 192, width: 140,
          currentInclination: 0, targetAngle: 0, tolerance: 10.0,
          active: false, aligned: false, progress: 0, locked: false
        },
        {
          x: 240, y: 418, width: 140,
          currentInclination: 0, targetAngle: 0, tolerance: 10.0,
          active: false, aligned: false, progress: 0, locked: false
        }
      ],
      // Clogged auger hopper cycling disabled for Level 1 tutorial
      augers: [],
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

  createLevel2() {
    return {
      isTutorial: false,
      timeLimit: 150,
      spawn: { x: 70, y: 110 },
      segments: [
        { x1: 30, y1: 150, x2: 300, y2: 185 },
        { x1: 300, y1: 185, x2: 600, y2: 175 },
        { x1: 600, y1: 175, x2: 870, y2: 255, isSwitchback: true, targetInclination: 17, gradeProgress: 0, graded: false },
        { x1: 560, y1: 295, x2: 645, y2: 295, isSafePad: true },
        { x1: 680, y1: 225, x2: 810, y2: 225 }, // Lane A upper route
        { x1: 870, y1: 325, x2: 500, y2: 385, isSwitchback: true, targetInclination: -9, gradeProgress: 0, graded: false },
        { x1: 500, y1: 385, x2: 150, y2: 430 },
        { x1: 150, y1: 430, x2: 430, y2: 495, isSwitchback: true, targetInclination: 14, gradeProgress: 0, graded: false },
        { x1: 430, y1: 495, x2: 880, y2: 495 }  // Lane B discharge floor
      ],
      bumpers: [
        { x: 905, y: 255, length: 96, angle: 1.28, restitution: 0.96, adjustable: true },
        { x: 120, y: 400, length: 82, angle: 1.05, restitution: 0.94, adjustable: true },
        { x: 480, y: 255, length: 70, angle: 0.45, restitution: 0.92, adjustable: true }
      ],
      // Four Inclinometer Grading Zones with tighter 4.5° tolerance
      arrays: [
        { x: 140, y: 168, width: 110, currentInclination: 0, targetAngle: 0, tolerance: 4.5, active: false, aligned: false, progress: 0, locked: false },
        { x: 410, y: 180, width: 120, currentInclination: 0, targetAngle: 0, tolerance: 4.5, active: false, aligned: false, progress: 0, locked: false },
        { x: 250, y: 415, width: 120, currentInclination: 0, targetAngle: 0, tolerance: 4.5, active: false, aligned: false, progress: 0, locked: false },
        { x: 560, y: 495, width: 120, currentInclination: 0, targetAngle: 0, tolerance: 4.5, active: false, aligned: false, progress: 0, locked: false }
      ],
      // Active Clogged Auger Hoppers
      augers: [
        { x: 690, y: 345, radius: 20, auraRadius: 75, status: "NORMAL", normalDuration: 2.2, warningDuration: 1.6, cloggedDuration: 3.4, recoveryDuration: 1.4, timer: 0 },
        { x: 380, y: 360, radius: 18, auraRadius: 68, status: "WARNING", normalDuration: 2.4, warningDuration: 1.5, cloggedDuration: 3.0, recoveryDuration: 1.5, timer: 0.5 }
      ],
      winds: [
        { x: 510, y: 95, width: 85, height: 110, force: 3.8 }
      ],
      barriers: [
        { x: 620, y: 270, width: 24, height: 70 }
      ],
      gates: [
        { id: "A", x: 780, y: 201, label: "LANE A", completed: false },
        { id: "B", x: 830, y: 471, label: "LANE B", completed: false }
      ]
    };
  },

  getLevel(levelNumber) {
    const builders = [this.createLevel1, this.createLevel2];
    const idx = Math.max(0, Math.min(builders.length - 1, levelNumber - 1));
    return builders[idx].call(this);
  },

  getBumperEndpoints(b) {
    const half = b.length / 2;
    const dx = Math.cos(b.angle) * half;
    const dy = Math.sin(b.angle) * half;
    return { x1: b.x - dx, y1: b.y - dy, x2: b.x + dx, y2: b.y + dy };
  }
};
