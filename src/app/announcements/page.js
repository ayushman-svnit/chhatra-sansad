'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { FaBell, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa'

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetch = async () => {
      try {
        if (!db) { setLoading(false); return }
        const snapshot = await getDocs(
          query(collection(db, 'announcements'), orderBy('timestamp', 'desc'))
        )
        setAnnouncements(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })))
      } catch (err) {
        console.error('Error fetching announcements:', err)
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const formatTime = (timestamp) => {
    if (!timestamp?.seconds) return ''
    return new Date(timestamp.seconds * 1000).toLocaleString('en-IN', {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
    })
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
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
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-gold mb-4 uppercase tracking-wide"
            style={{ textShadow: '0 0 40px rgba(199,147,48,0.3)' }}
          >
            Announcements
          </motion.h1>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.4, duration: 0.6 }}
            className="w-24 h-px bg-gradient-to-r from-transparent via-gold to-transparent mx-auto mb-4" />
          <p className="text-lg text-softGray">Stay updated with the latest event information</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12 max-w-3xl">
        {loading ? (
          <div className="text-center text-gold text-xl py-20">Loading...</div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-20">
            <FaBell className="text-5xl text-mutedBrown mx-auto mb-4" />
            <p className="text-softGray text-xl">No announcements yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((a, index) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.06 }}
                className={`bg-darkBronze rounded-lg border-l-4 p-6 ${
                  a.type === 'urgent' ? 'border-red-500' : 'border-gold'
                }`}
              >
                <div className="flex gap-4 items-start">
                  <div className={`text-2xl mt-1 flex-shrink-0 ${a.type === 'urgent' ? 'text-red-500' : 'text-gold'}`}>
                    {a.type === 'urgent' ? <FaExclamationTriangle /> : <FaInfoCircle />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-4 mb-1 flex-wrap">
                      <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        a.type === 'urgent' ? 'bg-red-500/20 text-red-400' : 'bg-gold/20 text-gold'
                      }`}>
                        {a.type === 'urgent' ? '🔴 Urgent' : 'ℹ️ Info'}
                      </span>
                      <span className="text-xs text-softGray">{formatTime(a.timestamp)}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-1">{a.title}</h3>
                    <p className="text-softGray">{a.message}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
