'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaArrowLeft, FaSave } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import Link from 'next/link'

export default function ScoreManagement() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [delegates, setDelegates] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [filterCommittee, setFilterCommittee] = useState('all')
  const [updating, setUpdating] = useState({})

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchDelegates().then(() => setLoading(false))
  }, [router])

  const fetchDelegates = async () => {
    try {
      if (!db) return
      const snapshot = await getDocs(collection(db, 'delegates'))
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setDelegates(data)
    } catch (error) {
      console.error('Error fetching delegates:', error)
    }
  }

  const updateScore = async (delegateId, newScore) => {
    setUpdating(prev => ({ ...prev, [delegateId]: true }))
    try {
      await updateDoc(doc(db, 'delegates', delegateId), {
        score: parseInt(newScore) || 0
      })
      
      // Update local state
      setDelegates(prev =>
        prev.map(d => (d.id === delegateId ? { ...d, score: parseInt(newScore) || 0 } : d))
      )
      
      alert('Score updated successfully!')
    } catch (error) {
      console.error('Error updating score:', error)
      alert('Error updating score')
    } finally {
      setUpdating(prev => ({ ...prev, [delegateId]: false }))
    }
  }

  const filteredDelegates = delegates.filter(delegate => {
    const matchesSearch = delegate.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         delegate.email?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCommittee = filterCommittee === 'all' || delegate.committee === filterCommittee
    return matchesSearch && matchesCommittee
  })

  const committees = ['all', ...new Set(delegates.map(d => d.committee).filter(Boolean))]

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      <div className="container mx-auto px-4 py-8 max-w-[1200px]">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/dashboard">
            <button className="bg-darkBronze text-gold p-3 rounded-lg hover:bg-mutedBrown">
              <FaArrowLeft />
            </button>
          </Link>
          <h1 className="text-4xl font-bold text-gold">Score Management</h1>
        </div>

        {/* Filters */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-4 py-3 bg-darkBronze text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
          />
          <select
            value={filterCommittee}
            onChange={(e) => setFilterCommittee(e.target.value)}
            className="px-4 py-3 bg-darkBronze text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
          >
            {committees.map(committee => (
              <option key={committee} value={committee}>
                {committee === 'all' ? 'All Committees' : committee}
              </option>
            ))}
          </select>
        </div>

        {/* Delegates Table */}
        <div className="bg-darkBronze border border-mutedBrown rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-darkBrown border-b-2 border-gold">
                <tr>
                  <th className="text-left py-4 px-4 text-gold font-bold">Delegate Name</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Committee</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Current Score</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Update Score</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDelegates.map((delegate) => (
                  <tr key={delegate.id} className="border-b border-mutedBrown hover:bg-darkBrown/50">
                    <td className="py-4 px-4 text-white font-semibold">{delegate.name}</td>
                    <td className="py-4 px-4">
                      <span className="bg-gold/20 text-gold px-3 py-1 rounded-full text-sm">
                        {delegate.committee}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-2xl font-bold text-gold">
                        {delegate.score || 0}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <input
                        type="number"
                        defaultValue={delegate.score || 0}
                        id={`score-${delegate.id}`}
                        className="w-24 px-3 py-2 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                      />
                    </td>
                    <td className="py-4 px-4">
                      <button
                        onClick={() => {
                          const input = document.getElementById(`score-${delegate.id}`)
                          updateScore(delegate.id, input.value)
                        }}
                        disabled={updating[delegate.id]}
                        className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center gap-2"
                      >
                        <FaSave />
                        {updating[delegate.id] ? 'Saving...' : 'Save'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {filteredDelegates.length === 0 && (
            <div className="text-center py-12 text-softGray">
              No delegates found matching your filters.
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
