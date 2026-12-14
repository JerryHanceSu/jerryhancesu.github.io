import type { Animation } from '@/components/scene-canvas'
import type { Brick, Color } from '@/lib/scene-renderer'

type Vec = [number, number, number]

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
const easeInOut = (x: number) => {
  const t = clamp(x)
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}
const normalize = ([x, y, z]: Vec): Vec => {
  const length = Math.hypot(x, y, z)
  return [x / length, y / length, z / length]
}
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

/** 0 → 1 → 0 over one step, with soft edges. */
const envelope = (local: number, length: number, fade = 0.45) =>
  smooth(local / fade) * (1 - smooth((local - (length - fade)) / fade))

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* Hierarchical moieties, as toy bricks: a few kinds of brick (moieties) snap
   into molecules, and the molecules come together as a formulation. */
const BRICK_HEIGHT = 1.2
const PLATE_HEIGHT = 0.4
const BRICKS_CYCLE = 11.5

/** Each brick: where it floats loose, and where it sits once built. */
const pieces: {
  color: Color
  w: number
  loose: Vec
  built: Vec
  molecule: number
  layer: number
}[] = [
  { color: 'navy', w: 4, loose: [-5, 0.3, -2.8], built: [-5, 0, -1] },
  { color: 'sky', w: 2, loose: [-5, 0.9, 0.9], built: [-5, 1, -1] },
  { color: 'amber', w: 2, loose: [0.33, 0.8, 0.9], built: [-5, 2, -1] },
  { color: 'blue', w: 2, loose: [3, 0.5, -2.8], built: [0, 0, -1] },
  { color: 'sky', w: 2, loose: [0, 1, -2.8], built: [0, 1, -1] },
  { color: 'teal', w: 2, loose: [-2.33, 0.3, 0.9], built: [3, 0, -1] },
  { color: 'amber', w: 2, loose: [3, 0.3, 0.9], built: [3, 1, -1] },
].map((piece, index) => ({
  ...piece,
  color: piece.color as Color,
  loose: piece.loose as Vec,
  built: [piece.built[0], piece.built[1] * BRICK_HEIGHT, piece.built[2]] as Vec,
  molecule: index < 3 ? 0 : index < 5 ? 1 : 2,
  layer: piece.built[1],
}))

export const bricksAnimation: Animation = {
  levels: ['moieties', 'molecules', 'formulation'],
  still: 7.4,
  frame(t, tilt) {
    const c = t % BRICKS_CYCLE
    const leaving = c >= 9.6
    // Molecules hover, then drop onto the plate as one formulation.
    const dropped = leaving
      ? 1 - smooth((c - 9.6) / 0.4)
      : clamp((c - 5.7) / 0.45) ** 2
    const plate = leaving
      ? 1 - smooth((c - 9.6) / 0.5)
      : smooth((c - 5.2) / 0.6)
    const bricks: Brick[] = pieces.map((piece, index) => {
      const delay = piece.layer * 0.3 + piece.molecule * 0.12
      const built = leaving
        ? 1 - easeInOut((c - 9.9 - (2 - piece.layer) * 0.15) / 0.9)
        : easeInOut((c - 2.1 - delay) / 0.9)
      const hover =
        (1 - dropped) * (0.9 + 0.1 * Math.sin(t * 1.5 + piece.molecule * 2.1))
      const bob = 0.14 * Math.sin(t * 1.2 + index * 1.7)
      const at = (axis: number) =>
        piece.loose[axis] + (piece.built[axis] - piece.loose[axis]) * built
      return {
        x: at(0),
        y:
          at(1) +
          bob * (1 - built) +
          hover * built +
          1.3 * Math.sin(Math.PI * built),
        z: at(2),
        w: piece.w,
        h: BRICK_HEIGHT,
        d: 2,
        color: piece.color,
      }
    })
    if (plate > 0.01) {
      bricks.push({
        x: -5,
        y: -PLATE_HEIGHT - (1 - plate) * 0.9,
        z: -2,
        w: 10,
        h: PLATE_HEIGHT,
        d: 4,
        color: 'neutral',
        alpha: plate,
      })
    }
    return {
      scene: {
        kind: 'bricks',
        bricks,
        // Framed to leave the lower left corner free for the step label.
        center: [0, 0.9, 0],
        halfWidth: 6.1,
        halfHeight: 5.35,
        yaw: 0.5 + 0.22 * Math.sin(t * 0.3) + tilt.yaw,
        pitch: 0.5 + tilt.pitch,
      },
      level: c < 2.7 || c >= 10.2 ? 0 : c < 5.9 ? 1 : 2,
    }
  },
}

/* Open Electrolyte Databank: scattered records settle into a standardized,
   organized space. */
