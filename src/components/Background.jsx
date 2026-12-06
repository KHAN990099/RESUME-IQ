import { motion } from 'framer-motion'

/**
 * Decorative, fully blurred 3D-ish spheres that float slowly behind
 * the whole application to reinforce the glassmorphism depth.
 * Purely presentational -- never intercepts pointer events.
 */
const SPHERES = [
  {
    id: 'peach-1',
    size: 300,
    top: '-6%',
    left: '-4%',
    from: '#ffb37a',
    to: '#ff5e00',
    opacity: 0.5,
    blur: 70,
    duration: 18,
    drift: { x: 40, y: -36 },
  },
  {
    id: 'purple-1',
    size: 260,
    top: '12%',
    right: '-6%',
    left: null,
    from: '#c99cf5',
    to: '#8b5cf6',
    opacity: 0.5,
    blur: 70,
    duration: 22,
    drift: { x: -44, y: 40 },
  },
  {
    id: 'pink-1',
    size: 220,
    bottom: '-8%',
    left: '12%',
    from: '#f9b8e4',
    to: '#e879c9',
    opacity: 0.45,
    blur: 64,
    duration: 26,
    drift: { x: 36, y: -28 },
  },
  {
    id: 'peach-2',
    size: 170,
    bottom: '18%',
    right: '10%',
    from: '#ffd0b0',
    to: '#ff8a4c',
    opacity: 0.4,
    blur: 55,
    duration: 20,
    drift: { x: -26, y: -40 },
  },
  {
    id: 'purple-2',
    size: 130,
    top: '46%',
    left: '38%',
    from: '#ddd0fb',
    to: '#a78bfa',
    opacity: 0.35,
    blur: 48,
    duration: 16,
    drift: { x: 30, y: 34 },
  },
]

export default function Background() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {SPHERES.map((sphere, index) => (
        <motion.span
          key={sphere.id}
          className="absolute rounded-full"
          style={{
            width: sphere.size,
            height: sphere.size,
            top: sphere.top,
            left: sphere.left ?? undefined,
            right: sphere.right ?? undefined,
            bottom: sphere.bottom ?? undefined,
            background: `radial-gradient(circle at 32% 28%, ${sphere.from} 0%, ${sphere.to} 72%)`,
            opacity: sphere.opacity,
            filter: `blur(${sphere.blur}px)`,
          }}
          initial={{ scale: 1, x: 0, y: 0 }}
          animate={{
            scale: [1, 1.12, 1],
            x: [0, sphere.drift.x, 0],
            y: [0, sphere.drift.y, 0],
          }}
          transition={{
            duration: sphere.duration,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: index * 0.6,
          }}
        />
      ))}
    </div>
  )
}
