// Lab Targets, Arcade Tools, Dummy Customizer Options, and Leaderboard Records

export const TARGETS = [
  {
    id: 'mr-glitch',
    code: 'TGT-01',
    name: 'MR. GLITCH',
    subtitle: 'Crash-Test Ragdoll Dummy',
    accent: '#CCFF00',
    secondary: '#FF4D00',
    description:
      'High-visibility crash-test dummy engineered with articulated coil joints, quadrant decals, and an unbreakable spring-back attitude.',
    stats: {
      impactForce: 78,
      splatterRadius: 84,
      boingFactor: 96,
      chaosRating: 92,
    },
    quips: [
      'TIS BUT A SCRATCH!',
      'MY PIXELS ARE DIZZY!',
      'CRASH TEST PASSED?',
      'WHO NEEDS ALIGNMENT?!',
      'BOING LEVEL: MAXIMUM!',
      'STILL SMILING UNDER THE VISOR!',
    ],
  },
  {
    id: 'zorgon',
    code: 'TGT-02',
    name: 'ZORGON',
    subtitle: 'Bass-Boosted Space Alien Mascot',
    accent: '#00F0FF',
    secondary: '#CCFF00',
    description:
      'Squishy neon intergalactic mascot wearing oversized cyber headphones. Vibrates at 140 BPM whenever bonked with foam hardware.',
    stats: {
      impactForce: 72,
      splatterRadius: 94,
      boingFactor: 99,
      chaosRating: 88,
    },
    quips: [
      'BEEP BOOP OW!!',
      'MY BASS DROP WAS RUINED!',
      'TAKE ME TO YOUR CHILLER!',
      'ANTENNA RECEPTION: 0%!',
      'SQUISHY LEVEL CRITICAL!',
      'NICE AIM, EARTHLING!',
    ],
  },
  {
    id: '404-bot',
    code: 'TGT-03',
    name: '404 BOT',
    subtitle: 'Grumpy Retro CRT Monitor Robot',
    accent: '#FF4D00',
    secondary: '#00F0FF',
    description:
      'Vintage cathode-ray chassis powered by pure Monday frustration. Flashes pixel error faces and degauss ripples upon kinetic contact.',
    stats: {
      impactForce: 92,
      splatterRadius: 79,
      boingFactor: 68,
      chaosRating: 95,
    },
    quips: [
      'ERROR 404: DIGNITY NOT FOUND',
      'REBOOTING SARCASM MODULE...',
      'CRT DEGAUSSING COMPLETE!',
      'WHO UNPLUGGED MY COFFEE?!',
      'BSOD INCOMING: B-BONK!',
      'PIXEL SHIFT DETECTED!',
    ],
  },
  {
    id: 'heavy-bag',
    code: 'TGT-04',
    name: 'HEAVY BAG',
    subtitle: 'Industrial Cyber Kevlar Punching Bag',
    accent: '#FF4D00',
    secondary: '#CCFF00',
    description:
      'Reinforced matte-steel hanging bag studded with LED impact telemetry rings. Built for relentless combo chains and heavy torque.',
    stats: {
      impactForce: 99,
      splatterRadius: 88,
      boingFactor: 74,
      chaosRating: 90,
    },
    quips: [
      'IMPACT SENSOR OVERLOAD!',
      'IS THAT ALL YOU GOT?!',
      'KEVLAR TEMPERATURE RISING!',
      'KINETIC ENERGY ABSORBED!',
      'CHAIN MOUNT VIBRATING!',
      'NEW PEAK G-FORCE LOGGED!',
    ],
  },
];

