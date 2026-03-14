'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FaUser, FaTrophy, FaIdCard, FaBell, FaLandmark, FaScroll } from 'react-icons/fa'
import { auth, db } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, getDocs, orderBy, limit, query, where } from 'firebase/firestore'

export default function Dashboard() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [delegate, setDelegate] = useState(null)
  const [agenda, setAgenda] = useState(null)
  const [announcements, setAnnouncements] = useState([])

  useEffect(() => {
    let isMounted = true
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return
      if (!user) { router.push('/login'); return }

      try {
        const q = query(collection(db, 'delegates'), where('email', '==', user.email))
        const snapshot = await getDocs(q)

        if (!snapshot.empty && isMounted) {
          const data = snapshot.docs[0].data()
          setDelegate(data)

          const committeeSnap = await getDocs(collection(db, 'committees'))
          const matched = committeeSnap.docs.find(
            d => d.data().name?.trim().toLowerCase() === data.committee?.trim().toLowerCase()
          )
          if (matched && isMounted) setAgenda(matched.data().agenda || null)
        }

        const annSnap = await getDocs(
          query(collection(db, 'announcements'), orderBy('timestamp', 'desc'), limit(3))
        )
        if (isMounted) setAnnouncements(annSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    })
    return () => { isMounted = false; unsubscribe() }
  }, [router])

  const quickLinks = [
    { icon: <FaUser className="text-2xl md:text-3xl" />, title: 'My Profile', link: '/profile' },
    { icon: <FaTrophy className="text-2xl md:text-3xl" />, title: 'Leaderboard', link: '/leaderboard' },
    { icon: <FaIdCard className="text-2xl md:text-3xl" />, title: 'Digital ID', link: '/id-card' },
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-xl">Loading...</div>
      </div>
    )
  }

  if (!delegate) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20 px-4">
        <div className="text-center">
          <div className="text-gold text-xl mb-4">Delegate data not found</div>
          <p className="text-softGray mb-6 text-sm">Please contact the administrator.</p>
          <Link href="/" className="text-gold hover:text-goldHover underline text-sm">← Back to Home</Link>
        </div>
      </div>
    )
  }

  return (
    <main className="pt-16 md:pt-20 min-h-screen bg-deepBlack relative overflow-hidden">
      {/* Subtle bg decoration */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(199,147,48,0.06) 0%, transparent 60%)' }} />
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      <div className="container mx-auto px-3 sm:px-4 py-6 md:py-8 max-w-[1200px] relative z-10">

        {/* Welcome Banner */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-xl mb-6 md:mb-8 p-5 sm:p-6 md:p-8"
          style={{ background: 'linear-gradient(135deg, #16120F 0%, #2a2018 50%, #16120F 100%)', border: '1px solid #C79330' }}
        >
          {/* Decorative corner accent */}
          <div className="absolute top-0 right-0 w-24 h-24 md:w-40 md:h-40 opacity-10"
            style={{ background: 'radial-gradient(circle, #C79330 0%, transparent 70%)' }} />

          <div className="relative z-10">
            <p className="text-gold/70 text-xs uppercase tracking-widest mb-1 font-cinzel">Welcome back</p>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gold mb-1 font-cinzel leading-tight">
              {delegate.name}
            </h1>
            <p className="text-softGray text-sm md:text-base mb-4">{delegate.college}</p>
            <div className="flex flex-wrap gap-2 md:gap-3">
              <span className="bg-gold/20 border border-gold/40 text-gold px-3 py-1 rounded-md text-xs md:text-sm font-semibold">
                {delegate.committee}
              </span>
              <span className="bg-gold/10 border border-gold/30 text-softGray px-3 py-1 rounded-md text-xs md:text-sm">
                Score: <span className="text-gold font-bold">{delegate.score || 0}</span>
              </span>
              {delegate.delegateId && (
                <span className="bg-gold/10 border border-gold/30 text-softGray px-3 py-1 rounded-md text-xs md:text-sm font-mono">
                  {delegate.delegateId}
                </span>
              )}
            </div>
          </div>
        </motion.div>

        {/* Quick Links */}
        <div className="grid grid-cols-3 gap-3 md:gap-6 mb-6 md:mb-8">
          {quickLinks.map((link, index) => (
            <Link key={index} href={link.link}>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.04, y: -3 }}
                className="group relative overflow-hidden rounded-xl p-4 md:p-6 cursor-pointer transition-all duration-300"
                style={{ background: '#16120F', border: '1px solid #413A30' }}
              >
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ background: 'linear-gradient(135deg, #C79330/10 0%, transparent 100%)' }} />
                <div className="relative z-10 text-center">
                  <div className="text-gold mb-2 md:mb-3 flex justify-center group-hover:scale-110 transition-transform duration-300">
                    {link.icon}
                  </div>
                  <h3 className="text-white text-xs sm:text-sm md:text-base font-semibold group-hover:text-gold transition-colors">
                    {link.title}
                  </h3>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
              </motion.div>
            </Link>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4 md:gap-8">

          {/* Committee Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="rounded-xl p-5 md:p-6"
            style={{ background: '#16120F', border: '1px solid #413A30' }}
          >
            <div className="flex items-center gap-2 mb-4 md:mb-5">
              <FaLandmark className="text-gold text-lg md:text-xl" />
              <h2 className="text-lg md:text-xl font-bold text-gold font-cinzel">Committee Info</h2>
            </div>
            <div className="space-y-4">
              <div className="pb-4 border-b border-mutedBrown/40">
                <p className="text-warmGray text-xs uppercase tracking-wider mb-1">Committee</p>
                <p className="text-white text-sm md:text-base font-semibold">{delegate.committee}</p>
              </div>
              <div className="pb-4 border-b border-mutedBrown/40">
                <div className="flex items-center gap-2 mb-1">
                  <FaScroll className="text-gold text-xs" />
                  <p className="text-warmGray text-xs uppercase tracking-wider">Agenda</p>
                </div>
                {agenda ? (
                  <p className="text-softGray text-sm md:text-base leading-relaxed">{agenda}</p>
                ) : (
                  <p className="text-gold/60 italic text-sm flex items-center gap-2">
                    Will be uploaded soon
                  </p>
                )}
              </div>
              <div>
                <p className="text-warmGray text-xs uppercase tracking-wider mb-1">Portfolio</p>
                <p className="text-white text-sm md:text-base font-semibold">{delegate.portfolio}</p>
              </div>
            </div>
          </motion.div>

          {/* Announcements */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-xl p-5 md:p-6"
            style={{ background: '#16120F', border: '1px solid #413A30' }}
          >
            <div className="flex items-center gap-2 mb-4 md:mb-5">
              <FaBell className="text-gold text-lg md:text-xl" />
              <h2 className="text-lg md:text-xl font-bold text-gold font-cinzel">Announcements</h2>
            </div>
            <div className="space-y-3">
              {announcements.length === 0 ? (
                <p className="text-softGray text-sm">No announcements yet.</p>
              ) : (
                announcements.map((a) => (
                  <div key={a.id}
                    className="border-l-2 border-gold pl-3 py-1"
                    style={{ background: 'rgba(199,147,48,0.04)', borderRadius: '0 6px 6px 0' }}
                  >
                    <div className={`text-xs font-bold uppercase mb-0.5 ${a.type === 'urgent' ? 'text-red-400' : 'text-gold/80'}`}>
                      {a.type === 'urgent' ? '🔴 Urgent' : 'ℹ️ Info'}
                    </div>
                    <div className="text-white text-sm font-semibold leading-snug">{a.title}</div>
                    <div className="text-softGray text-xs mt-0.5 leading-relaxed">{a.message}</div>
                  </div>
                ))
              )}
            </div>
            <Link href="/announcements"
              className="inline-block mt-4 text-gold hover:text-goldHover text-xs uppercase tracking-wider transition-colors">
              View All →
            </Link>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
