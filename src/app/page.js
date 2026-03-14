'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { FaLandmark, FaGlobe, FaNewspaper, FaUsers, FaUserCircle } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore'

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
  const [speakers, setSpeakers] = useState([])
  const [committees, setCommittees] = useState([])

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
      } catch (err) {
        console.error('Error fetching speakers:', err)
      }
    }
    fetchSpeakers()
  }, [])

  useEffect(() => {
    const fetchCommittees = async () => {
      try {
        if (!db) return
        const snap = await getDocs(query(collection(db, 'committees'), orderBy('order', 'asc')))
        setCommittees(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error('Error fetching committees:', err)
      }
    }
    fetchCommittees()
  }, [])

  const committeeIconMap = {
    landmark: <FaLandmark />,
    users: <FaUsers />,
    globe: <FaGlobe />,
    newspaper: <FaNewspaper />,
  }

  const schedule = {
    day1: [
      { time: '09:00 AM', event: 'Opening Ceremony', desc: 'Inauguration by the Chief Guest and introductory remarks' },
      { time: '10:30 AM', event: 'Committee Sessions', desc: 'First round of debates and discussions' },
      { time: '02:00 PM', event: 'Panel Discussion', desc: 'Expert panel on youth in politics' },
      { time: '04:30 PM', event: 'Networking', desc: 'Interaction session for delegates and guests' }
    ],
    day2: [
      { time: '09:30 AM', event: 'Debate Finals', desc: 'Final round of committee debates' },
      { time: '02:00 PM', event: 'Awards', desc: 'Best delegate and commendations' },
      { time: '04:00 PM', event: 'Closing Ceremony', desc: 'Vote of thanks' }
    ]
  }

  return (
    <main className="min-h-screen bg-deepBlack">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-deepBlack">

        {/* ── Background layers ── */}

        {/* Radial gold glow at center */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 55%, rgba(199,147,48,0.10) 0%, rgba(199,147,48,0.03) 40%, transparent 70%)' }} />

        {/* Subtle grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />

        {/* Animated concentric rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[320, 480, 640, 800].map((size, i) => (
            <motion.div
              key={size}
              className="absolute rounded-full border border-gold/10"
              style={{ width: size, height: size }}
              animate={{ scale: [1, 1.04, 1], opacity: [0.4, 0.15, 0.4] }}
              transition={{ duration: 4 + i * 1.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }}
            />
          ))}
        </div>

        {/* Floating gold particles */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[
            { x: '10%', y: '20%', size: 3, dur: 6 },
            { x: '85%', y: '15%', size: 2, dur: 8 },
            { x: '20%', y: '75%', size: 4, dur: 7 },
            { x: '75%', y: '70%', size: 2, dur: 9 },
            { x: '50%', y: '10%', size: 3, dur: 5 },
            { x: '90%', y: '50%', size: 2, dur: 10 },
            { x: '5%',  y: '50%', size: 3, dur: 7 },
            { x: '60%', y: '85%', size: 2, dur: 6 },
            { x: '35%', y: '30%', size: 2, dur: 8 },
            { x: '70%', y: '35%', size: 3, dur: 9 },
          ].map((p, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full bg-gold"
              style={{ left: p.x, top: p.y, width: p.size, height: p.size, opacity: 0.5 }}
              animate={{ y: [0, -18, 0], opacity: [0.3, 0.7, 0.3] }}
              transition={{ duration: p.dur, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            />
          ))}
        </div>

        {/* Diagonal shimmer beam */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            width: '2px',
            height: '60%',
            top: '20%',
            left: '50%',
            background: 'linear-gradient(to bottom, transparent, rgba(199,147,48,0.25), transparent)',
            filter: 'blur(6px)',
          }}
          animate={{ opacity: [0, 0.6, 0], scaleY: [0.8, 1.1, 0.8] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Parliament dome SVG watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]">
          <svg viewBox="0 0 400 300" className="w-[600px] h-[450px]" fill="none">
            <ellipse cx="200" cy="220" rx="180" ry="12" stroke="#C79330" strokeWidth="2" />
            {Array.from({ length: 18 }).map((_, i) => (
              <rect key={i} x={30 + i * 19} y={160} width="8" height="60" rx="2" fill="#C79330" />
            ))}
            <path d="M20,160 Q200,40 380,160" stroke="#C79330" strokeWidth="3" fill="rgba(199,147,48,0.05)" />
            <line x1="200" y1="40" x2="200" y2="10" stroke="#C79330" strokeWidth="3" />
            <path d="M200,10 L230,22 L200,34 Z" fill="#C79330" />
          </svg>
        </div>

        {/* ── Content ── */}
        <div className="relative z-10 container mx-auto px-4 max-w-[1200px] text-center text-white py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.2em' }}
              animate={{ opacity: 1, letterSpacing: '0.3em' }}
              transition={{ duration: 1.2, delay: 0.2 }}
              className="text-xs sm:text-sm uppercase tracking-[0.3em] text-gold/80 mb-6 font-cinzel"
            >
              Think India SVNIT Presents
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, delay: 0.3 }}
              className="text-6xl sm:text-7xl md:text-8xl font-bold mb-4 text-gold font-hindi"
              style={{ textShadow: '0 0 60px rgba(199,147,48,0.35), 0 0 120px rgba(199,147,48,0.15)' }}
            >
              छात्र संसद
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-base sm:text-xl md:text-2xl mb-10 tracking-[0.15em] text-softGray/80 font-cinzel uppercase"
            >
              Voice of Youth · Vision of Bharat
            </motion.p>

            {/* Divider line */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="w-32 h-px bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-10"
            />

            {/* Event Info Pills */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.9, duration: 0.6 }}
              className="flex flex-wrap justify-center gap-4 mb-10"
            >
              <div className="border-2 border-gold text-gold px-8 py-4 rounded-full text-base md:text-lg font-cinzel tracking-wider backdrop-blur-sm font-semibold"
                style={{ background: 'rgba(199,147,48,0.15)', textShadow: '0 0 20px rgba(199,147,48,0.4)' }}>
                4–5 April 2026
              </div>
              <div className="border-2 border-gold text-gold px-8 py-4 rounded-full text-base md:text-lg font-cinzel tracking-wider backdrop-blur-sm font-semibold"
                style={{ background: 'rgba(199,147,48,0.15)', textShadow: '0 0 20px rgba(199,147,48,0.4)' }}>
                SVNIT Surat
              </div>
            </motion.div>

            {/* Quiz CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <Link href="/quiz">
                <motion.button
                  whileHover={{ scale: 1.04, boxShadow: '0 0 30px rgba(199,147,48,0.4)' }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-gold hover:bg-goldHover text-black font-bold py-4 px-12 rounded-md transition-colors duration-300 font-cinzel tracking-widest text-base sm:text-lg uppercase"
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

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
          style={{ background: 'linear-gradient(to bottom, transparent, #0F0B08)' }} />
      </section>

      {/* Countdown Section */}
      <section className="py-20 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <div className="flex justify-center gap-6 md:gap-12 flex-wrap">
            {Object.entries(timeLeft).map(([unit, value]) => (
              <motion.div
                key={unit}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="bg-darkBrown border border-mutedBrown rounded-lg p-8 min-w-[120px] text-center"
              >
                <div className="text-5xl md:text-6xl font-bold text-gold mb-2">
                  {String(value).padStart(2, '0')}
                </div>
                <div className="text-sm uppercase tracking-wider text-softGray">
                  {unit}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold text-center text-gold mb-16 uppercase tracking-wider">
            ABOUT EVENT
          </h2>
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-darkBronze p-8 rounded-lg border border-mutedBrown"
            >
              <h3 className="text-2xl font-bold text-gold mb-4">About Think India</h3>
              <p className="text-softGray leading-relaxed">
                Think India is a youth-driven organization dedicated to fostering leadership, 
                critical thinking, and civic engagement among young Indians. Through various 
                initiatives including Model United Nations, Youth Parliaments, and leadership 
                workshops, we aim to create a generation of informed and responsible citizens.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-darkBronze p-8 rounded-lg border border-mutedBrown"
            >
              <h3 className="text-2xl font-bold text-gold mb-4">Event Concept</h3>
              <p className="text-softGray leading-relaxed">
                Chhatra Sansad is a simulation of parliamentary proceedings where young 
                participants take on the roles of Members of Parliament, debating and voting 
                on bills, resolutions, and motions. This experiential learning platform helps 
                students understand democratic processes and develop public speaking skills.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Committees Section */}
      <section className="py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold text-center text-gold mb-16 uppercase tracking-wider">
            COMMITTEES
          </h2>
          <div className="grid md:grid-cols-2 gap-8">
            {committees.length === 0 ? (
              <p className="text-softGray col-span-2 text-center">Committees will be announced soon.</p>
            ) : (
              committees.map((committee, index) => (
              <motion.div
                key={committee.id || index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="bg-darkBrown border border-mutedBrown p-8 rounded-lg hover:border-gold transition-all duration-300"
              >
                <div className="text-5xl text-gold mb-4">{committeeIconMap[committee.icon] || <FaLandmark />}</div>
                <h3 className="text-2xl font-bold text-white mb-3">{committee.name}</h3>
                <p className="text-softGray mb-4">
                  <span className="text-gold font-semibold">Agenda:</span>{' '}
                  {committee.agenda || <span className="italic text-softGray/50">Will be uploaded soon</span>}
                </p>
                <p className="text-warmGray text-sm">
                  <span className="text-gold font-semibold">Chairperson:</span> {committee.chairperson || 'To be announced'}
                </p>
              </motion.div>
            ))
            )}
          </div>
        </div>
      </section>

      {/* Speakers Section */}
      <section className="py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold text-center text-gold mb-16 uppercase tracking-wider">
            SPEAKERS & GUESTS
          </h2>
          {speakers.length === 0 ? (
            <p className="text-center text-softGray text-lg">Speakers will be announced soon.</p>
          ) : (
            <div className="grid md:grid-cols-3 gap-10">
              {speakers.map((speaker, index) => (
                <motion.div
                  key={speaker.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  className="text-center group bg-darkBronze border border-mutedBrown hover:border-gold rounded-2xl p-8 transition-all duration-300"
                >
                  <div className="w-32 h-32 mx-auto mb-4 rounded-full border-4 border-gold overflow-hidden">
                    {speaker.photo ? (
                      <img src={speaker.photo} alt={speaker.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-mutedBrown text-gold text-4xl">
                        <FaUserCircle />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-gold transition-colors">{speaker.name}</h3>
                  <p className="text-gold uppercase text-sm tracking-wider font-semibold">{speaker.role}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Schedule Section */}
      <section className="py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold text-center text-gold mb-16 uppercase tracking-wider">
            EVENT SCHEDULE
          </h2>
          
          {/* Day 1 */}
          <div className="mb-16">
            <h3 className="text-2xl font-bold text-gold mb-8">Day 1: 4th April</h3>
            <div className="space-y-6">
              {schedule.day1.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-6 items-start"
                >
                  <div className="text-gold font-bold min-w-[100px]">{item.time}</div>
                  <div className="flex-1 bg-darkBronze p-6 rounded-lg border-l-4 border-gold">
                    <h4 className="text-white font-bold text-lg mb-2">{item.event}</h4>
                    <p className="text-softGray">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Day 2 */}
          <div>
            <h3 className="text-2xl font-bold text-gold mb-8">Day 2: 5th April</h3>
            <div className="space-y-6">
              {schedule.day2.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-6 items-start"
                >
                  <div className="text-gold font-bold min-w-[100px]">{item.time}</div>
                  <div className="flex-1 bg-darkBronze p-6 rounded-lg border-l-4 border-gold">
                    <h4 className="text-white font-bold text-lg mb-2">{item.event}</h4>
                    <p className="text-softGray">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