const CLUSTER_COLORS: Color[] = ['navy', 'blue', 'sky', 'ice', 'teal', 'amber']
const DATABANK_CYCLE = 11

const cloud = (() => {
  const count = 340
  const clusters = CLUSTER_COLORS.length
  const rand = random(7)
  const gauss = () =>
    Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand())
  const raw = new Float32Array(count * 3)
  const organized = new Float32Array(count * 3)
  const colors: Color[] = []
  const delays = new Float32Array(count)
  const wobble = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const k = i % clusters
    const angle = (k / clusters) * Math.PI * 1.7
    organized[i * 3] = 5.8 * Math.cos(angle) + gauss() * 0.8
    organized[i * 3 + 1] = (k - 2.5) * 1.4 + gauss() * 0.55
    organized[i * 3 + 2] = 5.8 * Math.sin(angle) + gauss() * 0.8
    let x, y, z
    do {
      x = rand() * 2 - 1
      y = rand() * 2 - 1
      z = rand() * 2 - 1
    } while (x * x + y * y + z * z > 1)
    raw[i * 3] = x * 7
    raw[i * 3 + 1] = y * 6
    raw[i * 3 + 2] = z * 7
    colors.push(CLUSTER_COLORS[k])
    delays[i] = rand()
    wobble[i] = rand() * Math.PI * 2
  }
  const neighbors = (q: number, n: number) =>
    Array.from({ length: count }, (_, i) => i)
      .filter((i) => i !== q)
      .sort((a, b) => {
        const d = (i: number) =>
          (organized[i * 3] - organized[q * 3]) ** 2 +
          (organized[i * 3 + 1] - organized[q * 3 + 1]) ** 2 +
          (organized[i * 3 + 2] - organized[q * 3 + 2]) ** 2
        return d(a) - d(b)
      })
      .slice(0, n)
  const queries = [8, 33].map((q) => ({
    index: q,
    pairs: neighbors(q, 7).flatMap((i) => [q, i]),
  }))
  return {
    count,
    raw,
    organized,
    colors,
    delays,
    wobble,
    queries,
    positions: new Float32Array(count * 3),
    current: colors.slice(),
    radii: new Float32Array(count).fill(0.24),
  }
})()

export const databankAnimation: Animation = {
  levels: ['raw records', 'standardized'],
  still: 5.2,
  frame(t, tilt) {
    const c = t % DATABANK_CYCLE
    const { count, raw, organized, delays, wobble, positions, current } = cloud
    for (let i = 0; i < count; i++) {
      let p = 0
      if (c >= 1.4 && c < 8.8) p = easeInOut((c - 1.4 - delays[i]) / 1.5)
      else if (c >= 8.8) p = 1 - easeInOut((c - 8.8 - delays[i] * 0.6) / 1.1)
      const drift = (1 - p) * 0.35
      for (let a = 0; a < 3; a++) {
        const j = i * 3 + a
        positions[j] =
          raw[j] * (1 - p) +
          organized[j] * p +
          drift * Math.sin(t * (1.3 + a * 0.4) + wobble[i] + a)
      }
      current[i] = p > 0.5 ? cloud.colors[i] : 'raw'
    }
    const links = []
    const glow = []
    if (c >= 4.4 && c < 8.4) {
      const query = cloud.queries[Math.floor((c - 4.4) / 2)]
      const alpha = envelope((c - 4.4) % 2, 2, 0.4)
      links.push({ pairs: query.pairs, alpha })
      glow.push({ index: query.index, alpha })
    }
    return {
      scene: {
        kind: 'particles',
        positions,
        colors: current,
        radii: cloud.radii,
        links,
        glow,
        yaw: 0.22 * t + tilt.yaw,
        pitch: 0.38 + tilt.pitch,
        radius: 7.6,
      },
      level: c > 2.6 && c < 9.4 ? 1 : 0,
    }
  },
}

/* High-entropy second solvation shell: an ion, a first shell of solvent, and
   a second shell whose anions go from one kind to a disordered mix of four. */
const SHELLS_CYCLE = 10.6
const FIRST_SHELL = 2.5
const SECOND_SHELL = 5.1
const PHI = (1 + Math.sqrt(5)) / 2

/** Shapes the second-shell anions take; the first is the single-salt anion. */
const ANION_KINDS: { color: Color; radius: number; length: number }[] = [
  { color: 'sky', radius: 0.52, length: 0.9 },
  { color: 'amber', radius: 0.74, length: 0.4 },
  { color: 'teal', radius: 0.62, length: 0.62 },
  { color: 'navy', radius: 0.42, length: 1.08 },
]

