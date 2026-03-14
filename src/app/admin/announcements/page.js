'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaBell, FaExclamationTriangle, FaInfoCircle, FaArrowLeft, FaTrash } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, addDoc, deleteDoc, doc, orderBy, query, serverTimestamp } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import Link from 'next/link'

export default function AnnouncementsControl() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [announcements, setAnnouncements] = useState([])
  const [formData, setFormData] = useState({ type: 'info', title: '', message: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchAnnouncements().then(() => setLoading(false))
  }, [router])

  const fetchAnnouncements = async () => {
    try {
      if (!db) return
      const q = query(collection(db, 'announcements'), orderBy('timestamp', 'desc'))
      const snapshot = await getDocs(q)
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp?.toDate()
      }))
      setAnnouncements(data)
    } catch (error) {
      console.error('Error fetching announcements:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      await addDoc(collection(db, 'announcements'), {
        type: formData.type,
        title: formData.title,
        message: formData.message,
        timestamp: serverTimestamp(),
        active: true
      })

      alert('Announcement sent successfully!')
      setFormData({ type: 'info', title: '', message: '' })
      await fetchAnnouncements()
    } catch (error) {
      console.error('Error sending announcement:', error)
      alert('Error sending announcement')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return

    try {
      await deleteDoc(doc(db, 'announcements', id))
      alert('Announcement deleted successfully!')
      await fetchAnnouncements()
    } catch (error) {
      console.error('Error deleting announcement:', error)
      alert('Error deleting announcement')
    }
  }

  const formatTime = (date) => {
    if (!date) return 'Just now'
    const now = new Date()
    const diff = Math.floor((now - date) / 1000) // seconds

    if (diff < 60) return 'Just now'
    if (diff < 3600) return `${Math.floor(diff / 60)} mins ago`
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`
    return date.toLocaleDateString()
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
      <div className="container mx-auto px-4 py-8 max-w-[1200px]">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/dashboard">
            <button className="bg-darkBronze text-gold p-3 rounded-lg hover:bg-mutedBrown">
              <FaArrowLeft />
            </button>
          </Link>
          <h1 className="text-4xl font-bold text-gold">Announcements Control</h1>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Send Announcement Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze border border-gold p-6 rounded-xl"
          >
            <h2 className="text-2xl font-bold text-gold mb-6">Send New Announcement</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-white font-semibold mb-2">Type</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                >
                  <option value="info">Information</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-white font-semibold mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                  placeholder="Announcement title"
                  required
                />
              </div>
              <div>
                <label className="block text-white font-semibold mb-2">Message</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows="4"
                  className="w-full px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                  placeholder="Announcement message"
                  required
                ></textarea>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gold text-black px-6 py-3 rounded-lg font-bold hover:bg-[#E0A83A] disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Announcement'}
              </button>
            </form>
          </motion.div>

          {/* Recent Announcements */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze border border-mutedBrown p-6 rounded-xl"
          >
            <h2 className="text-2xl font-bold text-gold mb-6">Recent Announcements</h2>
            <div className="space-y-4 max-h-[500px] overflow-y-auto">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`p-4 rounded-lg border-l-4 ${
                    announcement.type === 'urgent'
                      ? 'border-red-500 bg-red-500/10'
                      : 'border-blue-500 bg-blue-500/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 mb-1 flex-1">
                      {announcement.type === 'urgent' ? (
                        <FaExclamationTriangle className="text-red-500" />
                      ) : (
                        <FaInfoCircle className="text-blue-500" />
                      )}
                      <span className="font-semibold text-white">{announcement.title}</span>
                    </div>
                    <button
                      onClick={() => handleDelete(announcement.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <FaTrash size={14} />
                    </button>
                  </div>
                  <p className="text-softGray text-sm mb-2">{announcement.message}</p>
                  <div className="text-xs text-warmGray">{formatTime(announcement.timestamp)}</div>
                </div>
              ))}
              {announcements.length === 0 && (
                <div className="text-center py-8 text-softGray">
                  No announcements yet. Send your first announcement above.
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
