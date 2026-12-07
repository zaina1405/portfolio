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
    // Auto-plays once on load in `at` order (seconds): deploy, spin up + raise hood, feed, intake.
    motions: [
      { key: 'intake', on: 'Deploy intake', off: 'Stow intake', seconds: 1.1, at: 0.35,
        parts: [{ match: ['6632-26-32200A'], rotate: { axis: [1, 0, 0], pivot: [0.330, -0.292, 0.224], stowed: -130 } }] },
      // the hopper goes out just ahead of the intake so they don't clip
      { key: 'hopper', on: 'Extend hopper', off: 'Retract hopper', seconds: 1.3, at: 0,
        parts: [{ match: ['occurrence of Extending Hopper', 'occurrence of L Extending Hopper'], slide: { dir: [0, 1, 0], stowed: 0.3048 } }] },
      // the hood has no mate in the CAD; it pivots on the bearings at the back of its side plates and is driven by the racks
      // modelled position is the hood at rest; it only tilts up from there (start 1 = as modelled, 0 = raised)
      { key: 'hood', on: 'Lower hood', off: 'Raise hood', seconds: 1.0, start: 1, at: 2.2,
        parts: [{ match: ['6632-26-22000A'], rotate: { axis: [1, 0, 0], pivot: [0, 0.1015, 0.4125], stowed: 15 } },
                // the rack pinions and their shaft turn as the hood moves (10t, 20 DP: ~470 deg over the 15 deg of travel)
                { within: '6632-26-21000A', match: ['occurrence of Spur gear (10 teeth)', 'occurrence of 12" ThunderHex (1575 in)'], rotate: { axis: 'auto', stowed: -470 } }] },
      // spin: degrees per second at full speed; each part turns about its own centre.
      // re matches pulleys, gears and sprockets ("24t ...", lowercase t; belts are "100T ...") and hex shafts.
      // the hood's top rollers are geared to the flywheel: opposite direction, 3:1
      { key: 'shooter', on: 'Spin up shooter', off: 'Stop shooter', spin: 720, at: 2.2, within: '6632-26-21000A',
        parts: [{ match: ['occurrence of 4" Solid Urethane Wheel', 'occurrence of Shooter Flywheel'], re: /^occurrence_of_(\d+t_|12"_ThunderHex_\((?!1575))/, rotate: { axis: 'auto' } },
                { within: '6632-26-22000A', match: ['occurrence of 2" Solid Urethane Wheel'], rotate: { axis: 'auto', rate: -3 } }] },
      { key: 'indexer', on: 'Run indexer', off: 'Stop indexer', spin: 600, at: 3.4,
        parts: [{ within: '6632-26-31000A', match: ['Tube Roller System', 'occurrence of 2" Vectored Intake Wheel', 'occurrence of 2" Compliant Wheel', 'occurrence of 3D-Print Adapter'],
                  re: /^occurrence_of_(\d+t_|12"_ThunderHex|12"_Rounded_Hex)/, rotate: { axis: 'auto' } },
                { within: '6632-26-21000A', match: ['Tube Roller System', 'occurrence of 2.25" Compliant Wheel'], rotate: { axis: 'auto' } }] },
      { key: 'rollers', on: 'Run intake', off: 'Stop intake', spin: 900, at: 4.4,
        parts: [{ within: '6632-26-32200A', match: ['Tube Roller System', 'occurrence of 12" Hex Adapter'], re: /^occurrence_of_\d+t_/, rotate: { axis: 'auto' } }] },
      // climber is modelled retracted; t=0 is the top of its 9.5" travel
      { key: 'climber', on: 'Retract climber', off: 'Extend climber', seconds: 1.4, start: 1, auto: false, within: '6632-26-34000A',
        parts: [{ match: ['occurrence of Tube 1"x1"x12.13"', 'occurrence of Outside Climb Hook Plate', 'occurrence of Inside Climb Hook Plate',
          'occurrence of Wall Climb Hook Spacer', 'occurrence of Middle Climb Hook Spacer', 'Thrifty Telescoping Tube Slider'], slide: { dir: [0, 0, 1], stowed: 0.2413 } }] }
    ],
    recolor: [
      { match: ['occurrence of Rack'], color: '#151517' },
      { match: ['occurrence of Camera Cover', 'occurrence of Backwards Camera Cover', 'occurrence of Camera Mount'], color: '#e8e8ea' }
    ],
    // robot signal light blinks like an enabled robot
    blink: { match: ['occurrence of Robot Signal Light'], color: '#ff7a1a', hz: 1.5 },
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
    model: 'models/ornamental.glb',   // exported from the Fusion assembly (V2: flipped shooter, number plates)
    upAxis: 'z',
    renders: 'renders/ornamental/',
    hero: 'full.webp',
    spin: { dir: 'spin/', hero: [72, 72, 72, 72, 72, 72, 72, 72, 72, 72, 72], start: 6,
      subs: { drivetrain: 6, intake: 6, spindexer: 6, shooter: 6 } },
    // pivots from the Onshape mates (spindexer Revolute 1, hood Revolute 1, -15 to 0 deg); V2 turned the shooter 180 deg
    motions: [
      { key: 'spindexer', on: 'Index spindexer', index: 120, seconds: 0.8, at: 1.2, within: '00_Spindexer',
        parts: [{ match: ['Rotor'], rotate: { axis: [0, 0, -1], pivot: [0, 0.064, 0.058], stowed: 0 } }] },   // counter-clockwise from above
      { key: 'hood', on: 'Lower hood', off: 'Raise hood', seconds: 1.0, within: 'Shooter', start: 1, at: 0,
        parts: [{ match: ['Moving Hood'], rotate: { axis: [-1, 0, 0], pivot: [0, -0.0856, 0.2614], stowed: -15 } },
                // servo gears driving the 319t hood sector: 319/34 x 15 deg, turning the other way
                { match: ['Spin Spur gear (34'], rotate: { axis: 'auto', stowed: -141 } }] },
      { key: 'rollers', on: 'Run intake', off: 'Stop intake', spin: 900, at: 2.2, within: 'Intake Assembly',
        parts: [{ match: ['Intake Spin', 'Spin 24t'], rotate: { axis: [1, 0, 0] } }] },
      { key: 'shooter', on: 'Spin up shooter', off: 'Stop shooter', spin: 720, at: 0, within: 'Shooter',
        parts: [{ match: ['Shooter Spin Flywheel'], rotate: { axis: [1, 0, 0] } },
                { match: ['Shooter Spin Roller'], rotate: { axis: [1, 0, 0], rate: -3 } },
                { match: ['Spin 30t', 'Spin 45t', 'Spin 15t', 'Spin 32Tooth'], rotate: { axis: 'auto' } }] },
      { key: 'drive', on: 'Drive', off: 'Stop driving', spin: 360, at: 3.2, within: 'Drivetrain Assembly',
        parts: [{ match: ['Spin Mecanum', 'Spin 16t', 'Spin 24t', 'Spin Shaft Hub'], rotate: { axis: 'auto' } }] }
    ],
    // finishes keyed by Fusion appearance name, matched to the renders
    finishes: [
      { re: /Phenolic/, color: '#c2611f', opacity: 0.55, metalness: 0, roughness: 0.15 },
      { re: /Opaque\((2,61,210|0,94,184)\)/, color: '#123a8f', metalness: 0.75, roughness: 0.35, envMapIntensity: 1.4 },
      { re: /Anodized|Opaque\((59,97,180|97,122,201)\)/, metalness: 0.75, roughness: 0.3, envMapIntensity: 1.4 },
      { re: /Opaque\(202,209,238\)/, color: '#b8bcc4', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 },
      { re: /Polished|Chrome|Steel|Opaque\((135,140,140|154,165,175|165,158,150|198,193,188|165,165,165)\)/, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.3 },
      { re: /ABS \(White\)|Opaque\((229,234,237|234,234,234|230,230,230)\)/, color: '#eeeeec', metalness: 0, roughness: 0.45 }
    ],
    intro: 'Our rookie FTC robot, designed and built in one semester. Mecanum base, rubber-band ground intake, a colour-sorting spindexer and an adjustable-hood shooter that scores from anywhere on the field.',
    story: ['drivetrain', 'intake', 'spindexer', 'shooter', 'software', 'iteration'],
    // text from the team's engineering portfolio
    subsystems: {
      drivetrain: { label: 'Drivetrain', specs: ['Mecanum', '435 RPM goBILDA', '3D-printed index plates'], blurb: 'Mecanum so we can strafe and turn while lining up the ground intake, and it resists being pushed better than omni. Backing into game pieces vectored them away from the intake, so we printed index plates that steer them back in.' },
      intake:     { label: 'Intake', specs: ['~1200 RPM', 'Rubber-band rollers', 'HTD belts'], blurb: 'A ground intake from day one, geared up from 435 to about 1200 RPM. Rubber bands on printed hubs stretch at speed and grip the ball better than rollers, and a second set of compliant wheels hands it off to the spindexer.' },
      spindexer:  { match: '00_Spindexer', label: 'Spindexer', specs: ['6× REV Color Sensor V3', 'PETG noodles', '435 RPM'], blurb: 'Sorts by colour and indexes into the shooter in one mechanism. The thin "noodles" kept breaking and catching in the balls, so we iterated the geometry and reprinted in PETG at higher infill.' },
      shooter:    { label: 'Shooter', specs: ['6000 RPM flywheel', 'Servo-driven hood', 'Rear backspin roller'], blurb: 'An adjustable hood lets us score from different distances. A rear roller and foil-taped hood cut the backspin that bounced balls out, and swappable back blocks made compression quick to tune.' },
      software:   { label: 'Software & sensors', specs: ['Custom sort algorithm', 'AprilTag pose correction', 'Webcam'], blurb: 'Colour sensors track what is in each pod, and our sort algorithm lines up the Motif pattern on its own so the driver can just drive. A webcam reads the Motif and uses AprilTags to correct odometry drift.' }
    },
    // story-only steps that aren't CAD sub-assemblies
    extraSteps: {
      iteration:  { label: 'V1 → V2', specs: ['Flipped intake'], blurb: 'Placeholder: why the team flipped the intake between versions, and what it fixed.' }
    }
  }
};
