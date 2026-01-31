import { motion } from 'framer-motion'
import { ACHIEVEMENTS, CHARACTERS } from '../utils/timeUtils'

export default function Achievements({
  achievements,
  unlockedCharacters,
  selectedCharacter,
  onSelectCharacter,
  onClose
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.8, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-3xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-blue-800">Saavutukset & Hahmot</h2>
          <button
            onClick={onClose}
            className="text-2xl text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Hahmot */}
        <div className="mb-8">
          <h3 className="text-lg font-bold text-gray-700 mb-4">Valitse hahmosi</h3>
          <div className="flex flex-wrap gap-3">
            {CHARACTERS.map((char) => {
              const isUnlocked = unlockedCharacters.includes(char.id)
              const isSelected = selectedCharacter === char.id

              return (
                <motion.button
                  key={char.id}
                  onClick={() => isUnlocked && onSelectCharacter(char.id)}
                  whileHover={isUnlocked ? { scale: 1.1 } : {}}
                  whileTap={isUnlocked ? { scale: 0.9 } : {}}
                  className={`
                    p-4 rounded-2xl border-4 transition-all
                    ${isUnlocked
                      ? isSelected
                        ? 'bg-blue-100 border-blue-500 shadow-lg'
                        : 'bg-white border-gray-200 hover:border-blue-300'
                      : 'bg-gray-100 border-gray-200 opacity-50 cursor-not-allowed'
                    }
                  `}
                >
                  <span className="text-4xl block">{isUnlocked ? char.icon : '🔒'}</span>
                  <span className={`text-sm mt-1 block ${isUnlocked ? 'text-gray-700' : 'text-gray-400'}`}>
                    {char.name}
                  </span>
                  {!isUnlocked && (
                    <span className="text-xs text-gray-400">
                      {char.examOnly ? 'Loppukoe' : `${char.requiredScore}p`}
                    </span>
                  )}
                </motion.button>
              )
            })}
          </div>
        </div>

        {/* Saavutukset */}
        <div>
          <h3 className="text-lg font-bold text-gray-700 mb-4">Saavutukset</h3>
          <div className="grid grid-cols-2 gap-3">
            {ACHIEVEMENTS.map((achievement) => {
              const isUnlocked = achievements.includes(achievement.id)

              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`
                    p-3 rounded-xl border-2
                    ${isUnlocked
                      ? 'bg-yellow-50 border-yellow-300'
                      : 'bg-gray-50 border-gray-200 opacity-50'
                    }
                  `}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {isUnlocked ? achievement.icon : '❓'}
                    </span>
                    <div>
                      <p className={`font-bold text-sm ${isUnlocked ? 'text-gray-800' : 'text-gray-400'}`}>
                        {isUnlocked ? achievement.name : '???'}
                      </p>
                      <p className="text-xs text-gray-500">
                        {isUnlocked ? achievement.description : 'Lukitsematon'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
