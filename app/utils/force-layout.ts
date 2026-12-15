export interface LayoutBox {
  w: number
  h: number
}
export interface LayoutLink {
  a: number
  b: number
  w: number
}
export interface Point {
  x: number
  y: number
}

/**
 * Force-directed placement for the skill pills, run once and then frozen (no drift).
 * Seeded, so the same content at the same size always lands in the same place.
 * Nodes are kept `side` px from the left/right, `top` px from the top and `bottom` px from the bottom.
 */
export function forceLayout(
  boxes: LayoutBox[],
  links: LayoutLink[],
  width: number,
  height: number,
  { side = 32, top = 72, bottom = 124, iterations = 1200, seed = 7 } = {},
): Point[] {
  let s = seed
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647
  const cx = width / 2
  const cy = height * 0.5
  const n = boxes.length
  const nodes = boxes.map((b, i) => {
    const a = (i / n) * Math.PI * 2
    return {
      ...b,
      x: cx + Math.cos(a) * width * 0.36 + (rnd() - 0.5) * 40,
      y: cy + Math.sin(a) * height * 0.32 + (rnd() - 0.5) * 40,
      vx: 0,
      vy: 0,
    }
  })

  for (let it = 0; it < iterations; it++) {
    const cool = Math.max(0.05, 1 - it / iterations)
    // Gravity: a wide field, so pull harder vertically than horizontally.
    for (const p of nodes) {
      p.vx += (cx - p.x) * 0.0005
      p.vy += (cy - p.y) * 0.0016
    }
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const A = nodes[i]!
        const B = nodes[j]!
        const dx = B.x - A.x
        const dy = B.y - A.y
        const d = Math.hypot(dx, dy) || 0.01
        // Repulsion.
        const rep = Math.min(6, 9000 / (d * d))
        A.vx -= (dx / d) * rep
        A.vy -= (dy / d) * rep
        B.vx += (dx / d) * rep
        B.vy += (dy / d) * rep
        // Collision: push overlapping pills apart along the axis with the smaller overlap.
        const ox = (A.w + B.w) / 2 + 18 - Math.abs(dx)
        const oy = (A.h + B.h) / 2 + 16 - Math.abs(dy)
        if (ox > 0 && oy > 0) {
          if (ox / ((A.w + B.w) / 2) < oy / ((A.h + B.h) / 2)) {
            const f = Math.sign(dx || 1) * ox * 0.25
            A.vx -= f
            B.vx += f
          } else {
            const f = Math.sign(dy || 1) * oy * 0.25
            A.vy -= f
            B.vy += f
          }
        }
      }
    }
    // Springs along co-occurrence edges; rest length = half-widths + 70.
    for (const l of links) {
      const A = nodes[l.a]!
      const B = nodes[l.b]!
      const dx = B.x - A.x
      const dy = B.y - A.y
      const d = Math.hypot(dx, dy) || 1
      const f = (d - (A.w + B.w) / 2 - 70) * 0.01 * Math.min(l.w, 2)
      A.vx += (dx / d) * f
      A.vy += (dy / d) * f
      B.vx -= (dx / d) * f
      B.vy -= (dy / d) * f
    }
    for (const p of nodes) {
      p.vx *= 0.6
      p.vy *= 0.6
      p.x += p.vx * cool
      p.y += p.vy * cool
      p.x = Math.max(p.w / 2 + side, Math.min(width - p.w / 2 - side, p.x))
      p.y = Math.max(p.h / 2 + top, Math.min(height - p.h / 2 - bottom, p.y))
    }
  }
  return nodes.map((p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 }))
}
