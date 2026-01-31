import { motion } from 'framer-motion'
import { formatTime } from '../utils/timeUtils'

export default function AnswerButtons({ answers, onAnswer, disabled, correctTime, lastResult }) {
  return (
    <div className="grid grid-cols-2 gap-4 w-full max-w-md">
      {answers.map((answer, index) => {
        const isCorrect = answer.hours === correctTime.hours &&
                         answer.minutes === correctTime.minutes
        const showResult = lastResult !== null

        let buttonClass = 'bg-white hover:bg-blue-50 border-blue-300 text-blue-800'

        if (showResult) {
          if (isCorrect) {
            buttonClass = 'bg-green-400 border-green-500 text-white'
          } else if (!isCorrect && lastResult === 'wrong') {
            buttonClass = 'bg-gray-200 border-gray-300 text-gray-500'
          }
        }

        return (
          <motion.button
            key={`${answer.hours}-${answer.minutes}-${index}`}
            onClick={() => !disabled && onAnswer(answer.hours, answer.minutes)}
            disabled={disabled}
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: index * 0.1, type: 'spring' }}
            whileHover={!disabled ? { scale: 1.05 } : {}}
            whileTap={!disabled ? { scale: 0.95 } : {}}
            className={`
              ${buttonClass}
              border-4 rounded-2xl p-6 text-3xl font-bold
              shadow-lg transition-colors duration-200
              disabled:cursor-not-allowed
              ${showResult && isCorrect ? 'ring-4 ring-green-300 ring-opacity-50' : ''}
            `}
          >
            <motion.span
              animate={showResult && isCorrect ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              {formatTime(answer.hours, answer.minutes)}
            </motion.span>

            {showResult && isCorrect && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="ml-2"
              >
                ✓
              </motion.span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
