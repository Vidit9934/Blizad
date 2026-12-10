/**
 * Pure geometry for a lightning bolt: a jagged trunk plus forking branches, as SVG path strings.
 * No DOM, no state; `LightningLayer.tsx` draws the result. `rand` is injectable so tests can seed it.
 */
export interface Point {
  x: number
  y: number
}

export interface BoltShape {
  trunk: string
  branches: string[]
}

type Rand = () => number

/** Midpoint displacement: split each segment, push the midpoint sideways by up to `spread` x its length, halve, recurse. */
function jagged(a: Point, b: Point, depth: number, spread: number, rand: Rand): Point[] {
  if (depth === 0) return [a, b]
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const offset = (rand() - 0.5) * 2 * spread * len
  const mid = { x: (a.x + b.x) / 2 + (-dy / len) * offset, y: (a.y + b.y) / 2 + (dx / len) * offset }
  const left = jagged(a, mid, depth - 1, spread * 0.62, rand)
  const right = jagged(mid, b, depth - 1, spread * 0.62, rand)
  return [...left.slice(0, -1), ...right]
}

const path = (points: Point[]) =>
  points.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')

/**
 * `from` is where the bolt leaves the sky, `to` where it lands. `overshoot` (px) carries the trunk on past `to`
 * along the same heading, so a strike on something near the top of the page (the nav logo) still reads as a bolt
 * rather than a 70px zap.
 */
export interface BoltOptions {
  overshoot?: number
  /** Inclusive range of forks off the trunk: distant bolts get fewer. */
  branches?: readonly [number, number]
  rand?: Rand
}

export function buildBolt(from: Point, to: Point, { overshoot = 0, branches: branchRange = [4, 7], rand = Math.random }: BoltOptions = {}): BoltShape {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = Math.hypot(dx, dy) || 1
  const end = overshoot
    ? { x: to.x + (dx / length) * overshoot + (rand() - 0.5) * 40, y: to.y + (dy / length) * overshoot }
    : to

  const trunkPoints = jagged(from, end, 6, 0.3, rand)
  const branches: string[] = []

  // Forks leave the trunk part-way down, heading outward and downward (25-40 degrees off the trunk).
  const count = branchRange[0] + Math.floor(rand() * (branchRange[1] - branchRange[0] + 1))
  const trunkLen = Math.hypot(end.x - from.x, end.y - from.y)
  const heading = Math.atan2(end.y - from.y, end.x - from.x)
  for (let i = 0; i < count; i++) {
    const index = Math.floor(trunkPoints.length * (0.2 + rand() * 0.65))
    const start = trunkPoints[index]
    const side = rand() < 0.5 ? -1 : 1
    const angle = heading + side * ((25 + rand() * 15) * Math.PI) / 180
    const reach = trunkLen * (0.12 + rand() * 0.16)
    const tip = { x: start.x + Math.cos(angle) * reach, y: start.y + Math.sin(angle) * reach }
    branches.push(path(jagged(start, tip, 4, 0.28, rand)))
    // Occasionally a short secondary fork off the branch.
    if (rand() < 0.35) {
      const sub = { x: tip.x + Math.cos(angle + side * 0.5) * reach * 0.5, y: tip.y + Math.sin(angle + side * 0.5) * reach * 0.5 }
      branches.push(path(jagged(tip, sub, 3, 0.25, rand)))
    }
  }
  return { trunk: path(trunkPoints), branches }
}
