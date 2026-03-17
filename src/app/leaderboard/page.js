'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase'
import { collection, getDocs, query, orderBy } from 'firebase/firestore'
import { FaTrophy, FaMedal, FaAward } from 'react-icons/fa'

const COMMITTEES = ['Lok Sabha', 'AIPPM', 'G20', 'International Press']

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('Lok Sabha')
  const [delegatesByCommittee, setDelegatesByCommittee] = useState({})
  const [committeeAgendas, setCommitteeAgendas] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!db) { setLoading(false); return }

        const [delegateSnap, committeeSnap] = await Promise.all([
          getDocs(query(collection(db, 'delegates'), orderBy('score', 'desc'))),
          getDocs(collection(db, 'committees'))
        ])

        const all = delegateSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
        const grouped = {}
        COMMITTEES.forEach(c => {
          grouped[c] = all
            .filter(d => d.committee === c)
            .map((d, i) => ({ ...d, rank: i + 1 }))
        })
        setDelegatesByCommittee(grouped)

        const agendas = {}
        committeeSnap.docs.forEach(d => {
          const data = d.data()
          if (data.name) agendas[data.name] = data.agenda || null
        })
        setCommitteeAgendas(agendas)
      } catch (err) {
        console.error('Error fetching leaderboard:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const getRankIcon = (rank) => {
    if (rank === 1) return <FaTrophy className="text-gold text-xl" />
    if (rank === 2) return <FaMedal className="text-gray-400 text-xl" />
    if (rank === 3) return <FaMedal className="text-orange-500 text-xl" />
    return <span className="text-softGray font-bold text-sm w-5 text-center">{rank}</span>
  }

  const currentDelegates = delegatesByCommittee[activeTab] || []

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      {/* Header */}
      <section className="relative py-20 border-b border-mutedBrown overflow-hidden" style={{ background: '#16120F' }}>
        {/* Radial glow */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(199,147,48,0.10) 0%, transparent 70%)' }} />
        {/* Grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.04]"
          style={{
            backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
            backgroundSize: '50px 50px'
          }} />
        {/* Rings */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          {[200, 340, 480].map((size, i) => (
            <motion.div key={size} className="absolute rounded-full border border-gold/10"
              style={{ width: size, height: size }}
              animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.1, 0.3] }}
              transition={{ duration: 4 + i * 1.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.8 }} />
          ))}
        </div>
        <div className="relative z-10 container mx-auto px-4 max-w-[1200px] text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold mb-4 uppercase tracking-wider"
            style={{ textShadow: '0 0 40px rgba(199,147,48,0.3)' }}
          >
            LEADERBOARD
          </motion.h1>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 0.6 }}
            className="w-24 h-px bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-4" />
          <p className="text-lg text-softGray">Top Performing Delegates by Committee</p>
        </div>
      </section>

      <section className="py-12 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          {/* Committee Tabs */}
          <div className="flex flex-wrap justify-center gap-3 mb-10">
            {COMMITTEES.map((committee) => (
              <button
                key={committee}
                onClick={() => setActiveTab(committee)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all duration-300 ${
                  activeTab === committee
                    ? 'bg-gold text-black shadow-lg'
                    : 'bg-darkBronze text-softGray border border-mutedBrown hover:border-gold hover:text-white'
                }`}
              >
                {committee}
              </button>
            ))}
          </div>

          {/* Active committee agenda */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-darkBronze border border-gold/30 rounded-lg px-6 py-4 mb-8 text-center"
          >
            <p className="text-softGray text-sm uppercase tracking-wider mb-1">Agenda</p>
          <p className="text-gold font-semibold">
              {committeeAgendas[activeTab] || '⏳ Will be uploaded soon'}
            </p>
          </motion.div>

          {/* Table */}
          <motion.div
            key={activeTab + '-table'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-darkBronze rounded-lg border border-mutedBrown overflow-hidden"
          >
            {currentDelegates.length === 0 ? (
              <div className="text-center py-16 text-softGray">
                No delegates in {activeTab} yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-darkBrown border-b-2 border-gold">
                    <tr>
                      <th className="text-left py-4 px-6 text-gold font-bold uppercase tracking-wider">Rank</th>
                      <th className="text-left py-4 px-6 text-gold font-bold uppercase tracking-wider">Delegate</th>
                      <th className="text-left py-4 px-6 text-gold font-bold uppercase tracking-wider hidden md:table-cell">College</th>
                      <th className="text-left py-4 px-6 text-gold font-bold uppercase tracking-wider hidden md:table-cell">Portfolio</th>
                      <th className="text-right py-4 px-6 text-gold font-bold uppercase tracking-wider">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {currentDelegates.map((delegate, index) => (
                      <motion.tr
                        key={delegate.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.04 }}
                        className={`border-b border-mutedBrown hover:bg-darkBrown/50 transition-colors ${
                          delegate.rank <= 3 ? 'bg-gold/5' : ''
                        }`}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            {getRankIcon(delegate.rank)}
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            {delegate.photo ? (
                              <img src={delegate.photo} alt={delegate.name} className="w-9 h-9 rounded-full object-cover border border-gold" />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-mutedBrown flex items-center justify-center text-gold font-bold text-sm">
                                {delegate.name?.[0]}
                              </div>
                            )}
                            <span className="font-semibold text-white">{delegate.name}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-softGray hidden md:table-cell">{delegate.college}</td>
                        <td className="py-4 px-6 text-softGray hidden md:table-cell">{delegate.portfolio}</td>
                        <td className="py-4 px-6 text-right">
                          <span className="text-2xl font-bold text-gold">{delegate.score ?? 0}</span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        </div>
      </section>
    </main>
  )
}
