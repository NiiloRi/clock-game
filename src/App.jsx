import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Clock from './components/Clock'
import ComboMeter from './components/ComboMeter'
import AnswerButtons from './components/AnswerButtons'
import LevelSelect from './components/LevelSelect'
import Achievements from './components/Achievements'
import Celebration from './components/Celebration'
import Timer from './components/Timer'
import { ComboExplosion } from './components/ParticleExplosion'
import ConfettiCelebration from './components/ConfettiCelebration'
import SandBottle from './components/SandBottle'
import { useGameState } from './hooks/useGameState'
import { CHARACTERS, LEVELS, FINAL_EXAM } from './utils/timeUtils'

function App() {
  const {
    totalScore,
    highestLevel,
    achievements,
    selectedCharacter,
    unlockedCharacters,
    levelProgress,
    examPassed,
    currentLevel,
    currentTime,
    answers,
    combo,
    sessionScore,
    lastResult,
    gameScreen,
    newAchievements,
    examQuestion,
    examCorrect,
    examFailed,
    timeLeft,
    examCombo,
    bonusTime,
    isExamUnlocked,
    startGame,
    startExam,
    checkAnswer,
    checkExamAnswer,
    goToMenu,
    selectCharacter,
    setGameScreen,
    setNewAchievements
  } = useGameState()

  const [showAchievements, setShowAchievements] = useState(false)

  const currentCharacter = CHARACTERS.find(c => c.id === selectedCharacter)
  const currentLevelData = LEVELS[currentLevel - 1]

  return (
    <div className="min-h-screen flex flex-col">
      {/* Yläpalkki */}
      <header className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 shadow-lg">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="text-3xl"
            >
              ⏰
            </motion.span>
            <h1 className="text-xl md:text-2xl font-bold text-white drop-shadow">
              Kellopeli
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowAchievements(true)}
              className="text-2xl"
            >
              {currentCharacter?.icon || '🐱'}
            </motion.button>

            <div className="bg-white/20 rounded-full px-4 py-2">
              <span className="text-white font-bold">⭐ {totalScore}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Pääsisältö */}
      <main className="flex-1 flex flex-col items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {gameScreen === 'menu' && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full max-w-lg"
            >
              {/* Tervetuloa-viesti */}
              <div className="text-center mb-8">
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="text-6xl mb-4"
                >
                  {currentCharacter?.icon}
                </motion.div>
                <h2 className="text-3xl font-bold text-blue-800 mb-2">
                  Hei, kellon opettelija!
                </h2>
                <p className="text-gray-600">
                  Opettele lukemaan kelloa ja kerää pisteitä!
                </p>
              </div>

              <LevelSelect
                onSelectLevel={startGame}
                highestLevel={highestLevel}
                totalScore={totalScore}
                levelProgress={levelProgress}
              />

              {/* Loppukoe-nappi */}
              <motion.button
                whileHover={isExamUnlocked ? { scale: 1.02 } : {}}
                whileTap={isExamUnlocked ? { scale: 0.98 } : {}}
                onClick={() => isExamUnlocked && startExam()}
                disabled={!isExamUnlocked}
                className={`
                  mt-6 w-full py-5 rounded-2xl shadow-lg border-4 transition-all
                  ${isExamUnlocked
                    ? examPassed
                      ? 'bg-gradient-to-r from-yellow-300 to-orange-400 border-yellow-500 cursor-pointer'
                      : 'bg-gradient-to-r from-purple-500 to-pink-500 border-purple-600 cursor-pointer hover:from-purple-600 hover:to-pink-600'
                    : 'bg-gray-200 border-gray-300 cursor-not-allowed opacity-60'
                  }
                `}
              >
                <div className="flex items-center justify-center gap-3">
                  <span className="text-4xl">{isExamUnlocked ? '🦊' : '🔒'}</span>
                  <div className="text-left">
                    <p className={`text-xl font-bold ${isExamUnlocked ? 'text-white' : 'text-gray-500'}`}>
                      {examPassed ? '✓ Loppukoe läpäisty!' : 'Loppukoe'}
                    </p>
                    <p className={`text-sm ${isExamUnlocked ? 'text-white/80' : 'text-gray-400'}`}>
                      {isExamUnlocked
                        ? examPassed
                          ? 'Eevee-pehmolelu ansaittu!'
                          : '30 kysymystä, palkintona Eevee-pehmolelu!'
                        : 'Läpäise tasot 1-3 ensin'}
                    </p>
                  </div>
                </div>
              </motion.button>

              {/* Saavutus-nappi */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowAchievements(true)}
                className="mt-4 w-full bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-bold py-4 rounded-2xl shadow-lg"
              >
                🏆 Saavutukset & Hahmot
              </motion.button>
            </motion.div>
          )}

          {gameScreen === 'play' && (
            <motion.div
              key="play"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg flex flex-col items-center gap-6"
            >
              {/* Tason tiedot */}
              <div className="w-full flex justify-between items-center bg-white/80 rounded-2xl p-4 shadow-lg">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{currentLevelData?.icon}</span>
                  <span className="font-bold text-blue-800">
                    Taso {currentLevel}: {currentLevelData?.name}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">Pisteet tällä kierroksella</p>
                  <p className="text-xl font-bold text-blue-600">{sessionScore}</p>
                </div>
              </div>

              {/* Combo-mittari ja partikkelit */}
              <div className="relative">
                <ComboMeter combo={combo} lastResult={lastResult} />
                <ComboExplosion combo={combo} lastResult={lastResult} />
              </div>

              {/* Kysymys */}
              <motion.div
                key={`${currentTime.hours}-${currentTime.minutes}`}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-white rounded-3xl p-6 shadow-xl"
              >
                <p className="text-center text-lg text-gray-600 mb-4">
                  Paljonko kello on?
                </p>
                <Clock hours={currentTime.hours} minutes={currentTime.minutes} />
              </motion.div>

              {/* Vastausvaihtoehdot */}
              <AnswerButtons
                answers={answers}
                onAnswer={checkAnswer}
                disabled={lastResult !== null}
                correctTime={currentTime}
                lastResult={lastResult}
              />

              {/* Takaisin-nappi */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToMenu}
                className="mt-4 text-gray-500 hover:text-gray-700 font-medium"
              >
                ← Takaisin valikkoon
              </motion.button>
            </motion.div>
          )}

          {gameScreen === 'exam' && (
            <motion.div
              key="exam"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="w-full max-w-lg flex flex-col items-center gap-4"
            >
              {/* Loppukoe-otsikko */}
              <div className="w-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-4 shadow-lg text-white">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">🦊</span>
                    <div>
                      <h2 className="font-bold text-lg">Loppukoe</h2>
                      <p className="text-sm text-white/80">Palkinto: Eevee-pehmolelu!</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold">{examQuestion + 1}/{FINAL_EXAM.totalQuestions}</p>
                    <p className="text-sm text-white/80">kysymystä</p>
                  </div>
                </div>
              </div>

              {/* Ajastin */}
              {!examFailed && lastResult === null && (
                <Timer timeLeft={timeLeft} maxTime={450} combo={examCombo} bonusTime={bonusTime} />
              )}

              {/* Epäonnistuminen */}
              {examFailed && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="w-full bg-red-100 border-4 border-red-400 rounded-2xl p-6 text-center"
                >
                  <span className="text-6xl block mb-4">😢</span>
                  <h3 className="text-2xl font-bold text-red-600 mb-2">
                    {lastResult === 'timeout' ? 'Aika loppui!' : 'Väärin meni!'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Sait {examCorrect}/{examQuestion + 1} oikein. Harjoittele vielä ja yritä uudestaan!
                  </p>
                  <div className="flex gap-4 justify-center">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={goToMenu}
                      className="bg-gray-500 text-white font-bold py-3 px-6 rounded-xl"
                    >
                      Takaisin
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={startExam}
                      className="bg-purple-500 text-white font-bold py-3 px-6 rounded-xl"
                    >
                      Yritä uudestaan
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* Kello, hiekkanalle ja vastaukset */}
              {!examFailed && (
                <>
                  <div className="flex flex-col md:flex-row items-center gap-6 w-full justify-center">
                    {/* Hiekkanalle - edistyminen */}
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="order-2 md:order-1"
                    >
                      <SandBottle
                        progress={examCorrect}
                        total={FINAL_EXAM.totalQuestions}
                      />
                    </motion.div>

                    {/* Kello */}
                    <motion.div
                      key={`exam-${examQuestion}`}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white rounded-3xl p-6 shadow-xl order-1 md:order-2"
                    >
                      <p className="text-center text-lg text-gray-600 mb-4">
                        Paljonko kello on?
                      </p>
                      <Clock hours={currentTime.hours} minutes={currentTime.minutes} />
                    </motion.div>
                  </div>

                  <AnswerButtons
                    answers={answers}
                    onAnswer={checkExamAnswer}
                    disabled={lastResult !== null}
                    correctTime={currentTime}
                    lastResult={lastResult}
                  />
                </>
              )}

              {/* Takaisin-nappi */}
              {!examFailed && (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={goToMenu}
                  className="mt-2 text-gray-500 hover:text-gray-700 font-medium"
                >
                  ← Keskeytä koe
                </motion.button>
              )}
            </motion.div>
          )}

          {gameScreen === 'examResult' && (
            <motion.div
              key="examResult"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-lg text-center"
            >
              {/* Canvas-pohjainen konfetti-animaatio */}
              <ConfettiCelebration active={true} particleCount={200} duration={8000} />

              <div className="flex flex-col md:flex-row items-center justify-center gap-8 mb-6">
                {/* Täysi hiekkanalle */}
                <motion.div
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.3 }}
                >
                  <SandBottle progress={30} total={30} />
                </motion.div>

                <div>
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                    className="text-8xl mb-4"
                  >
                    🦊
                  </motion.div>

                  <h2 className="text-4xl font-bold text-purple-600 mb-4">
                    ONNEKSI OLKOON!
                  </h2>

                  <p className="text-xl text-gray-700">
                    Läpäisit loppukokeen täydellisesti!<br />
                    <strong>30/30 oikein!</strong>
                  </p>
                </div>
              </div>

              <motion.div
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="bg-gradient-to-r from-yellow-300 to-orange-400 rounded-3xl p-8 shadow-2xl mb-8"
              >
                <p className="text-2xl font-bold text-white mb-2">
                  🎁 Palkintosi:
                </p>
                <p className="text-3xl font-bold text-white">
                  Pokemon Eevee -pehmolelu!
                </p>
                <p className="text-white/80 mt-2">
                  Kysy äidiltä tai isältä milloin saat palkintosi!
                </p>
              </motion.div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={goToMenu}
                className="bg-purple-500 text-white font-bold py-4 px-8 rounded-2xl shadow-lg text-xl"
              >
                Takaisin etusivulle
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Saavutukset-modaali */}
      <AnimatePresence>
        {showAchievements && (
          <Achievements
            achievements={achievements}
            unlockedCharacters={unlockedCharacters}
            selectedCharacter={selectedCharacter}
            onSelectCharacter={selectCharacter}
            onClose={() => setShowAchievements(false)}
          />
        )}
      </AnimatePresence>

      {/* Uusi saavutus -juhla */}
      <Celebration
        achievements={newAchievements}
        onDismiss={() => setNewAchievements([])}
      />
    </div>
  )
}

export default App
