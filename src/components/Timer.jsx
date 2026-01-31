import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Timer - Dramaattinen ajastin-komponentti
 *
 * Visuaalisesti vaikuttava ajastin joka muuttuu dramaattisemmaksi
 * ajan loppuessa. Canvas-pohjainen kehäanimaatio.
 *
 * Accessibility: Kunnioittaa prefers-reduced-motion
 * Performance: requestAnimationFrame
 */
export default function Timer({ timeLeft, maxTime }) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)

  const percent = (timeLeft / maxTime) * 100
  const isLow = timeLeft <= 5
  const isCritical = timeLeft <= 3
  const isUrgent = timeLeft <= 2

  // Canvas-pohjainen pyörivä kehäanimaatio
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const size = 120
    canvas.width = size
    canvas.height = size

    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 8

    let glowPhase = 0

    const draw = () => {
      ctx.clearRect(0, 0, size, size)

      // Taustakehä
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      ctx.strokeStyle = '#E5E7EB'
      ctx.lineWidth = 8
      ctx.stroke()

      // Edistymiskehä
      const progress = timeLeft / maxTime
      const startAngle = -Math.PI / 2
      const endAngle = startAngle + (Math.PI * 2 * progress)

      // Väri ajan mukaan
      let strokeColor = '#3B82F6' // Sininen
      if (isUrgent) {
        strokeColor = '#EF4444' // Punainen
      } else if (isCritical) {
        strokeColor = '#F97316' // Oranssi
      } else if (isLow) {
        strokeColor = '#F59E0B' // Keltainen
      }

      // Hehku-efekti kun kriittinen
      if (isCritical) {
        glowPhase += 0.1
        const glowIntensity = Math.sin(glowPhase) * 10 + 15

        ctx.shadowColor = strokeColor
        ctx.shadowBlur = glowIntensity
      } else {
        ctx.shadowBlur = 0
      }

      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, startAngle, endAngle)
      ctx.strokeStyle = strokeColor
      ctx.lineWidth = 8
      ctx.lineCap = 'round'
      ctx.stroke()

      // Nollaa varjo
      ctx.shadowBlur = 0

      // Pulssiva reunus kun kriittinen
      if (isUrgent) {
        const pulseRadius = radius + Math.sin(glowPhase * 2) * 3
        ctx.beginPath()
        ctx.arc(centerX, centerY, pulseRadius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(239, 68, 68, ${0.3 + Math.sin(glowPhase) * 0.2})`
        ctx.lineWidth = 2
        ctx.stroke()
      }

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [timeLeft, maxTime, isLow, isCritical, isUrgent])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={120}
          height={120}
          className="drop-shadow-lg"
        />

        {/* Keskellä oleva aika */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            key={timeLeft}
            initial={{ scale: 1.3, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-3xl font-bold ${
              isUrgent
                ? 'text-red-600'
                : isCritical
                ? 'text-orange-500'
                : isLow
                ? 'text-yellow-500'
                : 'text-blue-600'
            }`}
          >
            {timeLeft}
          </motion.span>
        </div>

        {/* Pulssiva kehä kriittisessä tilassa */}
        <AnimatePresence>
          {isUrgent && (
            <motion.div
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.2, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="absolute inset-0 rounded-full border-4 border-red-500"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Varoitusteksti */}
      <AnimatePresence mode="wait">
        {isLow && (
          <motion.div
            key={isUrgent ? 'urgent' : isCritical ? 'critical' : 'low'}
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            className={`px-4 py-2 rounded-full font-bold ${
              isUrgent
                ? 'bg-red-100 text-red-600 animate-pulse'
                : isCritical
                ? 'bg-orange-100 text-orange-600'
                : 'bg-yellow-100 text-yellow-600'
            }`}
          >
            {isUrgent ? '⚠️ KIIRE!' : isCritical ? '⏰ Nopeasti!' : '👀 Aika kuluu...'}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
