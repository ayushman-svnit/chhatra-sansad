'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { FaLandmark, FaGlobe, FaNewspaper, FaUsers, FaUserCircle } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query, limit, doc, getDoc, setDoc, increment } from 'firebase/firestore'

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [speakers, setSpeakers] = useState([])
  const [committees, setCommittees] = useState([])
  const [visitorCount, setVisitorCount] = useState(null)
  const [displayCount, setDisplayCount] = useState(0)

  useEffect(() => {
    const eventDate = new Date('2026-04-04T09:00:00')
    const timer = setInterval(() => {
      const now = new Date()
      const difference = eventDate - now
      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        })
      }
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const fetchSpeakers = async () => {
      try {
        if (!db) return
        const snap = await getDocs(query(collection(db, 'speakers'), orderBy('order', 'asc'), limit(3)))
        setSpeakers(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) { console.error(err) }
    }
    fetchSpeakers()
  }, [])

  useEffect(() => {
    const fetchCommittees = async () => {
      try {
        if (!db) return
        const snap = await getDocs(query(collection(db, 'committees'), orderBy('order', 'asc')))
        setCommittees(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) { console.error(err) }
    }
    fetchCommittees()
  }, [])

  // Visitor counter — once per session (refresh = new session)
  useEffect(() => {
    const trackVisit = async () => {
      try {
        if (sessionStorage.getItem('visited')) {
          // Already counted this session — just read current count
          const ref = doc(db, 'meta', 'visitorCount')
          const snap = await getDoc(ref)
          const count = snap.data()?.count || 85
          setVisitorCount(count)
          animateCount(count)
          return
        }
        sessionStorage.setItem('visited', '1')
        const ref = doc(db, 'meta', 'visitorCount')
        await setDoc(ref, { count: increment(1) }, { merge: true })
        const snap = await getDoc(ref)
        const count = snap.data()?.count || 85
        setVisitorCount(count)
        animateCount(count)
      } catch (err) {
        console.error('Visitor count error:', err)
      }
    }

    const animateCount = (count) => {
      let start = 0
      const duration = 1800
      const step = Math.ceil(count / (duration / 16))
      const timer = setInterval(() => {
        start += step
        if (start >= count) { setDisplayCount(count); clearInterval(timer) }
        else setDisplayCount(start)
      }, 16)
    }

    trackVisit()
  }, [])

  const committeeIconMap = {
    landmark: <FaLandmark />,
    users: <FaUsers />,
    globe: <FaGlobe />,
    newspaper: <FaNewspaper />,
  }

  const schedule = {
    day1: [
      { time: '9:00 AM', event: 'Inauguration', desc: 'Chief Guest address and official event inauguration' },
      { time: '10:30 AM', event: 'Session 1', desc: 'Committee proceedings begin' },
      { time: '2:00 PM', event: 'Session 2', desc: 'Formal debate and moderated caucus' },
      { time: '6:00 PM', event: 'Cultural Program', desc: 'Performances and social mixer' },
    ],
    day2: [
      { time: '9:30 AM', event: 'Session 4', desc: 'Resolution drafting and bloc negotiations' },
      { time: '4:15 PM', event: 'Zero Hour', desc: 'Open floor discussions and special mentions' },
      { time: '5:00 PM', event: 'Closing Ceremony', desc: 'Award distribution and vote of thanks' },
    ]
  }

  return (
    <main className="min-h-screen bg-deepBlack overflow-x-hidden">

      {/* ── Hero ── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-deepBlack">

        {/* Background layers */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 55%, rgba(199,147,48,0.10) 0%, rgba(199,147,48,0.03) 40%, transparent 70%)' }} />
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />

        {/* Rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[200, 340, 480, 620].map((size, i) => (
            <motion.div key={size} className="absolute rounded-full border border-gold/10"
              style={{ width: size, height: size }}
              animate={{ scale: [1, 1.04, 1], opacity: [0.4, 0.15, 0.4] }}
              transition={{ duration: 4 + i * 1.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }} />
          ))}
        </div>

        {/* Particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { x: '10%', y: '20%', size: 3, dur: 6 }, { x: '85%', y: '15%', size: 2, dur: 8 },
            { x: '20%', y: '75%', size: 4, dur: 7 }, { x: '75%', y: '70%', size: 2, dur: 9 },
            { x: '50%', y: '10%', size: 3, dur: 5 }, { x: '90%', y: '50%', size: 2, dur: 10 },
            { x: '5%',  y: '50%', size: 3, dur: 7 }, { x: '60%', y: '85%', size: 2, dur: 6 },
          ].map((p, i) => (
            <motion.div key={i} className="absolute rounded-full bg-gold"
              style={{ left: p.x, top: p.y, width: p.size, height: p.size, opacity: 0.5 }}
              animate={{ y: [0, -18, 0], opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }} />
          ))}
        </div>

        {/* Shimmer beam */}
        <motion.div className="absolute pointer-events-none"
          style={{ width: '2px', height: '60%', top: '20%', left: '50%',
            background: 'linear-gradient(to bottom, transparent, rgba(199,147,48,0.25), transparent)', filter: 'blur(6px)' }}
          animate={{ opacity: [0, 0.6, 0], scaleY: [0.8, 1.1, 0.8] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} />

        {/* Parliament dome watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]">
          <svg viewBox="0 0 400 300" className="w-[90vw] max-w-[600px] h-auto" fill="none">
            <ellipse cx="200" cy="220" rx="180" ry="12" stroke="#C79330" strokeWidth="2" />
            {Array.from({ length: 18 }).map((_, i) => (
              <rect key={i} x={30 + i * 19} y={160} width="8" height="60" rx="2" fill="#C79330" />
            ))}
            <path d="M20,160 Q200,40 380,160" stroke="#C79330" strokeWidth="3" fill="rgba(199,147,48,0.05)" />
            <line x1="200" y1="40" x2="200" y2="10" stroke="#C79330" strokeWidth="3" />
            <path d="M200,10 L230,22 L200,34 Z" fill="#C79330" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 w-full px-5 text-center text-white py-28">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.2em' }}
              animate={{ opacity: 1, letterSpacing: '0.3em' }}
              transition={{ duration: 1.2, delay: 0.2 }}
              className="text-xs uppercase tracking-[0.25em] text-gold/80 mb-5 font-cinzel"
            >
              Think India SVNIT Presents
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="text-5xl sm:text-6xl md:text-8xl font-bold mb-4 text-gold font-hindi"
              style={{ textShadow: '0 0 60px rgba(199,147,48,0.35), 0 0 120px rgba(199,147,48,0.15)' }}
            >
              छात्र संसद
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-sm sm:text-lg md:text-2xl mb-8 tracking-[0.1em] text-softGray/80 font-cinzel uppercase"
            >
              Voice of Youth · Vision of Bharat
            </motion.p>

            <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.8, duration: 0.8 }}
              className="w-24 h-px bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-8" />

            {/* Pills */}
            <motion.div
              initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="flex flex-col sm:flex-row justify-center items-center gap-3 mb-8"
            >
              <div className="border-2 border-gold text-gold px-6 py-3 rounded-full text-sm sm:text-base font-cinzel tracking-wider font-semibold w-fit"
                style={{ background: 'rgba(199,147,48,0.15)', textShadow: '0 0 20px rgba(199,147,48,0.4)' }}>
                4–5 April 2026
              </div>
              <div className="border-2 border-gold text-gold px-6 py-3 rounded-full text-sm sm:text-base font-cinzel tracking-wider font-semibold w-fit"
                style={{ background: 'rgba(199,147,48,0.15)', textShadow: '0 0 20px rgba(199,147,48,0.4)' }}>
                SVNIT Surat
              </div>
            </motion.div>

            {/* Quiz CTA */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
              <Link href="/quiz">
                <motion.button
                  whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(199,147,48,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-gold hover:bg-goldHover text-black font-bold py-3 px-10 sm:py-4 sm:px-12 rounded-md transition-colors duration-300 font-cinzel tracking-widest text-sm sm:text-base uppercase"
                >
                  Take the Quiz
                </motion.button>
              </Link>
              <p className="text-softGray/40 text-xs mt-3 tracking-wider uppercase font-cinzel">
                Test your knowledge of Indian Parliament
              </p>
            </motion.div>

          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-24 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #0F0B08)' }} />
      </section>

      {/* ── Countdown + Visitor Count (100vh together) ── */}
      <section className="bg-darkBrown flex flex-col items-center justify-center" style={{ minHeight: '100vh' }}>
        <div className="container mx-auto px-4 max-w-[1200px] w-full flex flex-col items-center justify-center gap-16">

          {/* Countdown */}
          <div className="w-full">
            <motion.p
              initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="text-center text-xs uppercase tracking-[0.3em] text-gold/50 mb-6 font-cinzel"
            >
              Event Begins In
            </motion.p>
            <div className="flex justify-center gap-3 sm:gap-6 md:gap-10 flex-wrap">
              {Object.entries(timeLeft).map(([unit, value], i) => (
                <motion.div key={unit}
                  initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="relative group"
                >
                  <div className="bg-deepBlack border border-mutedBrown group-hover:border-gold rounded-xl p-4 sm:p-6 md:p-8 min-w-[72px] sm:min-w-[100px] text-center transition-all duration-300"
                    style={{ boxShadow: '0 0 0 0 rgba(199,147,48,0)' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = '0 0 20px rgba(199,147,48,0.15)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = '0 0 0 0 rgba(199,147,48,0)'}
                  >
                    <motion.div
                      key={value}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className="text-3xl sm:text-4xl md:text-5xl font-bold text-gold mb-1 font-cinzel tabular-nums"
                    >
                      {String(value).padStart(2, '0')}
                    </motion.div>
                    <div className="text-xs uppercase tracking-widest text-softGray/60">{unit}</div>
                  </div>
                  {/* Glow dot */}
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-gold opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Divider */}
          <motion.div
            initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="w-48 h-px"
            style={{ background: 'linear-gradient(to right, transparent, #C79330, transparent)' }}
          />

          {/* Visitor Count */}
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} transition={{ duration: 0.7 }}
            className="text-center"
          >
            <p className="text-xs uppercase tracking-[0.3em] text-gold/50 mb-4 font-cinzel">Total Visitors</p>

            <div className="relative inline-flex items-center justify-center">
              {/* Outer ring pulse */}
              <motion.div
                className="absolute rounded-full border border-gold/20"
                style={{ width: 160, height: 160 }}
                animate={{ scale: [1, 1.08, 1], opacity: [0.4, 0.1, 0.4] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute rounded-full border border-gold/10"
                style={{ width: 200, height: 200 }}
                animate={{ scale: [1, 1.06, 1], opacity: [0.3, 0.05, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              />

              {/* Counter box */}
              <div className="relative z-10 rounded-2xl px-10 py-6 text-center"
                style={{ background: 'linear-gradient(135deg, #16120F, #0F0B08)', border: '1px solid #413A30' }}>
                <motion.div
                  className="text-5xl sm:text-6xl font-bold text-gold font-cinzel tabular-nums"
                  style={{ textShadow: '0 0 30px rgba(199,147,48,0.4)' }}
                >
                  {visitorCount !== null ? displayCount.toLocaleString() : '—'}
                </motion.div>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <motion.div
                    className="w-2 h-2 rounded-full bg-gold"
                    animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  <span className="text-softGray/60 text-xs uppercase tracking-widest font-cinzel">Live</span>
                </div>
              </div>
            </div>

            <p className="text-softGray/40 text-xs mt-5 tracking-wider font-cinzel uppercase">
              People have visited this page
            </p>
          </motion.div>

        </div>
      </section>

      {/* ── About ── */}
      <section className="py-16 sm:py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gold mb-10 sm:mb-16 uppercase tracking-wider">
            ABOUT EVENT
          </h2>
          <div className="grid md:grid-cols-2 gap-6 sm:gap-12">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="bg-darkBronze p-6 sm:p-8 rounded-lg border border-mutedBrown">
              <h3 className="text-xl sm:text-2xl font-bold text-gold mb-3">About Think India</h3>
              <p className="text-softGray leading-relaxed text-sm sm:text-base">
                Think India is a youth-driven organization dedicated to fostering leadership,
                critical thinking, and civic engagement among young Indians. Through various
                initiatives including Model United Nations, Youth Parliaments, and leadership
                workshops, we aim to create a generation of informed and responsible citizens.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="bg-darkBronze p-6 sm:p-8 rounded-lg border border-mutedBrown">
              <h3 className="text-xl sm:text-2xl font-bold text-gold mb-3">Event Concept</h3>
              <p className="text-softGray leading-relaxed text-sm sm:text-base">
                Chhatra Sansad is a simulation of parliamentary proceedings where young
                participants take on the roles of Members of Parliament, debating and voting
                on bills, resolutions, and motions. This experiential learning platform helps
                students understand democratic processes and develop public speaking skills.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Committees ── */}
      <section className="py-16 sm:py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gold mb-10 sm:mb-16 uppercase tracking-wider">
            COMMITTEES
          </h2>
          <div className="grid sm:grid-cols-2 gap-5 sm:gap-8">
            {committees.length === 0 ? (
              <p className="text-softGray col-span-2 text-center">Committees will be announced soon.</p>
            ) : committees.map((committee, index) => (
              <motion.div key={committee.id || index}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-darkBrown border border-mutedBrown p-5 sm:p-8 rounded-lg hover:border-gold transition-all duration-300"
              >
                <div className="text-4xl text-gold mb-3">{committeeIconMap[committee.icon] || <FaLandmark />}</div>
                <h3 className="text-lg sm:text-2xl font-bold text-white mb-2">{committee.name}</h3>
                <p className="text-softGray mb-3 text-sm sm:text-base">
                  <span className="text-gold font-semibold">Agenda:</span>{' '}
                  {committee.agenda || <span className="italic text-softGray/50">Will be uploaded soon</span>}
                </p>
                <p className="text-warmGray text-sm">
                  <span className="text-gold font-semibold">Chairperson:</span> {committee.chairperson || 'To be announced'}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Speakers ── */}
      <section className="py-16 sm:py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gold mb-10 sm:mb-16 uppercase tracking-wider">
            SPEAKERS & GUESTS
          </h2>
          {speakers.length === 0 ? (
            <p className="text-center text-softGray">Speakers will be announced soon.</p>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10">
                {speakers.map((speaker, index) => (
                  <motion.div key={speaker.id}
                    initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    className="text-center group bg-darkBronze border border-mutedBrown hover:border-gold rounded-2xl p-6 sm:p-8 transition-all duration-300"
                  >
                    <div className="w-24 h-24 sm:w-32 sm:h-32 mx-auto mb-4 rounded-full border-4 border-gold overflow-hidden">
                      {speaker.photo ? (
                        <img src={speaker.photo} alt={speaker.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-mutedBrown text-gold text-4xl">
                          <FaUserCircle />
                        </div>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-white mb-2 group-hover:text-gold transition-colors">{speaker.name}</h3>
                    <p className="text-gold uppercase text-xs sm:text-sm tracking-wider font-semibold">{speaker.role}</p>
                  </motion.div>
                ))}
              </div>
              <div className="text-center mt-10">
                <Link href="/speakers"
                  className="inline-block border border-gold text-gold hover:bg-gold hover:text-black font-bold py-3 px-8 rounded-md text-sm transition-all duration-300 tracking-wider uppercase font-cinzel">
                  View All Speakers & Guests
                </Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ── Schedule ── */}
      <section className="py-16 sm:py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-3xl sm:text-4xl font-bold text-center text-gold mb-10 sm:mb-16 uppercase tracking-wider">
            EVENT SCHEDULE
          </h2>

          {[
            { label: 'Day 1: 4th April', items: schedule.day1 },
            { label: 'Day 2: 5th April', items: schedule.day2 },
          ].map((day, di) => (
            <div key={di} className={di === 0 ? 'mb-12' : ''}>
              <h3 className="text-xl sm:text-2xl font-bold text-gold mb-6">{day.label}</h3>
              <div className="space-y-4">
                {day.items.map((item, index) => (
                  <motion.div key={index}
                    initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }} transition={{ delay: index * 0.1 }}
                    className="flex gap-3 sm:gap-6 items-start"
                  >
                    <div className="text-gold font-bold text-xs sm:text-sm min-w-[72px] sm:min-w-[100px] pt-1 flex-shrink-0">
                      {item.time}
                    </div>
                    <div className="flex-1 bg-darkBronze p-4 sm:p-6 rounded-lg border-l-4 border-gold">
                      <h4 className="text-white font-bold text-base sm:text-lg mb-1">{item.event}</h4>
                      <p className="text-softGray text-sm">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
          <div className="text-center mt-10">
            <Link href="/schedule"
              className="inline-block border border-gold text-gold hover:bg-gold hover:text-black font-bold py-3 px-8 rounded-md text-sm transition-all duration-300 tracking-wider uppercase font-cinzel">
              View Full Schedule
            </Link>
          </div>
        </div>
      </section>

    </main>
  )
}
