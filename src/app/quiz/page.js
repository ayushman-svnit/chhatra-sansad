'use client'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { FaTrophy, FaStar, FaRedo, FaHome, FaChevronRight, FaScroll, FaLandmark, FaVoteYea, FaBalanceScale } from 'react-icons/fa'

const SET_ICONS = {
  parliament: <FaLandmark className="text-gold text-3xl" />,
  constitution: <FaBalanceScale className="text-gold text-3xl" />,
  democracy: <FaVoteYea className="text-gold text-3xl" />,
}

const QUIZ_SETS = [
  {
    id: 1,
    title: 'Indian Parliament Basics',
    icon: 'parliament',
    desc: 'Test your knowledge of the Indian Parliament structure',
    questions: [
      { q: 'What is the lower house of the Indian Parliament called?', options: ['Rajya Sabha', 'Lok Sabha', 'Vidhan Sabha', 'Panchayat Sabha'], answer: 1 },
      { q: 'What is the upper house of the Indian Parliament called?', options: ['Lok Sabha', 'Rajya Sabha', 'Vidhan Parishad', 'Legislative Assembly'], answer: 1 },
      { q: 'Who presides over the Lok Sabha?', options: ['Prime Minister', 'President', 'Speaker of Lok Sabha', 'Chief Justice'], answer: 2 },
      { q: 'The Parliament of India consists of how many parts?', options: ['2', '3', '4', '5'], answer: 1 },
      { q: 'How long is the term of Lok Sabha normally?', options: ['4 years', '5 years', '6 years', '7 years'], answer: 1 },
      { q: 'Who is the head of the Indian state?', options: ['Prime Minister', 'President', 'Speaker', 'Governor'], answer: 1 },
      { q: 'Which house cannot be dissolved?', options: ['Lok Sabha', 'Rajya Sabha', 'Vidhan Sabha', 'Both A and B'], answer: 1 },
      { q: 'How many members are currently in Lok Sabha?', options: ['543', '545', '550', '552'], answer: 0 },
      { q: 'The Speaker of Lok Sabha is elected by:', options: ['President', 'Members of Lok Sabha', 'Prime Minister', 'Supreme Court'], answer: 1 },
      { q: 'Where is the Parliament of India located?', options: ['Mumbai', 'Kolkata', 'New Delhi', 'Lucknow'], answer: 2 },
    ]
  },
  {
    id: 2,
    title: 'Indian Constitution & Governance',
    icon: 'constitution',
    desc: 'How well do you know the Constitution of India?',
    questions: [
      { q: 'When was the Constitution of India adopted?', options: ['15 August 1947', '26 January 1950', '26 November 1949', '2 October 1950'], answer: 2 },
      { q: 'When did the Constitution of India come into force?', options: ['15 August 1947', '26 January 1950', '26 November 1949', '2 October 1950'], answer: 1 },
      { q: 'Who is known as the Father of the Indian Constitution?', options: ['Mahatma Gandhi', 'B.R. Ambedkar', 'Jawaharlal Nehru', 'Sardar Patel'], answer: 1 },
      { q: 'Fundamental Rights are mentioned in which part of the Constitution?', options: ['Part I', 'Part II', 'Part III', 'Part IV'], answer: 2 },
      { q: 'Directive Principles of State Policy are in:', options: ['Part IV', 'Part III', 'Part II', 'Part V'], answer: 0 },
      { q: 'Who appoints the Prime Minister of India?', options: ['Chief Justice', 'President', 'Parliament', 'Election Commission'], answer: 1 },
      { q: 'The Prime Minister is the leader of:', options: ['Judiciary', 'Legislature', 'Executive', 'Election Commission'], answer: 2 },
      { q: 'Which body conducts elections in India?', options: ['Supreme Court', 'Election Commission', 'Lok Sabha', 'President'], answer: 1 },
      { q: 'Which article guarantees freedom of speech?', options: ['Article 14', 'Article 19', 'Article 21', 'Article 32'], answer: 1 },
      { q: 'The Supreme Court of India is located in:', options: ['Mumbai', 'Delhi', 'Kolkata', 'Chennai'], answer: 1 },
    ]
  },
  {
    id: 3,
    title: 'Politics, Leadership & Democracy',
    icon: 'democracy',
    desc: 'Explore the foundations of Indian democracy',
    questions: [
      { q: 'Who was the first Prime Minister of India?', options: ['Sardar Patel', 'Jawaharlal Nehru', 'Rajendra Prasad', 'Lal Bahadur Shastri'], answer: 1 },
      { q: 'Who was the first President of India?', options: ['Dr. Rajendra Prasad', 'S. Radhakrishnan', 'Zakir Hussain', 'V.V. Giri'], answer: 0 },
      { q: 'Which system of government does India follow?', options: ['Presidential', 'Parliamentary', 'Monarchy', 'Military'], answer: 1 },
      { q: 'What is the voting age in India?', options: ['16', '18', '20', '21'], answer: 1 },
      { q: 'The Indian democracy is based on:', options: ['One party rule', 'Multi-party system', 'Military rule', 'Monarchy'], answer: 1 },
      { q: 'Who controls the debates in Lok Sabha?', options: ['Prime Minister', 'President', 'Speaker', 'Governor'], answer: 2 },
      { q: 'What does democracy mean?', options: ['Rule by army', 'Rule by king', 'Rule by the people', 'Rule by judges'], answer: 2 },
      { q: 'What is the main role of opposition in parliament?', options: ['Make laws alone', 'Question the government', 'Control the judiciary', 'Conduct elections'], answer: 1 },
      { q: 'What is the main purpose of debates in parliament?', options: ['Entertainment', 'Decision making and discussion', 'Elections', 'Judiciary work'], answer: 1 },
      { q: 'Which symbol represents democracy in elections?', options: ['Crown', 'Ballot / Vote', 'Sword', 'Flag'], answer: 1 },
    ]
  }
]

