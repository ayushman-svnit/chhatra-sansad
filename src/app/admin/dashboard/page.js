'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FaUsers, FaTrophy, FaBell, FaImage, FaLandmark, FaMicrophone } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getCountFromServer } from 'firebase/firestore'
import { getAdminSession, clearAdminSession } from '@/lib/adminAuth'

export default function AdminDashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [admin, setAdmin] = useState(null)
  const [stats, setStats] = useState({ delegates: 0, committees: 0, speakers: 0, announcements: 0 })

  useEffect(() => {
    const session = getAdminSession()
    if (!session) {
      router.push('/admin/login')
      return
    }
    setAdmin(session)

    const fetchStats = async () => {
      try {
        if (db) {
          const [d, c, s, a] = await Promise.all([
            getCountFromServer(collection(db, 'delegates')),
            getCountFromServer(collection(db, 'committees')),
            getCountFromServer(collection(db, 'speakers')),
            getCountFromServer(collection(db, 'announcements')),
          ])
          setStats({
            delegates: d.data().count,
            committees: c.data().count,
            speakers: s.data().count,
            announcements: a.data().count,
          })
        }
      } catch (err) {
        console.error('Error fetching stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [router])

  const handleLogout = () => {
    clearAdminSession()
    router.push('/admin/login')
  }

  const adminLinks = [
    { title: 'Manage Delegates', link: '/admin/delegates', icon: <FaUsers />, color: 'bg-blue-500', desc: 'Add, edit, and manage delegates' },
    { title: 'Update Scores', link: '/admin/scores', icon: <FaTrophy />, color: 'bg-green-500', desc: 'Update delegate points' },
    { title: 'Manage Committees', link: '/admin/committees', icon: <FaLandmark />, color: 'bg-purple-500', desc: 'Add and edit committees & agendas' },
    { title: 'Manage Speakers', link: '/admin/speakers', icon: <FaMicrophone />, color: 'bg-pink-500', desc: 'Add and edit speakers' },
    { title: 'Announcements', link: '/admin/announcements', icon: <FaBell />, color: 'bg-orange-500', desc: 'Send announcements' },
    { title: 'Gallery', link: '/admin/media', icon: <FaImage />, color: 'bg-red-500', desc: 'Upload event photos' },
  ]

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
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-gold to-goldHover text-black rounded-xl p-8 mb-8"
        >
          <div className="flex justify-between items-center flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold mb-1">Admin Dashboard</h1>
              <p className="text-lg">छात्र संसद 2026 Management</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-black text-gold px-6 py-3 rounded-lg font-bold hover:bg-darkBrown transition-colors"
            >
              Logout
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Delegates', value: stats.delegates, icon: <FaUsers />, color: 'bg-blue-500' },
            { label: 'Committees', value: stats.committees, icon: <FaLandmark />, color: 'bg-green-500' },
            { label: 'Speakers', value: stats.speakers, icon: <FaMicrophone />, color: 'bg-purple-500' },
            { label: 'Announcements', value: stats.announcements, icon: <FaBell />, color: 'bg-orange-500' },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`${stat.color} text-white p-6 rounded-xl shadow-lg`}
            >
              <div className="text-4xl mb-3">{stat.icon}</div>
              <div className="text-3xl font-bold mb-1">{stat.value}</div>
              <div className="text-sm opacity-90">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Admin Links */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {adminLinks.map((link, i) => (
            <Link key={i} href={link.link}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.03, y: -4 }}
                className="bg-darkBronze border border-mutedBrown p-6 rounded-xl cursor-pointer hover:border-gold transition-all"
              >
                <div className={`${link.color} text-white w-14 h-14 rounded-lg flex items-center justify-center text-2xl mb-4`}>
                  {link.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-1">{link.title}</h3>
                <p className="text-softGray text-sm">{link.desc}</p>
              </motion.div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  )
}
