'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { FaUserCircle } from 'react-icons/fa'

export default function Speakers() {
  const [speakers, setSpeakers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchSpeakers = async () => {
      try {
        if (!db) { setLoading(false); return }
        const snap = await getDocs(query(collection(db, 'speakers'), orderBy('order', 'asc')))
        setSpeakers(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error('Error fetching speakers:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchSpeakers()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      <section className="bg-darkBrown py-16 border-b border-mutedBrown">
        <div className="container mx-auto px-4 max-w-[1200px] text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold mb-4 uppercase tracking-wider"
          >
            Speakers & Guests
          </motion.h1>
          <p className="text-base sm:text-lg text-softGray">Distinguished Leaders and Experts</p>
        </div>
      </section>

      <section className="py-20 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          {speakers.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-softGray text-xl">Speakers will be announced soon.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
              {speakers.map((speaker, index) => (
                <motion.div
                  key={speaker.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -6 }}
                  className="text-center group bg-darkBronze border border-mutedBrown hover:border-gold rounded-2xl p-8 transition-all duration-300"
                >
                  <div className="w-36 h-36 mx-auto mb-6 rounded-full border-4 border-gold overflow-hidden group-hover:border-goldHover transition-all duration-300">
                    {speaker.photo ? (
                      <img src={speaker.photo} alt={speaker.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-mutedBrown text-gold text-5xl">
                        <FaUserCircle />
                      </div>
                    )}
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2 group-hover:text-gold transition-colors">
                    {speaker.name}
                  </h3>
                  <p className="text-gold text-sm uppercase tracking-wider font-semibold mb-1">
                    {speaker.role}
                  </p>
                  {speaker.committee && (
                    <p className="text-softGray/60 text-xs uppercase tracking-wider mb-3">
                      {speaker.committee}
                    </p>
                  )}
                  {speaker.bio && (
                    <p className="text-softGray text-sm leading-relaxed">{speaker.bio}</p>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
