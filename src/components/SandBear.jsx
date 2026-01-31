import { useEffect, useRef, useCallback } from 'react'

/**
 * SandBear - Söpö lasinen nallekarhu hiekkafysiikalla
 * Oikea lasten nallekarhu-muoto
 */
export default function SandBear({ progress = 0, total = 30 }) {
  const canvasRef = useRef(null)
  const particlesRef = useRef([])
  const animationRef = useRef(null)
  const lastProgressRef = useRef(0)

  const width = 160
  const height = 200
  const centerX = width / 2

  // Nallen mitat
  const bear = {
    // Pää
    headY: 50,
    headRadius: 35,
    // Korvat
    earRadius: 14,
    earY: 22,
    leftEarX: 30,
    rightEarX: 130,
    // Kuono
    muzzleY: 58,
    muzzleRadiusX: 14,
    muzzleRadiusY: 10,
    // Vartalo
    bodyY: 115,
    bodyRadiusX: 38,
    bodyRadiusY: 48,
    // Kädet
    armY: 100,
    armRadius: 16,
    leftArmX: 22,
    rightArmX: 138,
    // Jalat
    legY: 170,
    legRadius: 18,
    leftLegX: 50,
    rightLegX: 110,
  }

  // Tarkista onko piste nallen sisällä (vartalo + pää missä hiekka voi olla)
  const isInsideBear = useCallback((x, y) => {
    // Pää (ympyrä)
    const headDist = Math.sqrt((x - centerX) ** 2 + (y - bear.headY) ** 2)
    if (headDist < bear.headRadius - 2) return true

    // Vartalo (ellipsi)
    const bodyNormX = (x - centerX) / (bear.bodyRadiusX - 2)
    const bodyNormY = (y - bear.bodyY) / (bear.bodyRadiusY - 2)
    if (bodyNormX ** 2 + bodyNormY ** 2 < 1) return true

    // Jalat
    const leftLegDist = Math.sqrt((x - bear.leftLegX) ** 2 + (y - bear.legY) ** 2)
    if (leftLegDist < bear.legRadius - 2) return true

    const rightLegDist = Math.sqrt((x - bear.rightLegX) ** 2 + (y - bear.legY) ** 2)
    if (rightLegDist < bear.legRadius - 2) return true

    return false
  }, [centerX, bear])

  // Etsi nallen alaraja tietyllä x-koordinaatilla
  const findBottom = useCallback((x) => {
    // Vasen jalka
    if (Math.abs(x - bear.leftLegX) < bear.legRadius) {
      const dx = x - bear.leftLegX
      const dy = Math.sqrt(bear.legRadius ** 2 - dx ** 2)
      return bear.legY + dy - 2
    }
    // Oikea jalka
    if (Math.abs(x - bear.rightLegX) < bear.legRadius) {
      const dx = x - bear.rightLegX
      const dy = Math.sqrt(bear.legRadius ** 2 - dx ** 2)
      return bear.legY + dy - 2
    }
    // Vartalo
    if (Math.abs(x - centerX) < bear.bodyRadiusX) {
      const normX = (x - centerX) / bear.bodyRadiusX
      const dy = Math.sqrt(1 - normX ** 2) * bear.bodyRadiusY
      return bear.bodyY + dy - 2
    }
    return height
  }, [centerX, bear, height])

  // Lisää hiekkaa
  const addSandParticles = useCallback((count) => {
    const newParticles = []
    const sandColors = ['#F4D03F', '#E9C46A', '#D4A656', '#C9A227', '#E8B923']

    for (let i = 0; i < count; i++) {
      newParticles.push({
        x: centerX - 10 + Math.random() * 20,
        y: 20 + Math.random() * 5,
        vx: (Math.random() - 0.5) * 1,
        vy: 0.5 + Math.random(),
        radius: 2.2 + Math.random() * 0.8,
        color: sandColors[Math.floor(Math.random() * sandColors.length)],
        settled: false,
        settleTime: 0
      })
    }
    particlesRef.current = [...particlesRef.current, ...newParticles]
  }, [centerX])

  // Kun progress kasvaa
  useEffect(() => {
    if (progress > lastProgressRef.current) {
      addSandParticles(20)
      lastProgressRef.current = progress
    }
  }, [progress, addSandParticles])

  // Piirrä nalle
  const drawBear = useCallback((ctx, alpha = 1) => {
    ctx.save()
    ctx.globalAlpha = alpha

    const glassColor = 'rgba(180, 220, 255, 0.18)'
    const strokeColor = `rgba(130, 180, 220, ${0.6 * alpha})`
    const highlightColor = 'rgba(255, 255, 255, 0.35)'

    // Korvat (taakse)
    ctx.beginPath()
    ctx.arc(bear.leftEarX, bear.earY, bear.earRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(bear.rightEarX, bear.earY, bear.earRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.stroke()

    // Korvien sisäosat
    ctx.beginPath()
    ctx.arc(bear.leftEarX, bear.earY, bear.earRadius * 0.5, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 200, 200, 0.15)'
    ctx.fill()

    ctx.beginPath()
    ctx.arc(bear.rightEarX, bear.earY, bear.earRadius * 0.5, 0, Math.PI * 2)
    ctx.fill()

    // Kädet (taakse)
    ctx.beginPath()
    ctx.arc(bear.leftArmX, bear.armY, bear.armRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.strokeStyle = strokeColor
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(bear.rightArmX, bear.armY, bear.armRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.stroke()

    // Jalat
    ctx.beginPath()
    ctx.arc(bear.leftLegX, bear.legY, bear.legRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.strokeStyle = strokeColor
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(bear.rightLegX, bear.legY, bear.legRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.stroke()

    // Tassun tyynyt
    const padColor = 'rgba(255, 180, 180, 0.12)'
    ctx.fillStyle = padColor
    // Vasen jalka
    ctx.beginPath()
    ctx.ellipse(bear.leftLegX, bear.legY + 5, 8, 6, 0, 0, Math.PI * 2)
    ctx.fill()
    // Oikea jalka
    ctx.beginPath()
    ctx.ellipse(bear.rightLegX, bear.legY + 5, 8, 6, 0, 0, Math.PI * 2)
    ctx.fill()

    // Vartalo
    ctx.beginPath()
    ctx.ellipse(centerX, bear.bodyY, bear.bodyRadiusX, bear.bodyRadiusY, 0, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 2.5
    ctx.stroke()

    // Vatsan kiilto
    ctx.beginPath()
    ctx.ellipse(centerX - 10, bear.bodyY - 15, 12, 20, -0.3, 0, Math.PI * 2)
    ctx.fillStyle = highlightColor
    ctx.fill()

    // Pää
    ctx.beginPath()
    ctx.arc(centerX, bear.headY, bear.headRadius, 0, Math.PI * 2)
    ctx.fillStyle = glassColor
    ctx.fill()
    ctx.strokeStyle = strokeColor
    ctx.lineWidth = 2.5
    ctx.stroke()

    // Pään kiilto
    ctx.beginPath()
    ctx.ellipse(centerX - 12, bear.headY - 15, 8, 14, -0.4, 0, Math.PI * 2)
    ctx.fillStyle = highlightColor
    ctx.fill()

    // Kuono (turpa)
    ctx.beginPath()
    ctx.ellipse(centerX, bear.muzzleY, bear.muzzleRadiusX, bear.muzzleRadiusY, 0, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(255, 240, 230, 0.25)'
    ctx.fill()
    ctx.strokeStyle = `rgba(130, 180, 220, ${0.4 * alpha})`
    ctx.lineWidth = 1.5
    ctx.stroke()

    // Silmät
    ctx.fillStyle = `rgba(50, 50, 50, ${0.7 * alpha})`
    ctx.beginPath()
    ctx.ellipse(centerX - 14, bear.headY - 5, 5, 6, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(centerX + 14, bear.headY - 5, 5, 6, 0, 0, Math.PI * 2)
    ctx.fill()

    // Silmien kiillot
    ctx.fillStyle = `rgba(255, 255, 255, ${0.9 * alpha})`
    ctx.beginPath()
    ctx.arc(centerX - 16, bear.headY - 7, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(centerX + 12, bear.headY - 7, 2, 0, Math.PI * 2)
    ctx.fill()

    // Nenä
    ctx.beginPath()
    ctx.ellipse(centerX, bear.muzzleY - 2, 5, 4, 0, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(60, 60, 60, ${0.6 * alpha})`
    ctx.fill()

    // Nenän kiilto
    ctx.beginPath()
    ctx.ellipse(centerX - 1, bear.muzzleY - 4, 2, 1.5, -0.3, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * alpha})`
    ctx.fill()

    // Suu
    ctx.beginPath()
    ctx.moveTo(centerX, bear.muzzleY + 2)
    ctx.lineTo(centerX, bear.muzzleY + 6)
    ctx.strokeStyle = `rgba(60, 60, 60, ${0.4 * alpha})`
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(centerX - 5, bear.muzzleY + 8, 5, -0.5, Math.PI + 0.5, true)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(centerX + 5, bear.muzzleY + 8, 5, -Math.PI - 0.5, 0.5, false)
    ctx.stroke()

    ctx.restore()
  }, [centerX, bear])

  // Animaatio
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const gravity = 0.1
    const friction = 0.92
    const bounceDamping = 0.25

    const animate = () => {
      ctx.clearRect(0, 0, width, height)

      // Piirrä nalle ensin (tausta)
      drawBear(ctx, 1)

      // Simuloi partikkelit
      const particles = particlesRef.current

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]

        if (!p.settled) {
          p.vy += gravity
          p.x += p.vx
          p.y += p.vy

          // Pidä sisällä
          if (!isInsideBear(p.x, p.y)) {
            // Työnnä kohti keskustaa
            const targetY = p.y < bear.bodyY ? bear.headY : bear.bodyY
            const dx = centerX - p.x
            const dy = targetY - p.y
            const dist = Math.sqrt(dx ** 2 + dy ** 2)
            if (dist > 0) {
              p.x += (dx / dist) * 3
              p.y += (dy / dist) * 2
              p.vx *= -bounceDamping
              p.vy *= bounceDamping
            }
          }

          // Pohja
          const bottom = findBottom(p.x)
          if (p.y + p.radius > bottom) {
            p.y = bottom - p.radius
            p.vy = -p.vy * bounceDamping * 0.4
            if (Math.abs(p.vy) < 0.4) {
              p.settled = true
              p.vx = 0
              p.vy = 0
            }
          }

          // Partikkelitörmäykset
          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j]
            const dx = p2.x - p.x
            const dy = p2.y - p.y
            const dist = Math.sqrt(dx * dx + dy * dy)
            const minDist = p.radius + p2.radius

            if (dist < minDist && dist > 0) {
              const nx = dx / dist
              const ny = dy / dist
              const overlap = (minDist - dist) / 2

              p.x -= nx * overlap
              p.y -= ny * overlap
              p2.x += nx * overlap
              p2.y += ny * overlap

              const dvx = p.vx - p2.vx
              const dvy = p.vy - p2.vy
              const dvDotN = dvx * nx + dvy * ny

              if (dvDotN > 0) {
                p.vx -= dvDotN * nx * 0.4
                p.vy -= dvDotN * ny * 0.4
                p2.vx += dvDotN * nx * 0.4
                p2.vy += dvDotN * ny * 0.4
              }
            }
          }

          // Pysähtyminen
          if (Math.abs(p.vx) < 0.05 && Math.abs(p.vy) < 0.15) {
            p.settleTime++
            if (p.settleTime > 25) {
              p.settled = true
              p.vx = 0
              p.vy = 0
            }
          } else {
            p.settleTime = 0
          }

          p.vx *= friction
        }

        // Piirrä
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        const grad = ctx.createRadialGradient(
          p.x - p.radius * 0.3, p.y - p.radius * 0.3, 0,
          p.x, p.y, p.radius
        )
        grad.addColorStop(0, lighten(p.color, 30))
        grad.addColorStop(1, p.color)
        ctx.fillStyle = grad
        ctx.fill()
      }

      // Piirrä nallen ääriviivat päälle
      ctx.strokeStyle = 'rgba(130, 180, 220, 0.5)'
      ctx.lineWidth = 2

      // Pää ääriviiva
      ctx.beginPath()
      ctx.arc(centerX, bear.headY, bear.headRadius, 0, Math.PI * 2)
      ctx.stroke()

      // Vartalo ääriviiva
      ctx.beginPath()
      ctx.ellipse(centerX, bear.bodyY, bear.bodyRadiusX, bear.bodyRadiusY, 0, 0, Math.PI * 2)
      ctx.stroke()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [drawBear, isInsideBear, findBottom, centerX, bear, width, height])

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ filter: 'drop-shadow(0 4px 12px rgba(100, 160, 220, 0.3))' }}
      />
      <div className="mt-2 text-center">
        <p className="text-lg font-bold text-purple-600">{progress} / {total}</p>
        <p className="text-xs text-gray-500">oikein</p>
      </div>
    </div>
  )
}

function lighten(color, percent) {
  const num = parseInt(color.replace('#', ''), 16)
  const R = Math.min(255, (num >> 16) + Math.round(2.55 * percent))
  const G = Math.min(255, ((num >> 8) & 0xFF) + Math.round(2.55 * percent))
  const B = Math.min(255, (num & 0xFF) + Math.round(2.55 * percent))
  return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1)
}
