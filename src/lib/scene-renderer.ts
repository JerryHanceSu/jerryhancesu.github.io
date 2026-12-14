/**
 * Draws the small 3D scenes beside the first-author papers on a 2D canvas:
 * shaded spheres and ellipsoids with depth fog, or toy bricks. Colors come
 * from the theme's CSS variables, so light and dark modes both work.
 */

type RGB = [number, number, number]

/** Palette keys and the CSS variables they read. */
const PALETTE = {
  blue: '--accent',
  sky: '--accent-2',
  navy: '--viz-navy',
  ice: '--viz-ice',
  teal: '--viz-teal',
  amber: '--viz-amber',
  neutral: '--viz-neutral',
  raw: '--faint',
} as const

export type Color = keyof typeof PALETTE

interface Camera {
  yaw: number
  pitch: number
}

export interface LinkSet {
  /** Pairs of particle indices to join with a dashed line. */
  pairs: number[]
  alpha: number
}

export interface ParticleScene extends Camera {
  kind: 'particles'
  positions: Float32Array
  radii: Float32Array
  colors: Color[]
  /** Ellipsoids: a unit axis per particle and its half-length on that axis. */
  axes?: Float32Array
  lengths?: Float32Array
  links?: LinkSet[]
  glow?: { index: number; alpha: number }[]
  /** Soft translucent spheres around the origin. */
  shells?: { radius: number; alpha: number }[]
  /** Bounding radius of the scene. */
  radius: number
}

export interface Brick {
  /** The corner with the smallest x, y and z; y is up. */
  x: number
  y: number
  z: number
  /** Size in studs along x and z, and height. */
  w: number
  h: number
  d: number
  color: Color
  alpha?: number
}

export interface BrickScene extends Camera {
  kind: 'bricks'
  bricks: Brick[]
  center: [number, number, number]
  /** Half the width and height the scene needs on screen, in studs. */
  halfWidth: number
  halfHeight: number
}

export type Scene = ParticleScene | BrickScene

const FOG_LEVELS = 12
const MAX_FOG = 0.62
const SPRITE = 80
const STUD_RADIUS = 0.3
const STUD_HEIGHT = 0.2
/** Light from the upper left, toward the viewer. */
const LIGHT = [-0.5, 0.7, 0.5].map((v) => v / Math.hypot(0.5, 0.7, 0.5))
const WHITE: RGB = [255, 255, 255]
const BLACK: RGB = [0, 0, 0]

