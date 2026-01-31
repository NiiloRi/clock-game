import { motion } from 'framer-motion'

export default function Clock({ hours, minutes, size = 280 }) {
  // Lasketaan viisarien kulmat
  // Tuntiviisari: 30 astetta per tunti + 0.5 astetta per minuutti
  const hourAngle = (hours % 12) * 30 + minutes * 0.5
  // Minuuttiviisari: 6 astetta per minuutti
  const minuteAngle = minutes * 6

  const center = size / 2
  const clockRadius = size / 2 - 10
  const hourHandLength = clockRadius * 0.5
  const minuteHandLength = clockRadius * 0.75

  // Luo numerot 1-12
  const numbers = []
  for (let i = 1; i <= 12; i++) {
    const angle = (i * 30 - 90) * (Math.PI / 180)
    const x = center + (clockRadius - 30) * Math.cos(angle)
    const y = center + (clockRadius - 30) * Math.sin(angle)
    numbers.push({ num: i, x, y })
  }

  // Luo minuuttimerkit
  const ticks = []
  for (let i = 0; i < 60; i++) {
    const angle = (i * 6 - 90) * (Math.PI / 180)
    const isHourMark = i % 5 === 0
    const outerRadius = clockRadius - 5
    const innerRadius = isHourMark ? clockRadius - 18 : clockRadius - 12
    ticks.push({
      x1: center + innerRadius * Math.cos(angle),
      y1: center + innerRadius * Math.sin(angle),
      x2: center + outerRadius * Math.cos(angle),
      y2: center + outerRadius * Math.sin(angle),
      isHour: isHourMark
    })
  }

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5, type: 'spring' }}
      className="drop-shadow-xl"
    >
      {/* Kellon tausta */}
      <defs>
        <radialGradient id="clockFace" cx="30%" cy="30%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#f0f0f0" />
        </radialGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.2" />
        </filter>
      </defs>

      {/* Kellon runko */}
      <circle
        cx={center}
        cy={center}
        r={clockRadius + 8}
        fill="#4F46E5"
        filter="url(#shadow)"
      />
      <circle
        cx={center}
        cy={center}
        r={clockRadius}
        fill="url(#clockFace)"
      />

      {/* Minuuttimerkit */}
      {ticks.map((tick, i) => (
        <line
          key={i}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          stroke={tick.isHour ? '#4F46E5' : '#9CA3AF'}
          strokeWidth={tick.isHour ? 3 : 1}
          strokeLinecap="round"
        />
      ))}

      {/* Numerot */}
      {numbers.map(({ num, x, y }) => (
        <text
          key={num}
          x={x}
          y={y}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-bold"
          style={{
            fontSize: size / 12,
            fill: '#1E293B',
            fontFamily: 'Nunito, Comic Sans MS, cursive'
          }}
        >
          {num}
        </text>
      ))}

      {/* Tuntiviisari (sininen, lyhyempi) */}
      <motion.line
        x1={center}
        y1={center}
        x2={center + hourHandLength * Math.sin(hourAngle * Math.PI / 180)}
        y2={center - hourHandLength * Math.cos(hourAngle * Math.PI / 180)}
        stroke="#3B82F6"
        strokeWidth={8}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Minuuttiviisari (punainen, pidempi) */}
      <motion.line
        x1={center}
        y1={center}
        x2={center + minuteHandLength * Math.sin(minuteAngle * Math.PI / 180)}
        y2={center - minuteHandLength * Math.cos(minuteAngle * Math.PI / 180)}
        stroke="#EF4444"
        strokeWidth={5}
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      />

      {/* Keskipiste */}
      <circle cx={center} cy={center} r={10} fill="#1E293B" />
      <circle cx={center} cy={center} r={5} fill="#F59E0B" />
    </motion.svg>
  )
}
