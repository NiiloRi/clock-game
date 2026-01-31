import { motion } from 'framer-motion'
import { LEVELS } from '../utils/timeUtils'

export default function LevelSelect({ onSelectLevel, highestLevel, totalScore, levelProgress }) {
  return (
    <div className="w-full max-w-lg mx-auto">
      <h2 className="text-2xl font-bold text-center text-blue-800 mb-6">
        Valitse taso
      </h2>

      <div className="space-y-4">
        {LEVELS.map((level, index) => {
          const isUnlocked = totalScore >= level.requiredScore
          const progress = levelProgress[level.id] || 0
          const progressPercent = Math.min((progress / 10) * 100, 100)
          const isComplete = progress >= 10

          return (
            <motion.button
              key={level.id}
              onClick={() => isUnlocked && onSelectLevel(level.id)}
              disabled={!isUnlocked}
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={isUnlocked ? { scale: 1.02, x: 10 } : {}}
              whileTap={isUnlocked ? { scale: 0.98 } : {}}
              className={`
                w-full p-4 rounded-2xl border-4 text-left
                transition-all duration-200
                ${isUnlocked
                  ? 'bg-white border-blue-400 hover:border-blue-500 cursor-pointer shadow-lg'
                  : 'bg-gray-200 border-gray-300 cursor-not-allowed opacity-60'
                }
                ${isComplete ? 'ring-2 ring-yellow-400' : ''}
              `}
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl">
                  {isUnlocked ? level.icon : '🔒'}
                </span>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className={`text-xl font-bold ${isUnlocked ? 'text-blue-800' : 'text-gray-500'}`}>
                      Taso {level.id}: {level.name}
                    </h3>
                    {isComplete && <span className="text-yellow-500">✓</span>}
                  </div>

                  <p className={`text-sm ${isUnlocked ? 'text-gray-600' : 'text-gray-400'}`}>
                    {isUnlocked ? level.description : `Tarvitset ${level.requiredScore} pistettä`}
                  </p>

                  {/* Edistymispalkki */}
                  {isUnlocked && (
                    <div className="mt-2">
                      <div className="bg-gray-200 rounded-full h-2 overflow-hidden">
                        <motion.div
                          className={`h-full ${isComplete ? 'bg-yellow-400' : 'bg-blue-400'}`}
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ delay: index * 0.1 + 0.3 }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {progress}/10 oikeaa vastausta
                      </p>
                    </div>
                  )}
                </div>

                {isUnlocked && (
                  <motion.span
                    animate={{ x: [0, 5, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                    className="text-2xl text-blue-500"
                  >
                    →
                  </motion.span>
                )}
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