function parseColor(value: string): RGB {
  const hex = value.trim().replace('#', '')
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const mix = (a: RGB, b: RGB, t: number): RGB => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

const css = (c: RGB, alpha = 1) =>
  `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${alpha})`

/**
 * 1 if brick a is nearer the viewer than b, -1 if farther, 0 if they overlap.
 * Boxes separated along an axis cannot hide each other the wrong way round.
 */
function nearer(a: Brick, b: Brick, view: number[]) {
  const spans = [
    [a.x, a.x + a.w, b.x, b.x + b.w],
    [a.y, a.y + a.h, b.y, b.y + b.h],
    [a.z, a.z + a.d, b.z, b.z + b.d],
  ]
  for (let axis = 0; axis < 3; axis++) {
    const [aMin, aMax, bMin, bMax] = spans[axis]
    if (Math.abs(view[axis]) < 1e-6) continue
    if (aMin >= bMax - 1e-4) return view[axis] > 0 ? 1 : -1
    if (bMin >= aMax - 1e-4) return view[axis] > 0 ? -1 : 1
  }
  return 0
}

export class SceneRenderer {
  private readonly ctx: CanvasRenderingContext2D
  private palette = new Map<Color, RGB>()
  private fogColor: RGB = WHITE
  private dark = false
  private sprites = new Map<string, HTMLCanvasElement>()
  private width = 0
  private height = 0
  private dpr = 1
  private screen = new Float32Array(0)
  private order: number[] = []

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly fogVariable: string,
  ) {
    this.ctx = canvas.getContext('2d')!
    this.readTheme()
  }

  readTheme() {
    const style = getComputedStyle(document.documentElement)
    const read = (name: string) => parseColor(style.getPropertyValue(name))
    for (const [key, variable] of Object.entries(PALETTE)) {
      this.palette.set(key as Color, read(variable))
    }
    this.fogColor = read(this.fogVariable)
    this.dark = document.documentElement.classList.contains('dark')
    this.sprites.clear()
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.width = rect.width
    this.height = rect.height
    this.canvas.width = Math.max(1, Math.round(rect.width * this.dpr))
    this.canvas.height = Math.max(1, Math.round(rect.height * this.dpr))
  }

  render(scene: Scene) {
    const { ctx, width, height, dpr } = this
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    if (!width || !height) return
    if (scene.kind === 'bricks') this.renderBricks(scene)
    else this.renderParticles(scene)
  }

  private color(key: Color) {
    return this.palette.get(key)!
  }

  /** The stops of a sphere lit from the upper left, faded by depth. */
  private shade(gradient: CanvasGradient, key: Color, level: number) {
    const base = this.color(key)
    const fog = (level / FOG_LEVELS) * MAX_FOG
    const tone = (c: RGB) => css(mix(c, this.fogColor, fog))
    gradient.addColorStop(0, tone(mix(base, WHITE, 0.7)))
    gradient.addColorStop(0.32, tone(mix(base, WHITE, 0.16)))
    gradient.addColorStop(0.72, tone(base))
    gradient.addColorStop(1, tone(mix(base, BLACK, this.dark ? 0.5 : 0.32)))
  }

  /** A shaded sphere, cached per color and depth. */
  private sprite(key: Color, level: number) {
    const id = `${key}|${level}`
    let sprite = this.sprites.get(id)
    if (sprite) return sprite
    sprite = document.createElement('canvas')
    sprite.width = sprite.height = SPRITE
    const g = sprite.getContext('2d')!
    const r = SPRITE / 2
    const gradient = g.createRadialGradient(
      r * 0.66,
      r * 0.6,
      r * 0.04,
      r,
      r,
      r,
    )
    this.shade(gradient, key, level)
    g.fillStyle = gradient
    g.beginPath()
    g.arc(r, r, r - 0.5, 0, Math.PI * 2)
    g.fill()
    this.sprites.set(id, sprite)
    return sprite
  }

  private renderParticles(scene: ParticleScene) {
    const { ctx, width, height } = this
    const { positions, radii, colors, axes, lengths } = scene
    const n = radii.length
    if (this.screen.length !== n * 4) {
      this.screen = new Float32Array(n * 4)
      this.order = Array.from({ length: n }, (_, i) => i)
    }
    const screen = this.screen
    // Fit the scene, leaving room for what perspective brings nearer.
    const camera = scene.radius * 4.5
    const scale =
      (Math.min(width, height) / 2 / scene.radius) *
      ((camera - scene.radius * 0.5) / camera)
    const cy = Math.cos(scene.yaw)
    const sy = Math.sin(scene.yaw)
    const cp = Math.cos(scene.pitch)
    const sp = Math.sin(scene.pitch)
    for (let i = 0; i < n; i++) {
      const x = positions[i * 3]
      const y = positions[i * 3 + 1]
      const z = positions[i * 3 + 2]
      const x1 = x * cy + z * sy
      const z1 = -x * sy + z * cy
      const y2 = y * cp - z1 * sp
      const z2 = y * sp + z1 * cp
      const s = (scale * camera) / (camera - z2)
      screen[i * 4] = width / 2 + x1 * s
      screen[i * 4 + 1] = height / 2 - y2 * s
      screen[i * 4 + 2] = z2
      screen[i * 4 + 3] = s
    }
    const fogLevel = (z: number) =>
      Math.round(
        Math.min(1, Math.max(0, (scene.radius - z) / (2 * scene.radius))) *
          FOG_LEVELS,
      )

    for (const shell of scene.shells ?? []) {
      if (shell.alpha <= 0.01) continue
      const r = shell.radius * scale
      const c = this.color('blue')
      const gradient = ctx.createRadialGradient(
        width / 2,
        height / 2,
        r * 0.35,
        width / 2,
        height / 2,
        r,
      )
      gradient.addColorStop(0, css(c, 0))
      gradient.addColorStop(1, css(c, (this.dark ? 0.2 : 0.13) * shell.alpha))
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(width / 2, height / 2, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.lineWidth = 1
      ctx.strokeStyle = css(c, 0.42 * shell.alpha)
      ctx.stroke()
    }

    ctx.lineCap = 'round'
    ctx.setLineDash([2.5, 3.5])
    ctx.lineWidth = 1.1
    for (const set of scene.links ?? []) {
      if (set.alpha <= 0.01) continue
      ctx.strokeStyle = css(this.color('blue'), 0.55 * set.alpha)
      ctx.beginPath()
      for (let k = 0; k < set.pairs.length; k += 2) {
        const a = set.pairs[k] * 4
        const b = set.pairs[k + 1] * 4
        ctx.moveTo(screen[a], screen[a + 1])
        ctx.lineTo(screen[b], screen[b + 1])
      }
      ctx.stroke()
    }
    ctx.setLineDash([])

    for (const { index, alpha } of scene.glow ?? []) {
      if (alpha <= 0.01) continue
      const x = screen[index * 4]
      const y = screen[index * 4 + 1]
      const r = radii[index] * screen[index * 4 + 3] * 3.4
      const c = this.color(colors[index])
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r)
      gradient.addColorStop(0, css(c, 0.42 * alpha))
      gradient.addColorStop(1, css(c, 0))
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    // Far to near.
    this.order.sort((p, q) => screen[p * 4 + 2] - screen[q * 4 + 2])
    for (const i of this.order) {
      const x = screen[i * 4]
      const y = screen[i * 4 + 1]
      const s = screen[i * 4 + 3]
      const r = radii[i] * s
      if (r < 0.2) continue
      const level = fogLevel(screen[i * 4 + 2])
      if (!axes || !lengths || Math.abs(lengths[i] - radii[i]) < 1e-3) {
        const sprite = this.sprite(colors[i], level)
        ctx.drawImage(sprite, x - r, y - r, r * 2, r * 2)
        continue
      }
      // An ellipsoid projects to an ellipse along its axis as seen on screen.
      const ax = axes[i * 3]
      const ay = axes[i * 3 + 1]
      const az = axes[i * 3 + 2]
      const ux = ax * cy + az * sy
      const z1 = -ax * sy + az * cy
      const uy = ay * cp - z1 * sp
      const uz = ay * sp + z1 * cp
      const along =
        Math.sqrt(
          lengths[i] ** 2 * (ux * ux + uy * uy) + (radii[i] * uz) ** 2,
        ) * s
      const angle = Math.atan2(-uy, ux)
      // Keep the highlight at the upper left whichever way the shape turns.
      const hx = -0.34 * Math.cos(angle) - 0.4 * Math.sin(angle)
      const hy = 0.34 * Math.sin(angle) - 0.4 * Math.cos(angle)
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      ctx.scale(along, r)
      const gradient = ctx.createRadialGradient(hx, hy, 0.04, 0, 0, 1)
      this.shade(gradient, colors[i], level)
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(0, 0, 1, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }

  private renderBricks(scene: BrickScene) {
    const { ctx, width, height } = this
    const scale = Math.min(
      width / 2 / scene.halfWidth,
      height / 2 / scene.halfHeight,
    )
    const cy = Math.cos(scene.yaw)
    const sy = Math.sin(scene.yaw)
    const cp = Math.cos(scene.pitch)
    const sp = Math.sin(scene.pitch)
    const [ox, oy, oz] = scene.center
    const project = (x: number, y: number, z: number) => {
      const x1 = (x - ox) * cy + (z - oz) * sy
      const z1 = -(x - ox) * sy + (z - oz) * cy
      return [
        width / 2 + x1 * scale,
        height / 2 - ((y - oy) * cp - z1 * sp) * scale,
      ]
    }
    // The direction toward the viewer, in the scene's own axes.
    const view = [-sy * cp, sp, cy * cp]
    const depth = (b: Brick) =>
      (b.x + b.w / 2) * view[0] +
      (b.y + b.h / 2) * view[1] +
      (b.z + b.d / 2) * view[2]
    /** Brightness of a face from its normal, 0 to 1. */
    const lit = (nx: number, ny: number, nz: number) => {
      const z1 = -nx * sy + nz * cy
      const dot =
        (nx * cy + nz * sy) * LIGHT[0] +
        (ny * cp - z1 * sp) * LIGHT[1] +
        (ny * sp + z1 * cp) * LIGHT[2]
      return 0.2 + 0.8 * Math.max(0, dot)
    }
    const tone = (base: RGB, brightness: number) =>
      mix(
        mix(base, BLACK, this.dark ? 0.5 : 0.36),
        mix(base, WHITE, 0.2),
        brightness,
      )

    // Draw far bricks first: repeatedly take one that no other is behind.
    const waiting = scene.bricks.slice()
    ctx.lineJoin = 'round'
    while (waiting.length) {
      let pick = -1
      for (let i = 0; i < waiting.length; i++) {
        const blocked = waiting.some(
          (other, j) => j !== i && nearer(waiting[i], other, view) > 0,
        )
        if (blocked) continue
        if (pick < 0 || depth(waiting[i]) < depth(waiting[pick])) pick = i
      }
      if (pick < 0) {
        pick = waiting.reduce(
          (best, b, i) => (depth(b) < depth(waiting[best]) ? i : best),
          0,
        )
      }
      const [b] = waiting.splice(pick, 1)
      const base = this.color(b.color)
      const x0 = b.x
      const x1 = b.x + b.w
      const y0 = b.y
      const y1 = b.y + b.h
      const z0 = b.z
      const z1 = b.z + b.d
      ctx.globalAlpha = b.alpha ?? 1
      const face = (corners: number[][], brightness: number) => {
        const color = css(tone(base, brightness))
        ctx.fillStyle = color
        ctx.strokeStyle = color
        ctx.lineWidth = 0.7
        ctx.beginPath()
        corners.forEach(([x, y, z], k) => {
          const [px, py] = project(x, y, z)
          if (k) ctx.lineTo(px, py)
          else ctx.moveTo(px, py)
        })
        ctx.closePath()
        ctx.fill()
        ctx.stroke()
      }
      const xSide = view[0] > 0 ? x1 : x0
      const zSide = view[2] > 0 ? z1 : z0
      face(
        [
          [xSide, y0, z0],
          [xSide, y0, z1],
          [xSide, y1, z1],
          [xSide, y1, z0],
        ],
        lit(view[0] > 0 ? 1 : -1, 0, 0),
      )
      face(
        [
          [x0, y0, zSide],
          [x1, y0, zSide],
          [x1, y1, zSide],
          [x0, y1, zSide],
        ],
        lit(0, 0, view[2] > 0 ? 1 : -1),
      )
      const top = lit(0, 1, 0)
      face(
        [
          [x0, y1, z0],
          [x1, y1, z0],
          [x1, y1, z1],
          [x0, y1, z1],
        ],
        top,
      )

      // Studs, far to near.
      const rx = STUD_RADIUS * scale
      const ry = rx * sp
      const rise = STUD_HEIGHT * cp * scale
      const studTop = css(mix(tone(base, top), WHITE, 0.14))
      for (let i = 0; i < b.w; i++) {
        for (let j = 0; j < b.d; j++) {
          const [px, py] = project(
            x0 + (view[0] > 0 ? i : b.w - 1 - i) + 0.5,
            y1,
            z0 + (view[2] > 0 ? j : b.d - 1 - j) + 0.5,
          )
          const side = ctx.createLinearGradient(px - rx, 0, px + rx, 0)
          side.addColorStop(0, css(tone(base, 0.75)))
          side.addColorStop(1, css(tone(base, 0.1)))
          ctx.fillStyle = side
          ctx.beginPath()
          ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI)
          ctx.lineTo(px - rx, py - rise)
          ctx.lineTo(px + rx, py - rise)
          ctx.closePath()
          ctx.fill()
          ctx.fillStyle = studTop
          ctx.beginPath()
          ctx.ellipse(px, py - rise, rx, ry, 0, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    ctx.globalAlpha = 1
  }
}
