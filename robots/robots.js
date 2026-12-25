// Robot viewer config. One entry per robot.
// `model`: path to a .glb. Leave null to show the built-in placeholder robot.
// `subsystems`: keyed by the node name in the GLB (the sub-assembly name you
// exported from CAD). Matching is case-insensitive and ignores spaces/_/-.
export const robots = {
  frc: {
    name: 'Paperweight',
    awards: ['Humber Finalist', 'Excellence in Engineering Award'],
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
    // hero is a globe: 34 heights from straight below to straight above, 36 frames each; subsystem rings are 10° apart.
    spin: { dir: 'spin/', hero: Array(34).fill(36), start: 22,
      subs: { drivetrain: 5, intake: 6, indexer: 6, hopper: 6, shooter: 5, climber: 4 } },
    // Mechanisms, taken from the Onshape mates. t=1 is the pose in the CAD; `stowed` is the other end of the mate's limits.
    // Auto-plays once on load in `at` order (seconds): deploy, spin up + raise hood, feed, intake.
    motions: [
      // one button for intake + hopper. Deploying, the hopper leads by 0.35 s so they don't clip (out = delay in s);
      // stowing runs the same thing backwards: intake first, hopper 0.15 s later (in = delay)
      { key: 'intake', on: 'Deploy intake', off: 'Stow intake', seconds: 1.1, at: 0, out: 0.35, in: 0,
        parts: [{ match: ['6632-26-32200A'], rotate: { axis: [1, 0, 0], pivot: [0.330, -0.292, 0.224], stowed: -130 } },
                // pivot drive: 44t plate sprockets turn with the arm, #25 chain to 12t sprockets on the jackshaft (44/12),
                // 56t:18t up to the 50t gear, 50t:12t up to the NEO pinion. Each stage flips direction.
                { within: '6632-26-32100A', match: ['occurrence of 44t Aluminum Plate Sprocket', 'occurrence of 12" ThunderHex (0875 in)'], rotate: { axis: [1, 0, 0], stowed: -130 } },
                { within: '6632-26-32100A', match: ['occurrence of 12t Steel Sprocket', 'occurrence of 56t Aluminum Spur Gear', 'occurrence of 12" ThunderHex (26625 in)', 'occurrence of 12" Hex Clamping Shaft Collar'], rotate: { axis: [1, 0, 0], stowed: -477 } },
                { within: '6632-26-32100A', match: ['occurrence of 50t Aluminum Spur Gear', 'occurrence of 18t Aluminum Spur Gear', 'occurrence of 12" ThunderHex (1625 in)'], rotate: { axis: [1, 0, 0], stowed: 1483 } },
                { within: '6632-26-32100A', match: ['occurrence of 12t Steel Spur Gear'], rotate: { axis: [1, 0, 0], stowed: -6180 } }] },
      { key: 'hopper', follows: 'intake', on: 'Extend hopper', off: 'Retract hopper', seconds: 1.3, out: 0, in: 0.15,
        parts: [{ match: ['occurrence of Extending Hopper', 'occurrence of L Extending Hopper'], slide: { dir: [0, 1, 0], stowed: 0.3048 } }] },
      // the hood has no mate in the CAD; it pivots on the bearings at the back of its side plates and is driven by the racks
      // modelled position is the hood at rest; it only tilts up from there (start 1 = as modelled, 0 = raised)
      { key: 'hood', on: 'Lower hood', off: 'Raise hood', seconds: 1.0, start: 1, at: 2.2,
        parts: [{ match: ['6632-26-22000A'], rotate: { axis: [1, 0, 0], pivot: [0, 0.1015, 0.4125], stowed: 15 } },
                // the rack pinions and their shaft turn as the hood moves (10t, 20 DP: ~470 deg over the 15 deg of travel)
                { within: '6632-26-21000A', match: ['occurrence of Spur gear (10 teeth)', 'occurrence of 12" ThunderHex (1575 in)'], rotate: { axis: 'auto', stowed: -470 } },
                // the hood motor's 20t:20t belt drive turns the pinion shaft one-for-one
                { within: '6632-26-21000A', match: ['occurrence of 20t Custom HTD 5mm Pulley', 'occurrence of UltraPlanetary 12in Hex Adapter'], only: [[-0.3, 0.28, 0.25], [-0.19, 0.32, 0.42]], rotate: { axis: [1, 0, 0], stowed: -470 } }] },
      // spin: degrees per second at full speed; each part turns about its own centre.
      // re matches pulleys, gears and sprockets ("24t ...", lowercase t; belts are "100T ...") and hex shafts.
      // the hood's top rollers are geared to the flywheel: opposite direction, 3:1
      { key: 'shooter', on: 'Spin up shooter', off: 'Stop shooter', spin: 720, at: 2.2, within: '6632-26-21000A',
        parts: [{ match: ['occurrence of 4" Solid Urethane Wheel', 'occurrence of Shooter Flywheel'], re: /^occurrence_of_(\d+t_|12"_ThunderHex_\((?!1575))/,
                  skip: [[[-0.3, 0.28, 0.25], [-0.19, 0.32, 0.42]]], rotate: { axis: 'auto' } },
                { within: '6632-26-22000A', match: ['occurrence of 24t Aluminum Pulley', 'occurrence of 36t Pocketed Steel Spur Gear', 'occurrence of 12" ThunderHex (1687 in)'], rotate: { axis: 'auto' } },
                { within: '6632-26-22000A', match: ['occurrence of 2" Solid Urethane Wheel', 'occurrence of 18t Steel Spur Gear', 'occurrence of 12" ThunderHex (16688 in)'], rotate: { axis: 'auto', rate: -2 } }] },
      { key: 'indexer', on: 'Run indexer', off: 'Stop indexer', spin: 600, at: 3.4, auto: false,   // runs when you shoot
        parts: [{ within: '6632-26-31000A', match: ['occurrence of 2" Vectored Intake Wheel', 'occurrence of 2" Compliant Wheel', 'occurrence of 3D-Print Adapter'],
                  re: /^occurrence_of_(\d+t_|12"_ThunderHex|12"_Rounded_Hex)/, rotate: { axis: 'auto' } },
                { within: '6632-26-31000A', match: ['Tube Roller System'], rotate: { axis: 'auto', rate: -1 } },
                { within: '6632-26-21000A', match: ['occurrence of 2.25" Compliant Wheel'], rotate: { axis: 'auto' } },
                { within: '6632-26-21000A', match: ['Tube Roller System'], rotate: { axis: 'auto', rate: -1 } }] },
      { key: 'rollers', on: 'Run intake', off: 'Stop intake', spin: 900, at: 4.4,
        parts: [{ within: '6632-26-32200A', match: ['Tube Roller System', 'occurrence of 12" Hex Adapter'], re: /^occurrence_of_\d+t_/, rotate: { axis: 'auto' } }] },
      // climber is modelled retracted; t=0 is the top of its 9.5" travel
      { key: 'climber', on: 'Retract climber', off: 'Extend climber', seconds: 1.4, start: 1, auto: false, within: '6632-26-34000A',
        parts: [{ match: ['occurrence of Tube 1"x1"x12.13"', 'occurrence of Outside Climb Hook Plate', 'occurrence of Inside Climb Hook Plate',
          'occurrence of Wall Climb Hook Spacer', 'occurrence of Middle Climb Hook Spacer', 'Thrifty Telescoping Tube Slider'], slide: { dir: [0, 0, 1], stowed: 0.2413 } }] }
    ],
    // Fuel (REBUILT's 5.91" yellow foam balls) isn't in the CAD export, so the viewer draws it.
    // Shoot fires the hopper empty at `rate` balls a second: each ball is pulled past the vectoring wheels (via),
    // meets the drum at entryAt degrees round its axis (y,z), rides it under the hood and leaves where the hood
    // rollers (exitAt) are, so the hood angle changes the shot. With the hopper empty the same button reads Intake fuel:
    // it deploys the intake and runs it until the hopper is full. The indexer only runs while shooting.
    // autoLoad: seconds after the start-up sequence ends to intake a hopper of fuel by itself (leave out to wait for a click).
    fuel: { radius: 0.075, color: '#f3c80f', rate: 18, start: 0, autoLoad: 1, shooter: 'shooter', indexer: 'indexer',
      on: 'Shoot fuel', off: 'Stop shooting', load: 'Intake fuel', loadingLabel: 'Intaking fuel…',
      hopper: { x: [-0.225, -0.075, 0.075, 0.225], y: [-0.14, -0.29], z: [0.275, 0.425], yRides: [-0.44, -0.59], rides: 'occurrence of Extending Hopper Back Plate' },
      shoot: { axis: [0.1015, 0.4125], R: 0.12, entryAt: -30, via: [-0.03, 0.29], lanes: [-0.075, 0, 0.075], exitAt: 'occurrence of 2" Solid Urethane Wheel',
        travel: 0.12, arc: 0.07, flight: 1.0, speed: 4.5, gravity: 4 },
      intake: { deploy: 'intake', rollers: 'rollers', rate: 7, halfWidth: 0.26, from: -1.05, mouth: -0.7, over: [-0.55, 0.4], roll: 0.55, lift: 0.22, drop: 0.3 } },
    recolor: [
      { match: ['occurrence of Rack'], color: '#151517' },
      { match: ['occurrence of Camera Cover', 'occurrence of Backwards Camera Cover', 'occurrence of Camera Mount'], color: '#e8e8ea' }
    ],
    // robot signal light blinks like an enabled robot
    blink: { match: ['occurrence of Robot Signal Light'], color: '#ff7a1a', hz: 1.5 },
    intro: "Team 6632's competition robot for the 2026 FRC season, REBUILT. Our first time doing swerve, custom gearboxes, an all-brushless robot and machining our own parts.",
    story: ['drivetrain', 'intake', 'indexer', 'hopper', 'shooter', 'climber', 'manufacturing', 'electrical', 'software'],
    // Optional extras on the story page (story.html). Media paths are relative to `renders` unless they start with / or ../
    //   heroVideo: { video: ['clip.webm', 'clip.mp4'], poster: 'clip.jpg', dim: 0.6 }   looping video behind the hero turntable
    //   on any step: video: 'clip.mp4' (+ poster)                                         a looping clip instead of the still
    //   on any step: tabs: [...]                                                           a switch under the text, see intake, manufacturing and software
    //     each tab: { tag, main?, spin?, img?, video?, heading?, blurb? }. main: true shows the step's own render/turntable.
    //     spin: { name, rings } is a second turntable from renders/.../spin/<name>/. Flipping between two keeps the angle.
    //     Tabs with no spin/img/video show a "Render coming soon" card. tabStart picks the tab shown first.
    // `match` = start of the sub-assembly name in the Onshape export
    subsystems: {
      drivetrain: { match: '6632-26-11000A', img: 'drivetrain.webp', label: 'Drivetrain', blurb: "Swerve this year, and our first time running it. Thrifty Swerve modules with NEO Vortexes on drive and NEO 1.1s on azimuth. I picked a 6.75:1 ratio, which gets us about 15 ft/s while keeping enough torque that we don't get pushed around. The belly pan and brain pan are laser-cut 5000-series aluminium, pocketed very aggressively to save weight, on a frame of 2x1 punched aluminium tube." },
      bumpers:    { match: '6632-26-12000A', img: 'bumpers.webp', label: 'Bumpers',    blurb: 'Team 6632 competition bumpers.' },
      intake:     { match: '6632-26-32000A', img: 'intake.webp', label: 'Intake',     blurb: "A slapdown intake, mostly for durability and partly because it's simple. It sticks out of the robot, so it's the first thing everyone else hits. That's why it's polycarbonate, which takes impacts instead of bending. The rollers are our custom dead-axle rollers (more on those in the indexer) wrapped in grip tape with 1/2\" of compression, all run by a single Falcon 500. The pivot is chain and sprocket on a jackshaft, driven by a NEO 1.1 through a custom 3:1 gearbox." ,
        // V1 had a bottom kicker roller; V2 is what we ran. Both are turntables rendered from the same angles
        tabStart: 1, tabsLabel: 'Intake version',
        tabs: [
          { tag: 'V1', spin: { name: 'intake-v1', rings: 6 }, heading: 'Intake V1',
            blurb: "Our version 1 intake featured a powered kicker roller on the bottom. It worked really well, but some parts got damaged after field sessions and our first competition, so we decided to improve it. For V2 we removed the kicker roller and moved the motor closer to the pivot, so there's less inertia when the intake swings out. The new intake is lighter, and the motor is less stressed because it has fewer rollers to spin." },
          { tag: 'V2', main: true }
        ] },
      indexer:    { match: '6632-26-31000A', img: 'indexer.webp', label: 'Indexer',    blurb: "The shooter could fire really fast, so the indexer had to keep up. It's a conveyor of rollers that shoves balls toward the shooter, with two passive wedges and a row of vectoring wheels that line them up for the 2.5-ball-wide drum. It uses the same custom dead-axle rollers as the intake, on thinner polycarb tube, wrapped in hockey tape for grip. Zip ties stir the balls up so they don't just sit there hamster-wheeling. One Falcon 500 runs the whole thing through PAHT-CF pulleys and HTD5 belts." },
      hopper:     { match: '6632-26-33000A', img: 'hopper.webp', label: 'Hopper',     blurb: "Holding a lot of balls mattered from day one, but we also wanted to fit under the trench, so the storage had to grow out of the robot instead of up. The hopper is polycarbonate with a net on top so game pieces don't go flying. To keep it simple there's no motor. The intake pushes it out at the start of the match, and those weird cutouts on the side are a linkage we designed so it gets pulled back in with the intake." },
      shooter:    { match: '6632-26-20000', img: 'shooter.webp', label: 'Shooter',    blurb: "This was our robot's specialty: a drum shooter as wide as 2.5 game pieces. Four Kraken X60s drive the drum 1:1, so it spins up really fast and doesn't lose RPM when we shoot quickly, and flywheel weights add momentum. An adjustable hood changes the ball's trajectory. It's moved by a NEO 550 through a 1500:1 reduction (yes, fifteen hundred). Rollers at the back of the hood spin the opposite way to kill the backspin that used to send balls flying out." },
      climber:    { match: '6632-26-34000A', img: 'climber.webp', label: 'Climber',    blurb: "Fully custom L1 hang that hangs off the side of the tower. The climber hook is machined out of steel plates and uses a telescoping tube powered by a NEO Vortex on a 100:1 MAXPlanetary with a 1:1 brake cartridge." },
    },
    // story-only steps that aren't CAD sub-assemblies
    extraSteps: {
      // still renders you flip between, one tab per topic; img: 'mfg-gearbox.webp' etc., or video: 'clip.mp4'
      manufacturing: { label: 'Manufacturing', tabsLabel: 'Manufacturing topic',
        tabs: [
          // see-through clips: video (webm with alpha), safari (animated webp), poster (still for people with animations off)
          { tag: 'Fabrication', video: 'mfg-laser-cutting.webm', safari: 'mfg-laser-cutting-safari.webp', poster: 'mfg-laser-cutting-still.webp',
            alt: 'Animation of the belly pan and shooter side plate being laser cut from aluminum', heading: 'Fabrication',
            blurb: 'This year we were fortunate enough to be able to laser cut our plates because of a sponsor. Other than basic tools and milling, our entire robot was laser cut out of 5000 series aluminum plates.' },
          { tag: '3D printing', video: 'mfg-3d-printing.webm', safari: 'mfg-3d-printing-safari.webp', poster: 'mfg-3d-printing-still.webp', alt: 'Nine belt pulleys being 3D printed in black filament', heading: '3D printing', blurb: 'Placeholder: the PAHT-CF pulleys and other printed parts, which materials went where and why.' },
          { tag: 'Stub rollers', img: 'mfg-stub-roller.webp', alt: 'Cross-section of a custom stub roller: printed hub, bearings and a dead axle bolted at both ends', heading: 'Stub rollers', blurb: 'Off the shelf stub rollers would cost hundreds, so we made our own for cheaper, allowing us to invest more into the things that matter most (4 Krakens lol).' },
          { tag: 'Gearboxes', img: 'mfg-gearbox.webp', alt: 'Render of a custom gearbox: motor, spur gears and hex shaft between pocketed plates', heading: 'Gearboxes', blurb: 'This year for some parts of the robot we used custom designed speed reducers for cost savings and better packaging.' }
        ] },
      // the same switch for the code: one tab per feature, each with its own clip (video: 'sw-shooter-map.mp4')
      software: { label: 'Software', tabsLabel: 'Software feature',
        tabs: [
          { soon: 'Video coming soon', tag: 'Shooter map', heading: 'Shooter map', blurb: 'Placeholder: distance to hood angle and flywheel RPM lookup, how it was tuned, how it held up in matches.' },
          { soon: 'Video coming soon', tag: 'X-lock', heading: 'Wheel X-lock', blurb: "Placeholder: swerve modules turn into an X so the robot can't be pushed while shooting." },
          { soon: 'Video coming soon', tag: 'Vision', heading: 'Vision odometry', blurb: 'Placeholder: cameras read AprilTags and correct where the robot thinks it is on the field.' },
          { soon: 'Video coming soon', tag: 'Homing', heading: 'Subsystem homing', blurb: 'Placeholder: how the hood, intake and climber find their zero on startup so positions stay right all match.' },
          { soon: 'Video coming soon', tag: 'LEDs', heading: 'Indicator LEDs', blurb: "Placeholder: LED colours that show the robot's state (has fuel, aligned, shooter at speed) to the drivers." }
        ] },
      electrical: { label: 'Electrical', blurb: 'Placeholder: wiring layout, the electronics board, CAN bus, how we kept it serviceable between matches.' }
    }
  },
  ftc: {
    name: 'Ornamental',
    awards: ['Design Award'],
    team: 'FTC Team 22150 · Northview Robotics',
    season: '2025–2026 · DECODE',
    model: 'models/ornamental.glb',   // exported from the Fusion assembly (V2: flipped shooter, number plates)
    upAxis: 'z',
    renders: 'renders/ornamental/',
    hero: 'full.webp',
    // hero heights 0-50° (no 20°); two rings only got one pass so they have 36 frames
    spin: { dir: 'spin/', hero: [72, 36, 72, 36, 72, 72, 72, 72, 72, 72], start: 5,
      subs: { drivetrain: 6, intake: 6, spindexer: 6, shooter: 6 } },
    // pivots from the Onshape mates (spindexer Revolute 1, hood Revolute 1, -15 to 0 deg); V2 turned the shooter 180 deg
    motions: [
      // rest -12: the CAD has a ball sitting inside the locked transfer arm; 12 degrees on it sits just past the arm, ready to shoot
      { key: 'spindexer', on: 'Cycle', index: 120, rest: -12, seconds: 0.8, at: 1.2, within: '00_Spindexer',
        parts: [{ match: ['Rotor'], rotate: { axis: [0, 0, -1], pivot: [0, 0.064, 0.058], stowed: 0 } }] },   // Cycle: clockwise from above
      { key: 'hood', on: 'Lower hood', off: 'Raise hood', seconds: 1.0, within: 'Shooter', start: 1, at: 0,
        parts: [{ match: ['Moving Hood'], rotate: { axis: [-1, 0, 0], pivot: [0, -0.0856, 0.2614], stowed: -15 } },
                // servo gears driving the 319t hood sector: 319/34 x 15 deg, turning the other way
                { match: ['Spin Spur gear (34'], rotate: { axis: 'auto', stowed: -141 } }] },
      { key: 'rollers', on: 'Run intake', off: 'Stop intake', spin: 900, at: 2.2, within: 'Intake Assembly',
        parts: [{ match: ['Intake Spin', 'Spin 24t'], rotate: { axis: [1, 0, 0] } }] },
      { key: 'shooter', on: 'Spin up shooter', off: 'Stop shooter', spin: 720, at: 0, within: 'Shooter',
        parts: [{ match: ['Shooter Spin Flywheel'], rotate: { axis: [1, 0, 0] } },
                // the bolts through the flywheel hub are exported with the static shooter, so cut them out by position
                { within: 'Shooter <1>', carve: { mesh: /^Chrome$/, box: [[-0.06, -0.126, 0.22], [0.06, -0.046, 0.30]] }, rotate: { axis: [1, 0, 0], pivot: [0, -0.086, 0.26] } },
                { match: ['Shooter Spin Roller'], rotate: { axis: [1, 0, 0], rate: -3 } },
                { match: ['Spin 30t', 'Spin 45t', 'Spin 15t', 'Spin 32Tooth'], rotate: { axis: 'auto' } }] },
      { key: 'drive', on: 'Drive', off: 'Stop driving', spin: 360, at: 3.2, within: 'Drivetrain Assembly',
        parts: [{ match: ['Spin Mecanum', 'Spin 16t', 'Spin 24t', 'Spin Shaft Hub'], rotate: { axis: 'auto' } }] }
    ],
    // Shoot button (no physics): the ball at `feed` rises to `entry`, rides round the flywheel (axis at y,z = `axis`)
    // and leaves where the hood's rear roller (`exitAt`) is, so raising the hood changes the shot. Times in seconds.
    shoot: { within: 'Rotor', balls: /^Opaque\((145,7,255|0,192,0)\)/, cycle: 'spindexer', flywheel: 'shooter',
      on: 'Shoot', reload: 'Intake balls', loading: 'Sorting…', shootSeconds: 0.3, feed: [-0.0503, 0.0018], entry: [0.03, -0.0185, 0.18], axis: [-0.086, 0.26],
      exitAt: 'Shooter Spin Roller', ride: 0.3, lift: 0.35, arc: 0.2, flight: 1.3, speed: 2.4, gravity: 2.5,
      // Cycle turns the spindexer one way and the transfer arm folds back to let balls past; Shoot turns it the other way
      // (shootTurn) and the arm locks, so the ball rides up it (to rampAt degrees round the spindexer, rising rampRise) into the flywheel
      // once all three are fired, Shoot reads Intake balls: the intake rolls a ball into the pod facing it (at, CAD x,y),
      // then the spindexer cycles the next empty pod round, three times. Mashing Shoot fires the next ones as fast as it turns (shootSeconds)
      intake: { rollers: 'rollers', at: [-0.0503, 0.0018, 0], from: -0.5, mouth: -0.2, roll: 0.55, lift: 0.4 },
      shootTurn: -120, rampAt: 312, rampRise: 0.05, pivot: [0, 0.064, 0.1236], podRadius: 0.08, radius: 0.0635,
      flap: { within: '00_Spindexer', mesh: /^Opaque\(230,230,230\)/, box: [[0.04, -0.04, 0.11], [0.09, 0, 0.22]],
              hinge: [0.0655, -0.022, 0.205], axis: [-0.6, 0.8, 0], max: 90 } },
    // the intake roller's dead axle pin is exported as part of the spinning roller; keep it still
    // and the flywheel's hex shaft is exported with the flywheel, so keep it still
    still: [{ within: 'Shooter Spin Flywheel', mesh: /^Chrome$/, box: [[-0.12, -0.093, 0.253], [0.12, -0.079, 0.269]] },
            { within: 'Intake Spin A', mesh: /^Chrome$/, box: [[0.225, -0.2, 0.14], [0.25, -0.17, 0.17]] }],
    // finishes keyed by Fusion appearance name, matched to the renders
    finishes: [
      { re: /Phenolic/, color: '#c2611f', opacity: 0.55, metalness: 0, roughness: 0.15 },
      { re: /Opaque\((2,61,210|0,94,184)\)/, color: '#123a8f', metalness: 0.75, roughness: 0.35, envMapIntensity: 1.4 },
      { re: /Anodized|Opaque\((59,97,180|97,122,201)\)/, metalness: 0.75, roughness: 0.3, envMapIntensity: 1.4 },
      { re: /Opaque\(202,209,238\)/, color: '#b8bcc4', metalness: 0.85, roughness: 0.3, envMapIntensity: 1.3 },
      { re: /Polished|Chrome|Steel|Opaque\((135,140,140|154,165,175|165,158,150|198,193,188|165,165,165)\)/, metalness: 0.9, roughness: 0.25, envMapIntensity: 1.3 },
      { re: /ABS \(White\)|Opaque\((229,234,237|234,234,234|230,230,230|255,255,255)\)/, color: '#eeeeec', metalness: 0, roughness: 0.45 },
      { re: /Opaque\(157,207,237\)/, color: '#9dcfed', metalness: 0, roughness: 0.45 }
    ],
    intro: 'Our rookie FTC robot, designed and built in one semester. Mecanum base, rubber-band ground intake, a colour-sorting spindexer and an adjustable-hood shooter that scores from anywhere on the field.',
    story: ['drivetrain', 'intake', 'spindexer', 'shooter', 'manufacturing', 'software', 'iteration'],
    // text from the team's engineering portfolio
    subsystems: {
      drivetrain: { label: 'Drivetrain', blurb: 'Mecanum so we can strafe and turn while lining up the ground intake, and it resists being pushed better than omni. Backing into game pieces vectored them away from the intake, so we printed index plates that steer them back in.' },
      intake:     { label: 'Intake', blurb: 'A ground intake from day one, geared up from 435 to about 1200 RPM. Rubber bands on printed hubs stretch at speed and grip the ball better than rollers, and a second set of compliant wheels hands it off to the spindexer.' },
      spindexer:  { match: '00_Spindexer', label: 'Spindexer', blurb: 'Sorts by colour and indexes into the shooter in one mechanism. The thin "noodles" kept breaking and catching in the balls, so we iterated the geometry and reprinted in PETG at higher infill.' },
      shooter:    { label: 'Shooter', blurb: 'An adjustable hood lets us score from different distances. A rear roller and foil-taped hood cut the backspin that bounced balls out, and swappable back blocks made compression quick to tune.' },
    },
    // story-only steps that aren't CAD sub-assemblies
    extraSteps: {
      manufacturing: { label: 'Manufacturing', blurb: 'Placeholder: everything on Ornamental is either 3D printed or COTS parts cut by hand. What we printed, in what materials, and how we cut and fit the rest.' },
      // Odometry and Sort: write these up, and add a clip per tab (video: 'sw-odometry.mp4')
      software: { label: 'Software', tabsLabel: 'Software feature',
        tabs: [
          { soon: 'Video coming soon', tag: 'Odometry', heading: 'Odometry', blurb: 'Placeholder: how the robot tracks where it is, and how the webcam reads AprilTags to correct odometry drift.' },
          { soon: 'Video coming soon', tag: 'Sort', heading: 'Sort', blurb: 'Placeholder: colour sensors track what is in each pod, and the sort algorithm lines up the Motif pattern on its own so the driver can just drive.' }
        ] },
      iteration:  { label: 'V1 → V2', blurb: 'Placeholder: why the team flipped the intake between versions, and what it fixed.' }
    }
  }
};
