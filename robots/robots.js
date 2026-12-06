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
    // Scroll-story page (story.html). Images live in renders/paperweight/.
    // Swap these for Fusion renders: same names, any of .webp/.png/.jpg.
    renders: 'renders/paperweight/',
    hero: 'full.webp',
    // hero turntable: real Fusion renders, one ring of frames per camera height (spin/ring-<name>/000.webp...)
    // drag left/right to spin, up/down to tilt between rings. Subsystem loops: spin/<subsystem>.webm/.mp4
    spin: { dir: 'spin/', rings: [['low', 72], ['mid', 36], ['high', 72]], startRing: 1, startAngle: 0.5 },
    intro: 'Team 6632\'s robot for the 2026 REBUILT season. Swerve base, pivoting roller intake, indexer, flywheel shooter and a telescoping climber.',
    story: ['drivetrain', 'intake', 'indexer', 'hopper', 'shooter', 'climber'],
    // `match` = start of the sub-assembly name in the Onshape export
    subsystems: {
      drivetrain: { match: '6632-26-11000A', img: 'drivetrain.webp', specs: ['Swerve', '2x1 aluminium tube', 'Belly pan'], label: 'Drivetrain', blurb: 'Swerve drivetrain on 2x1 tube with a belly pan, electronics plate and battery mount.' },
      bumpers:    { match: '6632-26-12000A', img: 'bumpers.webp', specs: ['Team 6632'], label: 'Bumpers',    blurb: 'Team 6632 competition bumpers.' },
      intake:     { match: '6632-26-32000A', img: 'intake.webp', specs: ['Pivoting', '#25 chain', 'Over-bumper'], label: 'Intake',     blurb: 'Pivoting, chain-driven roller intake that deploys over the bumper.' },
      indexer:    { match: '6632-26-31000A', img: 'indexer.webp', specs: ['Vectored wheels', 'HTD belts'], label: 'Indexer',    blurb: 'Belt-driven compliant and vectored wheels that feed game pieces to the shooter.' },
      hopper:     { match: '6632-26-33000A', img: 'hopper.webp', specs: ['Extending', 'Polycarbonate'], label: 'Hopper',     blurb: 'Extending hopper that grows the robot\'s storage once the match starts.' },
      shooter:    { match: '6632-26-20000',  img: 'shooter.webp', specs: ['4× Kraken X60', 'Adjustable hood'], label: 'Shooter',    blurb: 'Kraken X60-powered flywheels with a rack-driven adjustable hood.' },
      climber:    { match: '6632-26-34000A', img: 'climber.webp', specs: ['Constant-force springs', 'MAXPlanetary'], label: 'Climber',    blurb: 'Constant-force-spring telescoping climber with hook plates, driven by a MAXPlanetary.' }
    }
  },
  ftc: {
    name: 'Ornamental',
    team: 'FTC Team 22150',
    season: '2025–2026 · DECODE',
    model: null, // e.g. 'models/ornamental.glb'
    // no renders yet: story.html shows placeholders. Set renders/hero/spin like the FRC entry once they exist.
    renders: null,
    intro: 'Team 22150\'s robot for the 2025–2026 DECODE season. Placeholder text: a sentence on what the robot does and what you\'re proudest of.',
    story: ['drivetrain', 'intake', 'elevator', 'climber', 'electronics', 'iteration'],
    subsystems: {
      drivetrain: { label: 'Drivetrain', specs: ['Spec', 'Spec'], blurb: 'Placeholder: drivetrain type, motors, and frame.' },
      intake:     { label: 'Intake',     specs: ['Spec', 'Spec'], blurb: 'Placeholder: how the intake grabs game pieces.' },
      elevator:   { label: 'Lift',       specs: ['Spec', 'Spec'], blurb: 'Placeholder: the lift or arm.' },
      climber:    { label: 'Hang',       specs: ['Spec', 'Spec'], blurb: 'Placeholder: the end-game mechanism.' },
      electronics:{ label: 'Electronics',specs: ['Control Hub'],  blurb: 'Placeholder: Control Hub, wiring and layout.' }
    },
    // story-only steps that aren't CAD sub-assemblies
    extraSteps: {
      iteration:  { label: 'V1 → V2', specs: ['Flipped intake'], blurb: 'Placeholder: why the team flipped the intake between versions, and what it fixed.' }
    }
  }
};
