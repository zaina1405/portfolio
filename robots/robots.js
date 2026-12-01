// Robot viewer config. One entry per robot.
// `model`: path to a .glb. Leave null to show the built-in placeholder robot.
// `subsystems`: keyed by the node name in the GLB (the sub-assembly name you
// exported from CAD). Matching is case-insensitive and ignores spaces/_/-.
export const robots = {
  frc: {
    name: 'Paperweight',
    team: 'FRC Team 6632',
    season: '2025–2026 · REBUILT',
    model: 'models/paperweight.glb',
    upAxis: 'z',
    // `match` = start of the sub-assembly name in the Onshape export
    subsystems: {
      drivetrain: { match: '6632-26-11000A', label: 'Drivetrain', blurb: 'Swerve drivetrain on 2x1 tube with a belly pan, electronics plate and battery mount.' },
      bumpers:    { match: '6632-26-12000A', label: 'Bumpers',    blurb: 'Team 6632 competition bumpers.' },
      intake:     { match: '6632-26-32000A', label: 'Intake',     blurb: 'Pivoting, chain-driven roller intake that deploys over the bumper.' },
      indexer:    { match: '6632-26-31000A', label: 'Indexer',    blurb: 'Belt-driven compliant and vectored wheels that feed game pieces to the shooter.' },
      hopper:     { match: '6632-26-33000A', label: 'Hopper',     blurb: 'Extending hopper that grows the robot\'s storage once the match starts.' },
      shooter:    { match: '6632-26-20000',  label: 'Shooter',    blurb: 'Kraken X60-powered flywheels with a rack-driven adjustable hood.' },
      climber:    { match: '6632-26-34000A', label: 'Climber',    blurb: 'Constant-force-spring telescoping climber with hook plates, driven by a MAXPlanetary.' }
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
