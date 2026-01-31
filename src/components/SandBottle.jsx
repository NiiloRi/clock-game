import { useEffect, useRef, useMemo } from 'react'

/**
 * SandBottle - Lasinen pullo joka täyttyy hiekalla
 * Yksinkertainen ja luotettava toteutus
 */
export default function SandBottle({ progress = 0, total = 30 }) {
  const canvasRef = useRef(null)
  const animationRef = useRef(null)
  const currentFillRef = useRef(0)

  const WIDTH = 130
  const HEIGHT = 240
  const CENTER_X = WIDTH / 2

  // Pullon mitat
  const NECK_TOP = 15
  const NECK_BOTTOM = 50
  const NECK_WIDTH = 16
  const BODY_TOP = 65
  const BODY_BOTTOM = 218
  const BODY_WIDTH = 55

  // Luo hiekan tekstuuri (staattiset pisteet)
  const sandTexture = useMemo(() => {
    const points = []
    for (let i = 0; i < 300; i++) {
      points.push({
        xOffset: (Math.random() - 0.5) * 0.9, // -0.45 to 0.45 suhteessa leveyteen
        yOffset: Math.random(), // 0-1 suhteessa täyttökorkeuteen
        radius: 2 + Math.random() * 2,
        color: ['#F4D03F', '#E9C46A', '#D4A656', '#C9A227', '#DAA520'][Math.floor(Math.random() * 5)]
      })
    }
    return points
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const targetFill = progress / total

    const draw = () => {
      // Animoi täyttöä kohti tavoitetta
      const diff = targetFill - currentFillRef.current
      if (Math.abs(diff) > 0.001) {
        currentFillRef.current += diff * 0.08
      } else {
        currentFillRef.current = targetFill
      }

      const fillLevel = currentFillRef.current

      ctx.clearRect(0, 0, WIDTH, HEIGHT)

      // Laske hiekan korkeus (täytetään pohjalta)
      const maxFillHeight = BODY_BOTTOM - BODY_TOP
      const sandHeight = maxFillHeight * fillLevel
      const sandTop = BODY_BOTTOM - sandHeight

      // Piirrä hiekka ensin (clipataan pullon muotoon)
      if (fillLevel > 0) {
        ctx.save()

        // Clip pullon muotoon
        ctx.beginPath()
        ctx.moveTo(CENTER_X - NECK_WIDTH/2, NECK_TOP)
        ctx.lineTo(CENTER_X - NECK_WIDTH/2, NECK_BOTTOM)
        ctx.lineTo(CENTER_X - BODY_WIDTH/2, BODY_TOP)
        ctx.lineTo(CENTER_X - BODY_WIDTH/2, BODY_BOTTOM)
        ctx.lineTo(CENTER_X + BODY_WIDTH/2, BODY_BOTTOM)
        ctx.lineTo(CENTER_X + BODY_WIDTH/2, BODY_TOP)
        ctx.lineTo(CENTER_X + NECK_WIDTH/2, NECK_BOTTOM)
        ctx.lineTo(CENTER_X + NECK_WIDTH/2, NECK_TOP)
        ctx.closePath()
        ctx.clip()

        // Hiekan pohjaväri
        const sandGradient = ctx.createLinearGradient(0, sandTop, 0, BODY_BOTTOM)
        sandGradient.addColorStop(0, '#E9C46A')
        sandGradient.addColorStop(0.3, '#D4A656')
        sandGradient.addColorStop(1, '#C9A227')

        ctx.fillStyle = sandGradient
        ctx.fillRect(CENTER_X - BODY_WIDTH/2 - 5, sandTop, BODY_WIDTH + 10, sandHeight + 5)

        // Hiekan tekstuuri - piirretään vain näkyvät pisteet
        for (const point of sandTexture) {
          const pointY = BODY_BOTTOM - point.yOffset * sandHeight
          if (pointY >= sandTop && pointY <= BODY_BOTTOM) {
            const pointX = CENTER_X + point.xOffset * BODY_WIDTH

            ctx.beginPath()
            ctx.arc(pointX, pointY, point.radius, 0, Math.PI * 2)
            ctx.fillStyle = point.color
            ctx.fill()
          }
        }

        // Hiekan pinta - hieman kaareva
        ctx.beginPath()
        ctx.moveTo(CENTER_X - BODY_WIDTH/2, sandTop + 3)
        ctx.quadraticCurveTo(CENTER_X, sandTop - 4, CENTER_X + BODY_WIDTH/2, sandTop + 3)
        ctx.lineTo(CENTER_X + BODY_WIDTH/2, sandTop + 8)
        ctx.quadraticCurveTo(CENTER_X, sandTop + 1, CENTER_X - BODY_WIDTH/2, sandTop + 8)
        ctx.closePath()
        ctx.fillStyle = '#E9C46A'
        ctx.fill()

        ctx.restore()
      }

      // Piirrä pullo
      ctx.beginPath()
      ctx.moveTo(CENTER_X - NECK_WIDTH/2, NECK_TOP)
      ctx.lineTo(CENTER_X - NECK_WIDTH/2, NECK_BOTTOM)
      ctx.lineTo(CENTER_X - BODY_WIDTH/2, BODY_TOP)
      ctx.lineTo(CENTER_X - BODY_WIDTH/2, BODY_BOTTOM)
      ctx.lineTo(CENTER_X + BODY_WIDTH/2, BODY_BOTTOM)
      ctx.lineTo(CENTER_X + BODY_WIDTH/2, BODY_TOP)
      ctx.lineTo(CENTER_X + NECK_WIDTH/2, NECK_BOTTOM)
      ctx.lineTo(CENTER_X + NECK_WIDTH/2, NECK_TOP)
      ctx.closePath()

      // Lasin täyttö
      const glassGrad = ctx.createLinearGradient(0, 0, WIDTH, 0)
      glassGrad.addColorStop(0, 'rgba(180, 220, 255, 0.15)')
      glassGrad.addColorStop(0.2, 'rgba(255, 255, 255, 0.2)')
      glassGrad.addColorStop(0.5, 'rgba(200, 235, 255, 0.1)')
      glassGrad.addColorStop(0.8, 'rgba(255, 255, 255, 0.15)')
      glassGrad.addColorStop(1, 'rgba(180, 220, 255, 0.15)')
      ctx.fillStyle = glassGrad
      ctx.fill()

      // Lasin reunat
      ctx.strokeStyle = 'rgba(100, 180, 240, 0.9)'
      ctx.lineWidth = 3
      ctx.stroke()

      // Kiilto vasemmalla
      ctx.beginPath()
      ctx.moveTo(CENTER_X - BODY_WIDTH/2 + 6, BODY_TOP + 10)
      ctx.lineTo(CENTER_X - BODY_WIDTH/2 + 6, BODY_BOTTOM - 15)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      ctx.stroke()

      // Kiilto kaulassa
      ctx.beginPath()
      ctx.moveTo(CENTER_X - NECK_WIDTH/2 + 3, NECK_TOP + 5)
      ctx.lineTo(CENTER_X - NECK_WIDTH/2 + 3, NECK_BOTTOM - 3)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.lineWidth = 2
      ctx.stroke()

      // Putoavat hiekanjyvät animaatio (kun täyttyy)
      if (fillLevel > 0 && fillLevel < 1 && Math.abs(diff) > 0.002) {
        const time = Date.now() / 100
        for (let i = 0; i < 5; i++) {
          const yPos = NECK_BOTTOM + ((time + i * 20) % (sandTop - NECK_BOTTOM))
          if (yPos < sandTop - 5) {
            ctx.beginPath()
            ctx.arc(CENTER_X + Math.sin(time + i) * 3, yPos, 2, 0, Math.PI * 2)
            ctx.fillStyle = '#E9C46A'
            ctx.fill()
          }
        }
      }

      animationRef.current = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(animationRef.current)
  }, [progress, total, sandTexture])

  const fillPercent = Math.round((progress / total) * 100)

  return (
    <div className="flex flex-col items-center">
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        style={{ filter: 'drop-shadow(0 4px 15px rgba(100, 160, 220, 0.3))' }}
      />
      <div className="mt-2 text-center">
        <p className="text-2xl font-bold text-purple-600">{progress}/{total}</p>
        <p className="text-sm text-gray-500">{fillPercent}%</p>
      </div>
    </div>
  )
}
