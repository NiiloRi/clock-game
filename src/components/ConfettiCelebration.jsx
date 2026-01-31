import { useEffect, useRef, useState } from 'react'

/**
 * ConfettiCelebration - Loppukokeen läpäisyn juhlaefekti
 *
 * Canvas-pohjainen konfetti-animaatio joka on visuaalisesti vaikuttava
 * mutta suorituskykyinen.
 *
 * Konfiguroitavat parametrit:
 * - active: boolean - Onko animaatio päällä
 * - particleCount: number - Konfettien määrä (default: 150)
 * - duration: number - Kesto ms (default: 5000)
 *
 * Accessibility: Kunnioittaa prefers-reduced-motion
 * Performance: FPS-rajoitin, off-screen pause
 */
export default function ConfettiCelebration({
  active,
  particleCount = 150,
  duration = 5000
}) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const particlesRef = useRef([])
  const startTimeRef = useRef(null)
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    // Tarkista reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReducedMotion || !active) return

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')

    // Aseta canvas koko
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    // Konfettivärit - iloiset ja kirkkaat
    const colors = [
      '#FF6B6B', // Punainen
      '#4ECDC4', // Turkoosi
      '#FFE66D', // Keltainen
      '#95E1D3', // Minttu
      '#F38181', // Koralli
      '#AA96DA', // Laventeli
      '#FCBAD3', // Pinkki
      '#A8D8EA', // Vaaleansininen
      '#FFD700', // Kulta
      '#FF9F43', // Oranssi
    ]

    // Konfettimuodot
    const shapes = ['rect', 'circle', 'ribbon']

    // Luo konfetit
    particlesRef.current = Array.from({ length: particleCount }, () => {
      const x = Math.random() * canvas.width
      const y = -20 - Math.random() * 100

      return {
        x,
        y,
        width: 8 + Math.random() * 8,
        height: 6 + Math.random() * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.15,
        velocityX: (Math.random() - 0.5) * 3,
        velocityY: 2 + Math.random() * 3,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.05 + Math.random() * 0.1,
        wobbleAmplitude: 2 + Math.random() * 3,
        opacity: 1
      }
    })

    startTimeRef.current = Date.now()
    let lastFrameTime = 0
    const targetFPS = 60
    const frameInterval = 1000 / targetFPS

    const animate = (currentTime) => {
      // FPS rajoitin
      if (currentTime - lastFrameTime < frameInterval) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }
      lastFrameTime = currentTime

      const elapsed = Date.now() - startTimeRef.current
      const progress = Math.min(elapsed / duration, 1)

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      let activeParticles = 0

      particlesRef.current.forEach(particle => {
        // Päivitä sijainti
        particle.wobble += particle.wobbleSpeed
        particle.x += particle.velocityX + Math.sin(particle.wobble) * particle.wobbleAmplitude
        particle.y += particle.velocityY
        particle.rotation += particle.rotationSpeed

        // Häivytä lopussa
        if (progress > 0.7) {
          particle.opacity = 1 - ((progress - 0.7) / 0.3)
        }

        // Älä piirrä jos ulkona ruudulta
        if (particle.y > canvas.height + 50 || particle.opacity <= 0) return

        activeParticles++

        ctx.save()
        ctx.translate(particle.x, particle.y)
        ctx.rotate(particle.rotation)
        ctx.globalAlpha = particle.opacity

        if (particle.shape === 'rect') {
          ctx.fillStyle = particle.color
          ctx.fillRect(-particle.width / 2, -particle.height / 2, particle.width, particle.height)
        } else if (particle.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, particle.width / 2, 0, Math.PI * 2)
          ctx.fillStyle = particle.color
          ctx.fill()
        } else if (particle.shape === 'ribbon') {
          // Nauha-efekti
          ctx.beginPath()
          ctx.moveTo(-particle.width, 0)
          ctx.quadraticCurveTo(0, particle.height / 2, particle.width, 0)
          ctx.quadraticCurveTo(0, -particle.height / 2, -particle.width, 0)
          ctx.fillStyle = particle.color
          ctx.fill()
        }

        ctx.restore()
      })

      if (progress < 1 && activeParticles > 0) {
        animationRef.current = requestAnimationFrame(animate)
      }
    }

    animationRef.current = requestAnimationFrame(animate)

    // IntersectionObserver - pysäytä kun ei näy
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
        if (!entry.isIntersecting && animationRef.current) {
          cancelAnimationFrame(animationRef.current)
        }
      },
      { threshold: 0.1 }
    )
    observer.observe(canvas)

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
      window.removeEventListener('resize', resizeCanvas)
      observer.disconnect()
    }
  }, [active, particleCount, duration])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-50"
      style={{ width: '100vw', height: '100vh' }}
    />
  )
}
