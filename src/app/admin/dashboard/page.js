'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FaUsers, FaTrophy, FaBell, FaImage, FaLandmark, FaMicrophone, FaUserShield } from 'react-icons/fa'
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
    if (!session) { router.push('/admin/login'); return }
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
          setStats({ delegates: d.data().count, committees: c.data().count, speakers: s.data().count, announcements: a.data().count })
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
    { title: 'Manage Delegates', link: '/admin/delegates', icon: <FaUsers />, desc: 'Add, edit, and manage delegates' },
    { title: 'Update Scores', link: '/admin/scores', icon: <FaTrophy />, desc: 'Update delegate points' },
    { title: 'Manage Committees', link: '/admin/committees', icon: <FaLandmark />, desc: 'Add and edit committees & agendas' },
    { title: 'Manage Speakers', link: '/admin/speakers', icon: <FaMicrophone />, desc: 'Add and edit speakers' },
    { title: 'Announcements', link: '/admin/announcements', icon: <FaBell />, desc: 'Send announcements' },
    { title: 'Gallery', link: '/admin/media', icon: <FaImage />, desc: 'Upload event photos' },
    { title: 'Manage Admins', link: '/admin/admins', icon: <FaUserShield />, desc: 'Add or remove admin accounts' },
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

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl p-6 sm:p-8 mb-8"
          style={{ background: 'linear-gradient(135deg, #16120F 0%, #2a2018 50%, #16120F 100%)', border: '1px solid #C79330' }}
        >
          <div className="absolute top-0 right-0 w-40 h-40 opacity-10"
            style={{ background: 'radial-gradient(circle, #C79330 0%, transparent 70%)' }} />
          <div className="relative z-10 flex justify-between items-center flex-wrap gap-4">
            <div>
              <p className="text-gold/60 text-xs uppercase tracking-widest mb-1 font-cinzel">Welcome back</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-gold font-cinzel">{admin?.name || 'Admin'}</h1>
              <p className="text-softGray text-sm mt-1">छात्र संसद 2026 Management</p>
            </div>
            <button onClick={handleLogout}
              className="border border-gold/50 text-gold hover:bg-gold hover:text-black px-5 py-2.5 rounded-lg font-bold text-sm transition-all">
              Logout
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Delegates', value: stats.delegates, icon: <FaUsers /> },
            { label: 'Committees', value: stats.committees, icon: <FaLandmark /> },
            { label: 'Speakers', value: stats.speakers, icon: <FaMicrophone /> },
            { label: 'Announcements', value: stats.announcements, icon: <FaBell /> },
          ].map((stat, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="rounded-xl p-4 sm:p-6 text-center"
              style={{ background: '#16120F', border: '1px solid #413A30' }}
            >
              <div className="text-gold text-2xl mb-2 flex justify-center">{stat.icon}</div>
              <div className="text-2xl sm:text-3xl font-bold text-gold mb-1">{stat.value}</div>
              <div className="text-warmGray text-xs uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Admin Links */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {adminLinks.map((link, i) => (
            <Link key={i} href={link.link}>
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.03, y: -4 }}
                className="group rounded-xl p-5 cursor-pointer transition-all duration-300 h-full"
                style={{ background: '#16120F', border: '1px solid #413A30' }}
              >
                <div className="w-12 h-12 rounded-lg flex items-center justify-center text-xl mb-4 text-gold"
                  style={{ background: 'rgba(199,147,48,0.15)', border: '1px solid rgba(199,147,48,0.3)' }}>
                  {link.icon}
                </div>
                <h3 className="text-base font-bold text-white mb-1 group-hover:text-gold transition-colors">{link.title}</h3>
                <p className="text-warmGray text-xs leading-relaxed">{link.desc}</p>
                <div className="mt-3 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left rounded-full" />
              </motion.div>
            </Link>
          ))}
        </div>

      </div>
    </main>
  )
}
