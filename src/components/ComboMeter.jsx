import { motion, AnimatePresence } from 'framer-motion'
import { getComboMultiplier } from '../utils/timeUtils'

export default function ComboMeter({ combo, lastResult }) {
  const multiplier = getComboMultiplier(combo)
  const isSuperCombo = combo >= 10
  const isOnFire = combo >= 5

  // Combo-palkin täyttöaste (max 10)
  const fillPercent = Math.min((combo / 10) * 100, 100)

  return (
    <div className="relative w-full max-w-xs mx-auto">
      {/* Super Combo -teksti */}
      <AnimatePresence>
        {isSuperCombo && (
          <motion.div
            initial={{ scale: 0, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0 }}
            className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap"
          >
            <span className="text-2xl font-bold text-yellow-500 drop-shadow-lg animate-pulse">
              ⚡ SUPER COMBO! ⚡
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Combo-palkki */}
      <div className="bg-gray-200 rounded-full h-6 overflow-hidden shadow-inner border-2 border-white">
        <motion.div
          className={`h-full rounded-full ${
            isSuperCombo
              ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500'
              : isOnFire
              ? 'bg-gradient-to-r from-orange-400 to-red-500'
              : 'bg-gradient-to-r from-green-400 to-blue-500'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${fillPercent}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        />
      </div>

      {/* Combo-lukema ja kerroin */}
      <div className="flex justify-between items-center mt-2">
        <div className="flex items-center gap-2">
          <AnimatePresence mode="wait">
            <motion.span
              key={combo}
              initial={{ scale: 1.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              className={`text-xl font-bold ${
                isSuperCombo ? 'text-yellow-500' : isOnFire ? 'text-orange-500' : 'text-blue-600'
              }`}
            >
              {combo > 0 ? `${combo}x COMBO` : 'Combo'}
            </motion.span>
          </AnimatePresence>

          {isOnFire && (
            <motion.span
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
            >
              🔥
            </motion.span>
          )}
        </div>

        {multiplier > 1 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-yellow-400 px-3 py-1 rounded-full shadow-md"
          >
            <span className="font-bold text-yellow-900">{multiplier}x pisteet!</span>
          </motion.div>
        )}
      </div>

      {/* Oikea/väärä -indikaattori */}
      <AnimatePresence>
        {lastResult && (
          <motion.div
            initial={{ scale: 0, y: -20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute -right-4 -top-4"
          >
            {lastResult === 'correct' ? (
              <span className="text-4xl">✅</span>
            ) : (
              <span className="text-4xl">❌</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
