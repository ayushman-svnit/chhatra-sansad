'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaArrowLeft, FaSave, FaCheckCircle, FaClock } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import Link from 'next/link'

const COMMITTEES = [
  {
    id: 'Lok Sabha',
    label: 'Lok Sabha',
    defaultAgenda: 'Deliberation on the implementation of Uniform Civil Code in India',
  },
  {
    id: 'AIPPM',
    label: 'AIPPM',
    defaultAgenda: 'All India Political Parties Meet on Electoral Reforms',
  },
  {
    id: 'G20',
    label: 'G20',
    defaultAgenda: 'Climate Change and Sustainable Development Goals',
  },
  {
    id: 'International Press',
    label: 'International Press',
    defaultAgenda: 'Media Coverage and Reporting of Parliamentary Proceedings',
  },
]

export default function ManageAgendas() {
  const router = useRouter()
  const [agendas, setAgendas] = useState({})
  const [saving, setSaving] = useState({})
  const [saved, setSaved] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchAgendas()
  }, [router])

  const fetchAgendas = async () => {
    try {
      const results = {}
      await Promise.all(
        COMMITTEES.map(async (c) => {
          const snap = await getDoc(doc(db, 'agendas', c.id))
          results[c.id] = snap.exists() ? snap.data().text || '' : ''
        })
      )
      setAgendas(results)
    } catch (err) {
      console.error('Error fetching agendas:', err)
    } finally {
      setLoading(false)
    }
  }

  const saveAgenda = async (committeeId) => {
    setSaving(prev => ({ ...prev, [committeeId]: true }))
    try {
      await setDoc(doc(db, 'agendas', committeeId), {
        text: agendas[committeeId] || '',
        updatedAt: new Date(),
        committee: committeeId,
      })
      setSaved(prev => ({ ...prev, [committeeId]: true }))
      setTimeout(() => setSaved(prev => ({ ...prev, [committeeId]: false })), 2000)
    } catch (err) {
      console.error('Error saving agenda:', err)
      alert('Error saving agenda: ' + err.message)
    } finally {
      setSaving(prev => ({ ...prev, [committeeId]: false }))
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      <div className="container mx-auto px-4 py-8 max-w-[900px]">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/dashboard">
            <button className="bg-darkBronze text-gold p-3 rounded-lg hover:bg-mutedBrown transition-colors">
              <FaArrowLeft />
            </button>
          </Link>
          <div>
            <h1 className="text-4xl font-bold text-gold">Manage Agendas</h1>
            <p className="text-softGray mt-1">
              Agendas update live on all delegate profiles, ID cards, and leaderboard.
              Leave blank to show "Will be uploaded soon".
            </p>
          </div>
        </div>

        <div className="space-y-6">
          {COMMITTEES.map((committee, i) => {
            const hasAgenda = agendas[committee.id]?.trim()
            return (
              <motion.div
                key={committee.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="bg-darkBronze border border-mutedBrown rounded-xl p-6 hover:border-gold/50 transition-colors"
              >
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-white">{committee.label}</h2>
                    {hasAgenda ? (
                      <span className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">
                        <FaCheckCircle /> Published
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-yellow-400 bg-yellow-400/10 px-2 py-1 rounded-full">
                        <FaClock /> Not set — showing "Will be uploaded soon"
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-softGray text-xs mb-2 uppercase tracking-wider">Suggested agenda</p>
                <p className="text-warmGray text-sm mb-4 italic">{committee.defaultAgenda}</p>

                <textarea
                  value={agendas[committee.id] || ''}
                  onChange={(e) => setAgendas(prev => ({ ...prev, [committee.id]: e.target.value }))}
                  placeholder="Type the agenda here, or leave blank to show 'Will be uploaded soon'..."
                  rows={3}
                  className="w-full px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none resize-none text-sm mb-4"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => saveAgenda(committee.id)}
                    disabled={saving[committee.id]}
                    className="flex items-center gap-2 bg-gold hover:bg-goldHover text-black font-bold px-6 py-2.5 rounded-lg transition-all disabled:opacity-50"
                  >
                    {saved[committee.id] ? (
                      <><FaCheckCircle /> Saved!</>
                    ) : saving[committee.id] ? (
                      'Saving...'
                    ) : (
                      <><FaSave /> Save Agenda</>
                    )}
                  </button>
                  {hasAgenda && (
                    <button
                      onClick={() => {
                        setAgendas(prev => ({ ...prev, [committee.id]: '' }))
                      }}
                      className="px-4 py-2.5 text-red-400 border border-red-400/30 rounded-lg hover:bg-red-400/10 transition-colors text-sm"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>
    </main>
  )
}
