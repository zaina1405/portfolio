// Robot viewer config. One entry per robot.
// `model`: path to a .glb. Leave null to show the built-in placeholder robot.
// `subsystems`: keyed by the node name in the GLB (the sub-assembly name you
// exported from CAD). Matching is case-insensitive and ignores spaces/_/-.
export const robots = {
  frc: {
    name: 'Paperweight',
    team: 'FRC Team 6632',
    season: '2025–2026 · REBUILT',
    model: null, // e.g. 'models/paperweight.glb'
    subsystems: {
      drivetrain: { label: 'Drivetrain', blurb: 'Describe the drivetrain: type, gearing, what you built.' },
      intake:     { label: 'Intake',     blurb: 'How game pieces get picked up, and your part in it.' },
      elevator:   { label: 'Elevator',   blurb: 'Lift design, rigging, and the problems you solved.' },
      climber:    { label: 'Climber',    blurb: 'End-game mechanism and how it was tuned.' },
      electronics:{ label: 'Electronics',blurb: 'Wiring, controllers, and layout.' }
    }
  },
  ftc: {
    name: 'Ornamental',
    team: 'FTC Team 22150',
    season: '2025 · DECODE',
    model: null, // e.g. 'models/ornamental.glb'
    subsystems: {
      drivetrain: { label: 'Drivetrain', blurb: 'Mecanum or tank, motors, and frame.' },
      intake:     { label: 'Intake',     blurb: 'Describe the intake.' },
      elevator:   { label: 'Lift',       blurb: 'Describe the lift / arm.' },
      climber:    { label: 'Hang',       blurb: 'Describe the end-game mechanism.' },
      electronics:{ label: 'Electronics',blurb: 'Control Hub, wiring, and layout.' }
    }
  }
};
