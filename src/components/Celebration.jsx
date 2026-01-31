import { motion, AnimatePresence } from 'framer-motion'

export default function Celebration({ achievements, onDismiss }) {
  if (achievements.length === 0) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
        onClick={onDismiss}
      >
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0 }}
          transition={{ type: 'spring', stiffness: 200 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-gradient-to-br from-yellow-300 to-orange-400 rounded-3xl p-8 shadow-2xl max-w-sm mx-4"
        >
          {/* Konfettia */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {[...Array(20)].map((_, i) => (
              <motion.span
                key={i}
                initial={{
                  x: '50%',
                  y: '50%',
                  scale: 0
                }}
                animate={{
                  x: `${Math.random() * 100}%`,
                  y: `${Math.random() * 100}%`,
                  scale: [0, 1, 0],
                  rotate: Math.random() * 360
                }}
                transition={{
                  duration: 1.5,
                  delay: i * 0.05
                }}
                className="absolute text-2xl"
              >
                {['⭐', '🎉', '✨', '🌟', '💫'][i % 5]}
              </motion.span>
            ))}
          </div>

          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="text-6xl text-center mb-4"
          >
            🎊
          </motion.div>

          <h2 className="text-2xl font-bold text-center text-white mb-6 drop-shadow-lg">
            Uusi saavutus!
          </h2>

          <div className="space-y-3">
            {achievements.map((achievement, index) => (
              <motion.div
                key={achievement.id || index}
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: index * 0.2 }}
                className="bg-white/90 rounded-xl p-4 flex items-center gap-3 shadow-lg"
              >
                <span className="text-4xl">{achievement.icon}</span>
                <div>
                  <p className="font-bold text-gray-800">{achievement.name}</p>
                  <p className="text-sm text-gray-600">{achievement.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDismiss}
            className="mt-6 w-full bg-white text-orange-600 font-bold py-3 rounded-xl shadow-lg hover:bg-gray-50 transition-colors"
          >
            Mahtavaa! Jatka pelaamista! 🎮
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
