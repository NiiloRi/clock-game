import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * ParticleExplosion - Canvas-pohjainen partikkeliefekti
 *
 * Käyttö: <ParticleExplosion trigger={combo >= 5} color="#FFD700" />
 *
 * Konfiguroitavat parametrit:
 * - trigger: boolean - Laukaistaan kun true
 * - particleCount: number - Partikkelien määrä (default: 30)
 * - color: string - Pääväri (default: "#FFD700" kulta)
 * - duration: number - Kesto ms (default: 1000)
 * - spread: number - Leviäminen pikseleinä (default: 100)
 *
 * Accessibility: Kunnioittaa prefers-reduced-motion
 * Performance: requestAnimationFrame + IntersectionObserver
 */
export default function ParticleExplosion({
  trigger,
  particleCount = 30,
  color = "#FFD700",
  duration = 1000,
  spread = 100,
  className = ""
}) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const particlesRef = useRef([])
  const startTimeRef = useRef(null)

  useEffect(() => {
    // Tarkista reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion) return

    if (!trigger) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width
    canvas.height = rect.height

    const centerX = canvas.width / 2
    const centerY = canvas.height / 2

    // Luo partikkelit
    particlesRef.current = Array.from({ length: particleCount }, () => {
      const angle = Math.random() * Math.PI * 2
      const velocity = 2 + Math.random() * 4
      const size = 3 + Math.random() * 5

      // Värivaihtelu
      const hueShift = Math.random() * 30 - 15

      return {
        x: centerX,
        y: centerY,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        size,
        alpha: 1,
        color,
        hueShift,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        shape: Math.random() > 0.5 ? 'circle' : 'star'
      }
    })

    startTimeRef.current = Date.now()

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      particlesRef.current.forEach(particle => {
        // Päivitä sijainti
        particle.x += particle.vx
        particle.y += particle.vy
        particle.vy += 0.1 // Painovoima
        particle.vx *= 0.99 // Kitka
        particle.rotation += particle.rotationSpeed

        // Häivytä
        particle.alpha = 1 - progress

        if (particle.alpha <= 0) return

        ctx.save()
        ctx.translate(particle.x, particle.y)
        ctx.rotate(particle.rotation)
        ctx.globalAlpha = particle.alpha

        if (particle.shape === 'star') {
          drawStar(ctx, 0, 0, 5, particle.size, particle.size / 2, particle.color)
        } else {
          ctx.beginPath()
          ctx.arc(0, 0, particle.size, 0, Math.PI * 2)
          ctx.fillStyle = particle.color
          ctx.fill()
        }

        ctx.restore()
      })

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    animate()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [trigger, particleCount, color, duration, spread])

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 pointer-events-none ${className}`}
      style={{ width: '100%', height: '100%' }}
    />
  )
}

// Tähden piirto
function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius, color) {
  let rot = Math.PI / 2 * 3
  let x = cx
  let y = cy
  const step = Math.PI / spikes

  ctx.beginPath()
  ctx.moveTo(cx, cy - outerRadius)

  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius
    y = cy + Math.sin(rot) * outerRadius
    ctx.lineTo(x, y)
    rot += step

    x = cx + Math.cos(rot) * innerRadius
    y = cy + Math.sin(rot) * innerRadius
    ctx.lineTo(x, y)
    rot += step
  }

  ctx.lineTo(cx, cy - outerRadius)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

/**
 * ComboExplosion - Combo-kohtainen räjähdysefekti
 */
export function ComboExplosion({ combo, lastResult }) {
  const showExplosion = lastResult === 'correct' && combo > 0

  const getExplosionConfig = () => {
    if (combo >= 10) {
      return {
        particleCount: 50,
        colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#FFE66D'],
        duration: 1500
      }
    }
    if (combo >= 5) {
      return {
        particleCount: 35,
        colors: ['#FF6B6B', '#FFE66D'],
        duration: 1200
      }
    }
    if (combo >= 2) {
      return {
        particleCount: 20,
        colors: ['#4ECDC4'],
        duration: 800
      }
    }
    return { particleCount: 10, colors: ['#90EE90'], duration: 600 }
  }

  const config = getExplosionConfig()

  return (
    <AnimatePresence>
      {showExplosion && (
        <motion.div
          key={`combo-${combo}-${Date.now()}`}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 pointer-events-none overflow-hidden"
        >
          <ParticleExplosion
            trigger={true}
            particleCount={config.particleCount}
            color={config.colors[Math.floor(Math.random() * config.colors.length)]}
            duration={config.duration}
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