const shells = (() => {
  const rand = random(3)
  const solvent: Vec[] = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 1, 0],
    [0, -1, 0],
    [0, 0, 1],
    [0, 0, -1],
  ]
  // The twelve corners of an icosahedron: an even, ordered second shell.
  const corners: Vec[] = (
    [
      [0, 1, PHI],
      [0, -1, PHI],
      [0, 1, -PHI],
      [0, -1, -PHI],
      [1, PHI, 0],
      [-1, PHI, 0],
      [1, -PHI, 0],
      [-1, -PHI, 0],
      [PHI, 0, 1],
      [-PHI, 0, 1],
      [PHI, 0, -1],
      [-PHI, 0, -1],
    ] as Vec[]
  ).map(normalize)
  const mixed = [0, 1, 2, 3, 2, 0, 3, 1, 1, 3, 0, 2]
  const anions = corners.map((direction, index) => {
    const side = normalize(
      cross(direction, Math.abs(direction[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
    )
    return {
      direction,
      side,
      up: cross(direction, side),
      kind: mixed[index],
      delay: rand() * 0.9,
      push: rand() * 1.1 - 0.5,
      speed: 0.5 + rand() * 0.6,
      offset: rand() * Math.PI * 2,
    }
  })
  const count = 1 + solvent.length + anions.length
  return {
    solvent,
    anions,
    positions: new Float32Array(count * 3),
    axes: new Float32Array(count * 3).fill(1),
    radii: new Float32Array(count),
    lengths: new Float32Array(count),
    colors: new Array<Color>(count).fill('neutral'),
  }
})()

export const shellsAnimation: Animation = {
  levels: ['first shell', 'second shell', 'high entropy'],
  still: 7.5,
  frame(t, tilt) {
    const c = t % SHELLS_CYCLE
    const { positions, axes, radii, lengths, colors } = shells
    const set = (i: number, target: Float32Array, v: Vec) =>
      target.set(v, i * 3)

    // The ion.
    radii[0] = lengths[0] = 1.2
    colors[0] = 'blue'

    shells.solvent.forEach((direction, k) => {
      const i = 1 + k
      const breathe = FIRST_SHELL + 0.06 * Math.sin(t * 1.4 + k * 1.9)
      set(i, positions, direction.map((v) => v * breathe) as Vec)
      set(i, axes, direction)
      radii[i] = 0.46
      lengths[i] = 0.76
      colors[i] = 'neutral'
    })

    const ending = c >= 9.5
    shells.anions.forEach((anion, k) => {
      const i = 1 + shells.solvent.length + k
      // 0: ordered, one kind. 1: disordered, four kinds.
      const mixedUp = ending
        ? 1 - smooth((c - 9.5 - anion.delay * 0.4) / 0.6)
        : smooth((c - 4.6 - anion.delay) / 0.7)
      const kind = ANION_KINDS[mixedUp > 0.5 ? anion.kind : 0]
      // Shapes that change kind shrink away and grow back as the new one.
      const size = anion.kind
        ? 0.15 + 0.85 * Math.abs(Math.cos(Math.PI * mixedUp))
        : 1
      const angle = t * anion.speed + anion.offset
      const swing = 0.5 * mixedUp
      const distance = SECOND_SHELL + anion.push * mixedUp
      set(
        i,
        positions,
        anion.direction.map(
          (v, a) =>
            v * distance +
            swing *
              (anion.side[a] * Math.sin(angle) +
                anion.up[a] * Math.cos(angle * 0.7)),
        ) as Vec,
      )
      // Ordered anions point at the ion; disordered ones tumble.
      set(
        i,
        axes,
        normalize(
          anion.direction.map(
            (v, a) =>
              v * (1 - mixedUp) +
              mixedUp *
                (anion.side[a] * Math.cos(angle) +
                  anion.up[a] * Math.sin(angle) +
                  v * 0.4 * Math.sin(angle * 0.6)),
          ) as Vec,
        ),
      )
      radii[i] = kind.radius * size
      lengths[i] = kind.length * size
      colors[i] = kind.color
    })

    const outer =
      smooth((c - 2.3) / 0.5) * (1 - smooth((c - (SHELLS_CYCLE - 0.5)) / 0.5))
    return {
      scene: {
        kind: 'particles',
        positions,
        axes,
        radii,
        lengths,
        colors,
        glow: [{ index: 0, alpha: 1 }],
        shells: [
          { radius: 3.5, alpha: 1 - 0.6 * outer },
          { radius: 6.45, alpha: 0.25 + 0.75 * outer },
        ],
        yaw: 0.24 * t + tilt.yaw,
        pitch: 0.36 + tilt.pitch,
        radius: 8.3,
      },
      level: c < 2.4 || c >= 10.1 ? 0 : c < 4.9 ? 1 : 2,
    }
  },
}
