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
    // Turntables made from real Fusion renders. One ring of frames per camera height, lowest first:
    // spin/<name>/r00-0.webp ... (frames 12 to a sheet). Drag sideways to spin, up/down to tilt between rings.
    // hero rings are 5° apart (72 frames = 5° steps, one ring has 36); subsystem rings are 10° apart.
    spin: { dir: 'spin/', hero: [72, 36, 72, 72, 72, 72, 72, 72, 72], start: 3,
      subs: { drivetrain: 5, intake: 6, indexer: 6, hopper: 6, shooter: 5, climber: 4 } },
    // Mechanisms, taken from the Onshape mates. t=1 is the pose in the CAD; `stowed` is the other end of the mate's limits.
    motions: [
      { key: 'intake', on: 'Deploy intake', off: 'Stow intake', seconds: 1.1,
        parts: [{ match: ['6632-26-32200A'], rotate: { axis: [1, 0, 0], pivot: [0.330, -0.292, 0.224], stowed: -130 } }] },
      { key: 'hopper', on: 'Extend hopper', off: 'Retract hopper', seconds: 1.3,
        parts: [{ match: ['occurrence of Extending Hopper', 'occurrence of L Extending Hopper'], slide: { dir: [0, 1, 0], stowed: 0.3048 } }] }
    ],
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
    team: 'FTC Team 22150 · Northview Robotics',
    season: '2025–2026 · DECODE',
    model: 'models/ornamental.glb',
    upAxis: 'z',
    renders: 'renders/ornamental/',
    hero: 'full.webp',
    spin: { dir: 'spin/', hero: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], start: 6,
      subs: { drivetrain: 6, intake: 6, spindexer: 6, shooter: 6 } },
    intro: 'Our rookie FTC robot, designed and built in one semester. Mecanum base, rubber-band ground intake, a colour-sorting spindexer and an adjustable-hood shooter that scores from anywhere on the field.',
    story: ['drivetrain', 'intake', 'spindexer', 'shooter', 'software', 'iteration'],
    // text from the team's engineering portfolio
    subsystems: {
      drivetrain: { label: 'Drivetrain', specs: ['Mecanum', '435 RPM goBILDA', '3D-printed index plates'], blurb: 'Mecanum so we can strafe and turn while lining up the ground intake, and it resists being pushed better than omni. Backing into game pieces vectored them away from the intake, so we printed index plates that steer them back in.' },
      intake:     { label: 'Intake', specs: ['~1200 RPM', 'Rubber-band rollers', 'HTD belts'], blurb: 'A ground intake from day one, geared up from 435 to about 1200 RPM. Rubber bands on printed hubs stretch at speed and grip the ball better than rollers, and a second set of compliant wheels hands it off to the spindexer.' },
      spindexer:  { label: 'Spindexer', specs: ['6× REV Color Sensor V3', 'PETG noodles', '435 RPM'], blurb: 'Sorts by colour and indexes into the shooter in one mechanism. The thin "noodles" kept breaking and catching in the balls, so we iterated the geometry and reprinted in PETG at higher infill.' },
      shooter:    { label: 'Shooter', specs: ['6000 RPM flywheel', 'Servo-driven hood', 'Rear backspin roller'], blurb: 'An adjustable hood lets us score from different distances. A rear roller and foil-taped hood cut the backspin that bounced balls out, and swappable back blocks made compression quick to tune.' },
      software:   { label: 'Software & sensors', specs: ['Custom sort algorithm', 'AprilTag pose correction', 'Webcam'], blurb: 'Colour sensors track what is in each pod, and our sort algorithm lines up the Motif pattern on its own so the driver can just drive. A webcam reads the Motif and uses AprilTags to correct odometry drift.' }
    },
    // story-only steps that aren't CAD sub-assemblies
    extraSteps: {
      iteration:  { label: 'V1 → V2', specs: ['Flipped intake'], blurb: 'Placeholder: why the team flipped the intake between versions, and what it fixed.' }
    }
  }
};