const OPTION_LABELS = ['A', 'B', 'C', 'D']

export default function QuizPage() {
  const [phase, setPhase] = useState('select') // select | playing | result
  const [selectedSet, setSelectedSet] = useState(null)
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState([]) // track per-question result

  const startQuiz = (set) => {
    setSelectedSet(set)
    setCurrentQ(0)
    setSelected(null)
    setAnswered(false)
    setScore(0)
    setAnswers([])
    setPhase('playing')
  }

  const handleSelect = (idx) => {
    if (answered) return
    setSelected(idx)
    setAnswered(true)
    const correct = idx === selectedSet.questions[currentQ].answer
    if (correct) setScore(s => s + 1)
    setAnswers(a => [...a, { selected: idx, correct }])
  }

  const handleNext = () => {
    if (currentQ + 1 >= selectedSet.questions.length) {
      setPhase('result')
    } else {
      setCurrentQ(q => q + 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  const getScoreLabel = (s) => {
    if (s === 10) return { label: 'Perfect Score!', color: 'text-gold' }
    if (s >= 8) return { label: 'Excellent!', color: 'text-gold' }
    if (s >= 6) return { label: 'Good Job!', color: 'text-softGray' }
    if (s >= 4) return { label: 'Keep Practicing', color: 'text-warmGray' }
    return { label: 'Try Again!', color: 'text-warmGray' }
  }

  // ── SET SELECTION ──
  if (phase === 'select') {
    return (
      <main className="min-h-screen bg-deepBlack pt-16 md:pt-20 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 30%, rgba(199,147,48,0.09) 0%, transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '55px 55px'
          }} />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[300, 500, 700].map((size, i) => (
            <motion.div key={size} className="absolute rounded-full border border-gold/10"
              style={{ width: size, height: size }}
              animate={{ scale: [1, 1.04, 1], opacity: [0.25, 0.08, 0.25] }}
              transition={{ duration: 5 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 1 }} />
          ))}
        </div>
        <div className="container mx-auto px-4 py-10 max-w-[900px] relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
            <p className="text-gold text-2xl sm:text-3xl font-bold mb-3 font-hindi">छात्र संसद</p>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold font-cinzel mb-4">Knowledge Quiz</h1>
            <p className="text-softGray text-base md:text-lg max-w-md mx-auto">
              Test your knowledge of Indian Parliament, Constitution & Democracy. Choose a set to begin.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-3 gap-4 md:gap-6">
            {QUIZ_SETS.map((set, i) => (
              <motion.div
                key={set.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                onClick={() => startQuiz(set)}
                className="group cursor-pointer rounded-2xl p-6 md:p-7 relative overflow-hidden transition-all duration-300"
                style={{ background: '#16120F', border: '1px solid #413A30' }}
              >
                {/* hover glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ background: 'radial-gradient(ellipse at top, rgba(199,147,48,0.08) 0%, transparent 70%)' }} />
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

                <div className="mb-4">{SET_ICONS[set.icon]}</div>
                <p className="text-gold/50 text-xs uppercase tracking-widest mb-2 font-cinzel">Set {set.id}</p>
                <h2 className="text-white text-lg md:text-xl font-bold mb-3 group-hover:text-gold transition-colors font-cinzel leading-snug">
                  {set.title}
                </h2>
                <p className="text-warmGray text-sm md:text-base leading-relaxed mb-5">{set.desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-gold/60 text-sm">10 Questions</span>
                  <div className="flex items-center gap-1 text-gold text-sm font-semibold group-hover:gap-2 transition-all">
                    Start <FaChevronRight className="text-xs" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link href="/" className="text-gold/50 hover:text-gold text-xs uppercase tracking-wider transition-colors">
              ← Back to Home
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // ── PLAYING ──
  if (phase === 'playing') {
    const q = selectedSet.questions[currentQ]
    const progress = ((currentQ) / selectedSet.questions.length) * 100

    return (
      <main className="min-h-screen bg-deepBlack pt-16 md:pt-20 flex items-start justify-center relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 60% 50% at 50% 20%, rgba(199,147,48,0.07) 0%, transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '55px 55px'
          }} />
        <div className="w-full max-w-[680px] px-4 py-8 md:py-12 relative z-10">

          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-gold/50 text-sm uppercase tracking-widest font-cinzel">{selectedSet.title}</p>
            </div>
            <div className="flex items-center gap-2">
              <FaStar className="text-gold text-base" />
              <span className="text-gold font-bold text-base">{score}</span>
              <span className="text-warmGray text-sm">/ {currentQ}</span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1 bg-mutedBrown/30 rounded-full mb-6 overflow-hidden">
            <motion.div
              className="h-full bg-gold rounded-full"
              initial={{ width: `${progress}%` }}
              animate={{ width: `${((currentQ + 1) / selectedSet.questions.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          {/* Question card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentQ}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25 }}
            >
              <div className="rounded-2xl p-5 sm:p-7 mb-5"
                style={{ background: '#16120F', border: '1px solid #413A30' }}>
                <div className="flex items-start gap-3 mb-6">
                  <span className="text-gold font-bold text-base font-cinzel mt-0.5 flex-shrink-0">
                    Q{currentQ + 1}
                  </span>
                  <h2 className="text-white text-lg sm:text-xl md:text-2xl font-semibold leading-snug">
                    {q.q}
                  </h2>
                </div>

                <div className="space-y-3">
                  {q.options.map((opt, idx) => {
                    const isCorrect = idx === q.answer
                    const isSelected = idx === selected
                    let borderColor = '#413A30'
                    let bg = 'transparent'
                    let textColor = 'text-softGray'

                    if (answered) {
                      if (isCorrect) { borderColor = '#C79330'; bg = 'rgba(199,147,48,0.12)'; textColor = 'text-gold' }
                      else if (isSelected && !isCorrect) { borderColor = '#7f1d1d'; bg = 'rgba(127,29,29,0.2)'; textColor = 'text-red-400' }
                    } else if (isSelected) {
                      borderColor = '#C79330'; bg = 'rgba(199,147,48,0.08)'
                    }

                    return (
                      <motion.button
                        key={idx}
                        whileHover={!answered ? { scale: 1.01 } : {}}
                        whileTap={!answered ? { scale: 0.99 } : {}}
                        onClick={() => handleSelect(idx)}
                        disabled={answered}
                        className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${textColor} ${answered ? 'cursor-default' : 'cursor-pointer hover:border-gold/50'}`}
                        style={{ border: `1px solid ${borderColor}`, background: bg }}
                      >
                        <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{ background: answered && isCorrect ? '#C79330' : '#413A30', color: answered && isCorrect ? '#000' : '#B8B8B2' }}>
                          {OPTION_LABELS[idx]}
                        </span>
                        <span className="text-sm sm:text-base md:text-lg">{opt}</span>
                        {answered && isCorrect && <span className="ml-auto text-gold text-base">✓</span>}
                        {answered && isSelected && !isCorrect && <span className="ml-auto text-red-400 text-base">✗</span>}
                      </motion.button>
                    )
                  })}
                </div>

                {/* Feedback */}
                <AnimatePresence>
                  {answered && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-4 px-4 py-3 rounded-lg text-base"
                      style={{ background: selected === q.answer ? 'rgba(199,147,48,0.1)' : 'rgba(127,29,29,0.15)', border: `1px solid ${selected === q.answer ? 'rgba(199,147,48,0.3)' : 'rgba(239,68,68,0.3)'}` }}
                    >
                      {selected === q.answer
                        ? <span className="text-gold">✓ Correct! +1 point</span>
                        : <span className="text-red-400">✗ Incorrect. The answer is <span className="font-bold text-gold">{q.options[q.answer]}</span></span>
                      }
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Next button */}
              {answered && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-end">
                  <button
                    onClick={handleNext}
                    className="flex items-center gap-2 bg-gold hover:bg-goldHover text-black font-bold px-6 py-3 rounded-xl transition-all duration-200 text-sm"
                  >
                    {currentQ + 1 >= selectedSet.questions.length ? 'See Results' : 'Next Question'}
                    <FaChevronRight className="text-xs" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Question counter dots */}
          <div className="flex justify-center gap-1.5 mt-6 flex-wrap">
            {selectedSet.questions.map((_, i) => {
              const ans = answers[i]
              let bg = '#413A30'
              if (ans) bg = ans.correct ? '#C79330' : '#7f1d1d'
              else if (i === currentQ) bg = '#695840'
              return <div key={i} className="w-2 h-2 rounded-full transition-all duration-300" style={{ background: bg }} />
            })}
          </div>
        </div>
      </main>
    )
  }

  // ── RESULT ──
  if (phase === 'result') {
    const { label, color } = getScoreLabel(score)
    const pct = Math.round((score / 10) * 100)

    return (
      <main className="min-h-screen bg-deepBlack pt-16 md:pt-20 flex items-start justify-center relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 30%, rgba(199,147,48,0.09) 0%, transparent 65%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '55px 55px'
          }} />
        <div className="w-full max-w-[600px] px-4 py-10 relative z-10">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>

            {/* Score card */}
            <div className="rounded-2xl p-7 sm:p-10 text-center mb-6 relative overflow-hidden"
              style={{ background: '#16120F', border: '1px solid #C79330' }}>
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(ellipse at top, rgba(199,147,48,0.07) 0%, transparent 60%)' }} />

              <div className="mb-3">{SET_ICONS[selectedSet.icon]}</div>
              <p className="text-gold/60 text-sm uppercase tracking-widest mb-1 font-cinzel">{selectedSet.title}</p>
              <h2 className={`text-3xl sm:text-4xl font-bold mb-5 font-cinzel ${color}`}>{label}</h2>

              {/* Score ring */}
              <div className="relative w-32 h-32 mx-auto mb-5">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#413A30" strokeWidth="8" />
                  <motion.circle
                    cx="60" cy="60" r="50" fill="none"
                    stroke="#C79330" strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 50}`}
                    initial={{ strokeDashoffset: 2 * Math.PI * 50 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 50 * (1 - pct / 100) }}
                    transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-gold font-cinzel">{score}</span>
                  <span className="text-warmGray text-xs">/ 10</span>
                </div>
              </div>

              <p className="text-softGray text-base">{pct}% correct answers</p>
            </div>

            {/* Per-question breakdown */}
            <div className="rounded-2xl p-5 mb-6" style={{ background: '#16120F', border: '1px solid #413A30' }}>
              <h3 className="text-gold text-base font-bold mb-4 font-cinzel uppercase tracking-wider">Question Breakdown</h3>
              <div className="space-y-2">
                {selectedSet.questions.map((q, i) => {
                  const ans = answers[i]
                  return (
                    <div key={i} className="flex items-start gap-3 text-sm py-2 border-b border-mutedBrown/20 last:border-0">
                      <span className={`flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center font-bold text-xs ${ans?.correct ? 'bg-gold text-black' : 'bg-red-900/60 text-red-400'}`}>
                        {ans?.correct ? '✓' : '✗'}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="text-softGray leading-snug truncate">{q.q}</p>
                        {!ans?.correct && (
                          <p className="text-gold/70 mt-0.5 text-sm">Answer: {q.options[q.answer]}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => startQuiz(selectedSet)}
                className="flex-1 flex items-center justify-center gap-2 border border-gold text-gold hover:bg-gold hover:text-black font-bold px-5 py-3 rounded-xl transition-all duration-200 text-sm"
              >
                <FaRedo className="text-xs" /> Retry This Set
              </button>
              <button
                onClick={() => setPhase('select')}
                className="flex-1 flex items-center justify-center gap-2 bg-gold hover:bg-goldHover text-black font-bold px-5 py-3 rounded-xl transition-all duration-200 text-sm"
              >
                <FaScroll className="text-xs" /> Try Another Set
              </button>
            </div>

            <div className="text-center mt-5">
              <Link href="/" className="text-gold/40 hover:text-gold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-1">
                <FaHome className="text-xs" /> Back to Home
              </Link>
            </div>
          </motion.div>
        </div>
      </main>
    )
  }
}