export const TOOLS = [
  {
    id: 'glove',
    key: '1',
    code: 'WPN-01',
    name: 'TURBO GLOVE',
    fullName: 'Giant Spring Boxing Glove',
    accent: '#FF4D00',
    basePoints: 180,
    damage: 14,
    calloutWords: ['POW!', 'SMASH!', 'WHAM!', 'CRIT!'],
    description:
      'Telescoping pneumatic coil piston capped with an oversized foam-core arcade boxing glove. Delivers massive angular torque and screen shake.',
    stats: {
      impactForce: 98,
      splatterRadius: 42,
      boingFactor: 91,
      chaosRating: 89,
    },
  },
  {
    id: 'paintball',
    key: '2',
    code: 'WPN-02',
    name: 'PAINT BLASTER',
    fullName: 'Neon Paintball Blaster',
    accent: '#00F0FF',
    basePoints: 140,
    damage: 9,
    calloutWords: ['SPLAT!', 'SPLASH!', 'DRIP!', 'NEON!'],
    description:
      'High-velocity pressurized blaster firing hyper-gloss neon pigment spheres that burst on contact and drip down the target silhouette.',
    stats: {
      impactForce: 64,
      splatterRadius: 99,
      boingFactor: 56,
      chaosRating: 94,
    },
  },
  {
    id: 'hammer',
    key: '3',
    code: 'WPN-03',
    name: 'FOAM HAMMER',
    fullName: 'Squeaky Foam Hammer',
    accent: '#CCFF00',
    basePoints: 210,
    damage: 16,
    calloutWords: ['BONK!', 'SQUEAK!', 'SQUASH!', 'BOING!'],
    description:
      'Comically huge high-density urethane mallet with internal squeaker valve. Flattens targets on impact before elastic spring rebound.',
    stats: {
      impactForce: 90,
      splatterRadius: 68,
      boingFactor: 100,
      chaosRating: 96,
    },
  },
  {
    id: 'confetti',
    key: '4',
    code: 'WPN-04',
    name: 'CONFETTI CANNON',
    fullName: 'Laser Confetti Cannon',
    accent: '#FF00AA',
    basePoints: 320,
    damage: 28,
    calloutWords: ['VAPORIZED!', 'KABOOM!', 'GLITTER!', 'SHATTER!'],
    description:
      'Prismatic photon emitter that detonates targets into 10,000 swirling cyber-confetti particles—ready for reverse-time reassembly.',
    stats: {
      impactForce: 85,
      splatterRadius: 100,
      boingFactor: 82,
      chaosRating: 100,
    },
  },
];

export const HEADGEAR_OPTIONS = [
  { id: 'none', label: 'None', code: 'HD-00' },
  { id: 'beanie', label: 'Propeller Beanie', code: 'HD-01' },
  { id: 'tinfoil', label: 'Tin Foil Hat', code: 'HD-02' },
  { id: 'crown', label: 'Crown of Chaos', code: 'HD-03' },
];

export const EYEWEAR_OPTIONS = [
  { id: 'visor', label: 'Crash Visor', code: 'EW-01' },
  { id: 'sunglasses', label: 'Pixel Thug Sunglasses', code: 'EW-02' },
  { id: 'googly', label: 'Giant Googly Eyes', code: 'EW-03' },
];

export const STICKER_OPTIONS = [
  { id: 'CRASH TEST', label: 'CRASH TEST', code: 'ST-01' },
  { id: 'I HATE MONDAYS', label: 'I HATE MONDAYS', code: 'ST-02' },
  { id: '404 BRAIN NOT FOUND', label: '404 BRAIN NOT FOUND', code: 'ST-03' },
  { id: 'FRAGILE', label: 'FRAGILE', code: 'ST-04' },
];

export const FICTIONAL_LEADERBOARD = [
  { id: 'npc-1', handle: 'STRESS_MONSTER_99', score: 48500, combo: 10, tool: 'CONFETTI CANNON' },
  { id: 'npc-2', handle: 'CAFFEINE_COMPILER', score: 36200, combo: 10, tool: 'FOAM HAMMER' },
  { id: 'npc-3', handle: 'MONDAY_SURVIVOR', score: 24800, combo: 5, tool: 'TURBO GLOVE' },
  { id: 'npc-4', handle: 'PIXEL_WRANGLER', score: 15400, combo: 5, tool: 'PAINT BLASTER' },
  { id: 'npc-5', handle: 'KERNEL_PANIC_KID', score: 8200, combo: 2, tool: 'TURBO GLOVE' },
];
