import { useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

/**
 * Timer - Kokonaisajan ajastin loppukokeelle
 * Näyttää ajan muodossa mm:ss
 */
export default function Timer({ timeLeft, maxTime, combo = 0, bonusTime = 0 }) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)

  const percent = (timeLeft / maxTime) * 100
  const isLow = timeLeft <= 60  // Alle minuutti
  const isCritical = timeLeft <= 30  // Alle 30s
  const isUrgent = timeLeft <= 15  // Alle 15s

  // Muotoile aika mm:ss
  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeString = `${minutes}:${seconds.toString().padStart(2, '0')}`

  // Canvas-pohjainen kehäanimaatio
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const size = 140
    canvas.width = size
    canvas.height = size

    const centerX = size / 2
    const centerY = size / 2
    const radius = size / 2 - 10

    let glowPhase = 0

    const draw = () => {
      ctx.clearRect(0, 0, size, size)

      // Taustakehä
      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      ctx.strokeStyle = '#E5E7EB'
      ctx.lineWidth = 10
      ctx.stroke()

      // Edistymiskehä
      const progress = timeLeft / maxTime
      const startAngle = -Math.PI / 2
      const endAngle = startAngle + (Math.PI * 2 * progress)

      // Väri ajan mukaan
      let strokeColor = '#3B82F6' // Sininen
      if (isUrgent) {
        strokeColor = '#EF4444'
      } else if (isCritical) {
        strokeColor = '#F97316'
      } else if (isLow) {
        strokeColor = '#F59E0B'
      }

      // Hehku kriittisenä
      if (isCritical) {
        glowPhase += 0.1
        ctx.shadowColor = strokeColor
        ctx.shadowBlur = Math.sin(glowPhase) * 10 + 15
      } else {
        ctx.shadowBlur = 0
      }

      ctx.beginPath()
      ctx.arc(centerX, centerY, radius, startAngle, endAngle)
      ctx.strokeStyle = strokeColor
      ctx.lineWidth = 10
      ctx.lineCap = 'round'
      ctx.stroke()
      ctx.shadowBlur = 0

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [timeLeft, maxTime, isLow, isCritical, isUrgent])

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={140}
          height={140}
          className="drop-shadow-lg"
        />

        {/* Aika keskellä */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            key={timeLeft}
            initial={{ scale: 1.1, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`text-2xl font-bold ${
              isUrgent
                ? 'text-red-600'
                : isCritical
                ? 'text-orange-500'
                : isLow
                ? 'text-yellow-500'
                : 'text-blue-600'
            }`}
          >
            {timeString}
          </motion.span>
        </div>

        {/* Pulssiva kehä */}
        <AnimatePresence>
          {isUrgent && (
            <motion.div
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.15, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 0.6 }}
              className="absolute inset-0 rounded-full border-4 border-red-500"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Combo ja bonus */}
      <div className="flex items-center gap-3">
        {combo > 0 && (
          <motion.div
            key={combo}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="bg-purple-100 px-3 py-1 rounded-full"
          >
            <span className="text-purple-600 font-bold">🔥 {combo} combo</span>
          </motion.div>
        )}

        <AnimatePresence>
          {bonusTime > 0 && (
            <motion.div
              initial={{ scale: 0, x: -20 }}
              animate={{ scale: 1, x: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              className="bg-green-100 px-3 py-1 rounded-full"
            >
              <span className="text-green-600 font-bold">+{bonusTime}s!</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Varoitus */}
      <AnimatePresence>
        {isLow && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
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
