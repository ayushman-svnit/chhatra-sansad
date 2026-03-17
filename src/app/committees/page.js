'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { db } from '@/lib/firebase'
import { collection, getDocs } from 'firebase/firestore'
import { FaGavel, FaGlobe, FaNewspaper, FaUsers, FaLandmark } from 'react-icons/fa'

export default function Committees() {
  const [committees, setCommittees] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchCommittees = async () => {
      try {
        if (!db) {
          setLoading(false)
          return
        }
        const committeesSnapshot = await getDocs(collection(db, 'committees'))
        const committeesData = committeesSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }))
        setCommittees(committeesData)
      } catch (error) {
        console.error('Error fetching committees:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchCommittees()
  }, [])

  const getIcon = (iconName) => {
    const icons = {
      landmark: <FaLandmark />,
      users: <FaUsers />,
      globe: <FaGlobe />,
      newspaper: <FaNewspaper />,
      gavel: <FaGavel />
    }
    return icons[iconName] || <FaLandmark />
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  if (!committees.length) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-center">
          <div className="text-gold text-2xl mb-4">No Committees Available</div>
          <p className="text-softGray">Please add committees through the admin panel.</p>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      {/* Hero Section */}
      <section className="bg-darkBrown py-20 border-b border-mutedBrown">
        <div className="container mx-auto px-4 max-w-[1200px] text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold mb-6 uppercase tracking-wider"
          >
            COMMITTEES
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-softGray"
          >
            Four Dynamic Forums for Debate and Discussion
          </motion.p>
        </div>
      </section>

      {/* Committees Grid */}
      <section className="py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <div className="grid md:grid-cols-2 gap-8">
            {committees.map((committee, index) => (
              <motion.div
                key={committee.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5, scale: 1.02 }}
                className="bg-darkBronze border border-mutedBrown p-8 rounded-lg hover:border-gold transition-all duration-300"
              >
                <div className="text-5xl text-gold mb-4">
                  {getIcon(committee.icon)}
                </div>
                <h3 className="text-3xl font-bold text-white mb-4">{committee.name}</h3>
                <div className="mb-4">
                  <span className="text-gold font-semibold text-sm uppercase tracking-wider">Agenda:</span>
                  <p className="text-softGray mt-2">{committee.agenda}</p>
                </div>
                <p className="text-warmGray mb-4">{committee.desc}</p>
                <div className="flex justify-between items-center text-sm border-t border-mutedBrown pt-4">
                  <span className="text-softGray">
                    <span className="text-gold font-semibold">Delegates:</span> {committee.delegates || 'TBA'}
                  </span>
                  <span className="text-softGray">
                    <span className="text-gold font-semibold">Chair:</span> {committee.chairperson}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
