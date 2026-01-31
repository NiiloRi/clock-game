import { useState, useEffect, useCallback, useRef } from 'react'
import {
  LEVELS,
  FINAL_EXAM,
  generateWrongAnswers,
  generateExamWrongAnswers,
  shuffleArray,
  calculateScore,
  ACHIEVEMENTS,
  CHARACTERS
} from '../utils/timeUtils'

const STORAGE_KEY = 'clock-game-progress'

const getInitialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Error loading saved state:', e)
  }

  return {
    totalScore: 0,
    highestLevel: 1,
    achievements: [],
    selectedCharacter: 'cat',
    unlockedCharacters: ['cat'],
    levelProgress: { 1: 0, 2: 0, 3: 0, 4: 0 },
    examPassed: false
  }
}

export function useGameState() {
  const [savedState, setSavedState] = useState(getInitialState)
  const [currentLevel, setCurrentLevel] = useState(1)
  const [currentTime, setCurrentTime] = useState({ hours: 3, minutes: 0 })
  const [answers, setAnswers] = useState([])
  const [combo, setCombo] = useState(0)
  const [sessionScore, setSessionScore] = useState(0)
  const [lastResult, setLastResult] = useState(null) // 'correct', 'wrong', 'timeout', null
  const [gameScreen, setGameScreen] = useState('menu') // 'menu', 'play', 'exam', 'examResult'
  const [newAchievements, setNewAchievements] = useState([])
  const [questionStartTime, setQuestionStartTime] = useState(Date.now())

  // Loppukoe-tila
  const [examQuestion, setExamQuestion] = useState(0) // 0-29
  const [examCorrect, setExamCorrect] = useState(0)
  const [examFailed, setExamFailed] = useState(false)
  const [timeLeft, setTimeLeft] = useState(450) // Kokonaisaika 30 x 15s = 450s
  const [examCombo, setExamCombo] = useState(0) // Combo loppukokeessa
  const [bonusTime, setBonusTime] = useState(0) // Näytetään kun saa bonusaikaa
  const timerRef = useRef(null)

  // Tallenna edistyminen
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(savedState))
  }, [savedState])

  // Ajastin loppukokeessa - kokonaisaika koko kokeelle
  useEffect(() => {
    if (gameScreen === 'exam' && !examFailed) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            // Aika loppui!
            clearInterval(timerRef.current)
            setLastResult('timeout')
            setExamFailed(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
      }
    }
  }, [gameScreen, examFailed])

  // Generoi uusi kysymys
  const generateQuestion = useCallback((level = currentLevel) => {
    const levelData = LEVELS[level - 1]
    const time = levelData.generateTime()
    const wrongAnswers = generateWrongAnswers(time.hours, time.minutes, level)
    const allAnswers = shuffleArray([
      time,
      ...wrongAnswers
    ])

    setCurrentTime(time)
    setAnswers(allAnswers)
    setLastResult(null)
    setQuestionStartTime(Date.now())
  }, [currentLevel])

  // Generoi loppukoekysymys
  const generateExamQuestion = useCallback(() => {
    const time = FINAL_EXAM.generateTime()
    const wrongAnswers = generateExamWrongAnswers(time.hours, time.minutes)
    const allAnswers = shuffleArray([
      time,
      ...wrongAnswers
    ])

    setCurrentTime(time)
    setAnswers(allAnswers)
    setLastResult(null)
    setBonusTime(0)
  }, [])

  // Tarkista vastaus (normaali peli)
  const checkAnswer = useCallback((selectedHours, selectedMinutes) => {
    const isCorrect = selectedHours === currentTime.hours &&
                      selectedMinutes === currentTime.minutes

    const responseTime = Date.now() - questionStartTime
    const isFast = responseTime < 3000 // Alle 3 sekuntia = nopea

    if (isCorrect) {
      const newCombo = combo + 1
      setCombo(newCombo)

      const points = calculateScore(10, newCombo, isFast)
      const newSessionScore = sessionScore + points
      const newTotalScore = savedState.totalScore + points

      setSessionScore(newSessionScore)
      setLastResult('correct')

      // Päivitä tallennettu tila
      const newAchievementsList = []
      const currentAchievements = [...savedState.achievements]
      const newUnlockedCharacters = [...savedState.unlockedCharacters]

      // Tarkista saavutukset
      if (!currentAchievements.includes('first_correct')) {
        currentAchievements.push('first_correct')
        newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'first_correct'))
      }
      if (newCombo >= 5 && !currentAchievements.includes('combo_5')) {
        currentAchievements.push('combo_5')
        newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'combo_5'))
      }
      if (newCombo >= 10 && !currentAchievements.includes('combo_10')) {
        currentAchievements.push('combo_10')
        newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'combo_10'))
      }
      if (newTotalScore >= 50 && !currentAchievements.includes('score_50')) {
        currentAchievements.push('score_50')
        newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'score_50'))
      }
      if (newTotalScore >= 100 && !currentAchievements.includes('score_100')) {
        currentAchievements.push('score_100')
        newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'score_100'))
      }

      // Tarkista uudet hahmot
      CHARACTERS.forEach(char => {
        if (!char.examOnly && newTotalScore >= char.requiredScore && !newUnlockedCharacters.includes(char.id)) {
          newUnlockedCharacters.push(char.id)
          newAchievementsList.push({ ...char, name: `${char.name} avattu!` })
        }
      })

      // Päivitä tason edistyminen
      const newLevelProgress = { ...savedState.levelProgress }
      newLevelProgress[currentLevel] = (newLevelProgress[currentLevel] || 0) + 1

      // Tarkista tason suoritus (10 oikeaa vastausta per taso)
      if (newLevelProgress[currentLevel] >= 10) {
        const achievementId = `level_${currentLevel}_complete`
        if (!currentAchievements.includes(achievementId)) {
          const achievement = ACHIEVEMENTS.find(a => a.id === achievementId)
          if (achievement) {
            currentAchievements.push(achievementId)
            newAchievementsList.push(achievement)
          }
        }
      }

      // Tarkista uudet avattavat tasot
      let newHighestLevel = savedState.highestLevel
      LEVELS.forEach(level => {
        if (newTotalScore >= level.requiredScore && level.id > newHighestLevel) {
          newHighestLevel = level.id
        }
      })

      setNewAchievements(newAchievementsList)

      setSavedState({
        ...savedState,
        totalScore: newTotalScore,
        highestLevel: newHighestLevel,
        achievements: currentAchievements,
        unlockedCharacters: newUnlockedCharacters,
        levelProgress: newLevelProgress
      })

      // Generoi uusi kysymys pienen viiveen jälkeen
      setTimeout(() => generateQuestion(), 1200)

      return { correct: true, points, combo: newCombo, isFast }
    } else {
      setCombo(0)
      setLastResult('wrong')

      // Generoi uusi kysymys pienen viiveen jälkeen
      setTimeout(() => generateQuestion(), 1500)

      return { correct: false, points: 0, combo: 0 }
    }
  }, [currentTime, combo, sessionScore, savedState, currentLevel, questionStartTime, generateQuestion])

  // Tarkista loppukoevastaus
  const checkExamAnswer = useCallback((selectedHours, selectedMinutes) => {
    const isCorrect = selectedHours === currentTime.hours &&
                      selectedMinutes === currentTime.minutes

    if (isCorrect) {
      setLastResult('correct')
      const newCorrect = examCorrect + 1
      setExamCorrect(newCorrect)

      // Päivitä combo
      const newCombo = examCombo + 1
      setExamCombo(newCombo)

      // 5 kombosta +10 sekuntia bonusaikaa
      if (newCombo > 0 && newCombo % 5 === 0) {
        setTimeLeft(prev => prev + 10)
        setBonusTime(10)
      }

      // Tarkista onko koe läpäisty
      if (examQuestion + 1 >= FINAL_EXAM.totalQuestions) {
        // LÄPÄISTY!
        if (timerRef.current) {
          clearInterval(timerRef.current)
        }
        setTimeout(() => {
          const newAchievementsList = []
          const currentAchievements = [...savedState.achievements]
          const newUnlockedCharacters = [...savedState.unlockedCharacters]

          if (!currentAchievements.includes('exam_passed')) {
            currentAchievements.push('exam_passed')
            newAchievementsList.push(ACHIEVEMENTS.find(a => a.id === 'exam_passed'))
          }

          if (!newUnlockedCharacters.includes('eevee')) {
            newUnlockedCharacters.push('eevee')
          }

          setSavedState({
            ...savedState,
            achievements: currentAchievements,
            unlockedCharacters: newUnlockedCharacters,
            examPassed: true
          })

          setNewAchievements(newAchievementsList)
          setGameScreen('examResult')
        }, 1000)
      } else {
        // Seuraava kysymys
        setTimeout(() => {
          setExamQuestion(prev => prev + 1)
          generateExamQuestion()
        }, 1000)
      }
    } else {
      // Väärä vastaus - combo nollautuu
      setExamCombo(0)
      setLastResult('wrong')
      setExamFailed(true)
      if (timerRef.current) {
        clearInterval(timerRef.current)
      }
    }
  }, [currentTime, examCorrect, examQuestion, examCombo, savedState, generateExamQuestion])

  // Aloita peli
  const startGame = useCallback((level) => {
    setCurrentLevel(level)
    setCombo(0)
    setSessionScore(0)
    setGameScreen('play')
    generateQuestion(level)
  }, [generateQuestion])

  // Aloita loppukoe
  const startExam = useCallback(() => {
    setExamQuestion(0)
    setExamCorrect(0)
    setExamFailed(false)
    setExamCombo(0)
    setBonusTime(0)
    setTimeLeft(450) // 30 x 15s = 450s kokonaisaika
    setGameScreen('exam')
    generateExamQuestion()
  }, [generateExamQuestion])

  // Palaa valikkoon
  const goToMenu = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
    }
    setGameScreen('menu')
    setCombo(0)
    setSessionScore(0)
    setNewAchievements([])
    setExamFailed(false)
  }, [])

  // Vaihda hahmoa
  const selectCharacter = useCallback((charId) => {
    if (savedState.unlockedCharacters.includes(charId)) {
      setSavedState({ ...savedState, selectedCharacter: charId })
    }
  }, [savedState])

  // Nollaa peli (kehitykseen)
  const resetGame = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setSavedState(getInitialState())
  }, [])

  // Tarkista onko loppukoe avattu (kaikki tasot läpäisty)
  const isExamUnlocked = savedState.levelProgress[1] >= 10 &&
                         savedState.levelProgress[2] >= 10 &&
                         savedState.levelProgress[3] >= 10

  return {
    // Tallennettu tila
    totalScore: savedState.totalScore,
    highestLevel: savedState.highestLevel,
    achievements: savedState.achievements,
    selectedCharacter: savedState.selectedCharacter,
    unlockedCharacters: savedState.unlockedCharacters,
    levelProgress: savedState.levelProgress,
    examPassed: savedState.examPassed,

    // Pelin tila
    currentLevel,
    currentTime,
    answers,
    combo,
    sessionScore,
    lastResult,
    gameScreen,
    newAchievements,

    // Loppukoe-tila
    examQuestion,
    examCorrect,
    examFailed,
    timeLeft,
    examCombo,
    bonusTime,
    isExamUnlocked,

    // Toiminnot
    startGame,
    startExam,
    checkAnswer,
    checkExamAnswer,
    goToMenu,
    selectCharacter,
    resetGame,
    setGameScreen,
    setNewAchievements
  }
}
