// Vaikeustasojen määrittelyt
export const LEVELS = [
  {
    id: 1,
    name: 'Täydet tunnit',
    description: 'Opettele täydet tunnit!',
    icon: '🌟',
    requiredScore: 0,
    generateTime: () => ({
      hours: Math.floor(Math.random() * 12) + 1,
      minutes: 0
    })
  },
  {
    id: 2,
    name: 'Puolet tunnit',
    description: 'Nyt lisätään puolet!',
    icon: '⭐',
    requiredScore: 10,
    generateTime: () => ({
      hours: Math.floor(Math.random() * 12) + 1,
      minutes: Math.random() < 0.5 ? 0 : 30
    })
  },
  {
    id: 3,
    name: 'Varttitunnit',
    description: '15 ja 45 minuuttia mukaan!',
    icon: '🌙',
    requiredScore: 25,
    generateTime: () => ({
      hours: Math.floor(Math.random() * 12) + 1,
      minutes: [0, 15, 30, 45][Math.floor(Math.random() * 4)]
    })
  },
  {
    id: 4,
    name: 'Mestari',
    description: 'Kaikki sekaisin!',
    icon: '👑',
    requiredScore: 50,
    generateTime: () => ({
      hours: Math.floor(Math.random() * 12) + 1,
      minutes: [0, 15, 30, 45][Math.floor(Math.random() * 4)]
    })
  }
]

// Loppukoe-asetukset
export const FINAL_EXAM = {
  totalQuestions: 30,
  timePerQuestion: 15, // sekuntia
  prize: {
    name: 'Eevee-pehmolelu',
    icon: '🦊',
    description: 'Oikea Pokemon Eevee pehmolelu!'
  },
  // Generoi satunnainen aika (täydet, puolet tai varttitunnit)
  generateTime: () => ({
    hours: Math.floor(Math.random() * 12) + 1,
    minutes: [0, 15, 30, 45][Math.floor(Math.random() * 4)]
  })
}

// Muotoilee ajan merkkijonoksi
export function formatTime(hours, minutes) {
  const h = hours.toString().padStart(2, '0')
  const m = minutes.toString().padStart(2, '0')
  return `${h}:${m}`
}

// Luo väärät vastausvaihtoehdot
export function generateWrongAnswers(correctHours, correctMinutes, level) {
  const wrongAnswers = []
  const used = new Set()
  used.add(formatTime(correctHours, correctMinutes))

  while (wrongAnswers.length < 3) {
    let hours, minutes

    if (level === 1) {
      // Täydet tunnit - vain tunnit vaihtuvat
      hours = Math.floor(Math.random() * 12) + 1
      minutes = 0
    } else if (level === 2) {
      // Puolet tunnit
      hours = Math.floor(Math.random() * 12) + 1
      minutes = Math.random() < 0.5 ? 0 : 30
    } else {
      // Varttitunnit tai mestari
      hours = Math.floor(Math.random() * 12) + 1
      minutes = [0, 15, 30, 45][Math.floor(Math.random() * 4)]
    }

    const timeStr = formatTime(hours, minutes)
    if (!used.has(timeStr)) {
      used.add(timeStr)
      wrongAnswers.push({ hours, minutes })
    }
  }

  return wrongAnswers
}

// Luo väärät vastaukset loppukokeeseen
export function generateExamWrongAnswers(correctHours, correctMinutes) {
  const wrongAnswers = []
  const used = new Set()
  used.add(formatTime(correctHours, correctMinutes))

  while (wrongAnswers.length < 3) {
    const hours = Math.floor(Math.random() * 12) + 1
    const minutes = [0, 15, 30, 45][Math.floor(Math.random() * 4)]

    const timeStr = formatTime(hours, minutes)
    if (!used.has(timeStr)) {
      used.add(timeStr)
      wrongAnswers.push({ hours, minutes })
    }
  }

  return wrongAnswers
}

// Sekoittaa taulukon
export function shuffleArray(array) {
  const shuffled = [...array]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Laskee combo-kertoimen
export function getComboMultiplier(combo) {
  if (combo >= 10) return 3
  if (combo >= 5) return 2
  if (combo >= 2) return 1.5
  return 1
}

// Laskee pisteet
export function calculateScore(basePoints, combo, isFast) {
  const multiplier = getComboMultiplier(combo)
  const fastBonus = isFast ? 5 : 0
  return Math.round(basePoints * multiplier + fastBonus)
}

// Saavutukset
export const ACHIEVEMENTS = [
  { id: 'first_correct', name: 'Ensimmäinen!', icon: '🌟', description: 'Ensimmäinen oikea vastaus' },
  { id: 'combo_5', name: 'Tulessa!', icon: '🔥', description: '5 oikeaa peräkkäin' },
  { id: 'combo_10', name: 'Super Combo!', icon: '⚡', description: '10 oikeaa peräkkäin' },
  { id: 'level_1_complete', name: 'Tuntien hallitsija', icon: '🏆', description: 'Taso 1 suoritettu' },
  { id: 'level_2_complete', name: 'Puolien mestari', icon: '🏆', description: 'Taso 2 suoritettu' },
  { id: 'level_3_complete', name: 'Varttien velho', icon: '🏆', description: 'Taso 3 suoritettu' },
  { id: 'level_4_complete', name: 'Kellon kuningas!', icon: '👑', description: 'Kaikki tasot läpäisty' },
  { id: 'score_50', name: 'Tähti', icon: '⭐', description: '50 pistettä' },
  { id: 'score_100', name: 'Supertähti', icon: '💫', description: '100 pistettä' },
  { id: 'exam_passed', name: 'Eevee-mestari!', icon: '🦊', description: 'Loppukoe läpäisty - Eevee ansaittu!' },
]

// Avattavat hahmot
export const CHARACTERS = [
  { id: 'cat', name: 'Kisu', icon: '🐱', requiredScore: 0 },
  { id: 'dog', name: 'Koira', icon: '🐕', requiredScore: 20 },
  { id: 'owl', name: 'Pöllö', icon: '🦉', requiredScore: 40 },
  { id: 'unicorn', name: 'Yksisarvinen', icon: '🦄', requiredScore: 70 },
  { id: 'dragon', name: 'Lohikäärme', icon: '🐲', requiredScore: 100 },
  { id: 'eevee', name: 'Eevee', icon: '🦊', requiredScore: 999, examOnly: true },
]
