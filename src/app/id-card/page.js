'use client'
import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaDownload, FaIdCard, FaUserCircle } from 'react-icons/fa'
import { auth, db } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, query, where, getDocs } from 'firebase/firestore'
import html2canvas from 'html2canvas'

export default function IDCard() {
  const router = useRouter()
  const cardRef = useRef(null)
  const [delegate, setDelegate] = useState(null)
  const [agenda, setAgenda] = useState(null)
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    let isMounted = true
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return
      if (!user) { router.push('/login'); return }

      try {
        const q = query(collection(db, 'delegates'), where('email', '==', user.email))
        const snap = await getDocs(q)
        if (!snap.empty && isMounted) {
          const data = snap.docs[0].data()
          setDelegate(data)

          // Fetch agenda from committees collection (case-insensitive match)
          const committeeSnap = await getDocs(collection(db, 'committees'))
          const matchedCommittee = committeeSnap.docs.find(
            d => d.data().name?.trim().toLowerCase() === data.committee?.trim().toLowerCase()
          )
          if (matchedCommittee && isMounted) {
            setAgenda(matchedCommittee.data().agenda || null)
          }
        }
      } catch (err) {
        console.error('ID card fetch error:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    })
    return () => { isMounted = false; unsubscribe() }
  }, [router])

  const downloadCard = async () => {
    if (!cardRef.current) return
    setDownloading(true)
    try {
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        backgroundColor: '#0F0B08',
        useCORS: true,
      })
      const link = document.createElement('a')
      link.download = `${delegate.name}-ID-Card.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } catch (err) {
      console.error('Download error:', err)
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  if (!delegate) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-center text-gold text-xl">Delegate not found. Contact admin.</div>
      </div>
    )
  }

  return (
    <main className="pt-20 min-h-screen bg-deepBlack">
      <div className="container mx-auto px-4 py-10 max-w-[600px]">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-bold text-gold text-center mb-2 uppercase tracking-wider">Digital ID Card</h1>
          <p className="text-softGray text-center mb-10">Your official delegate credential</p>

          {/* ID Card */}
          <div className="flex justify-center mb-8">
            <div
              ref={cardRef}
              className="w-[360px] rounded-2xl overflow-hidden shadow-2xl"
              style={{ background: 'linear-gradient(145deg, #16120F 0%, #0F0B08 100%)', border: '2px solid #C79330' }}
            >
              {/* Card Header */}
              <div style={{ background: 'linear-gradient(90deg, #C79330, #E0A83A)' }} className="px-6 py-4 text-center">
                <p className="text-black font-bold text-xs uppercase tracking-widest">Think India SVNIT</p>
                <p className="text-black text-2xl font-bold">छात्र संसद 2026</p>
                <p className="text-black/70 text-xs font-semibold">OFFICIAL DELEGATE CREDENTIAL</p>
              </div>

              {/* Card Body */}
              <div className="px-6 py-5">
                {/* Photo + Name */}
                <div className="flex gap-4 items-center mb-5">
                  <div className="w-20 h-20 rounded-xl overflow-hidden flex-shrink-0"
                    style={{ border: '2px solid #C79330' }}>
                    {delegate.photo ? (
                      <img src={delegate.photo} alt={delegate.name} className="w-full h-full object-cover" crossOrigin="anonymous" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-darkBronze text-gold text-4xl">
                        <FaUserCircle />
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-gold font-bold text-lg leading-tight">{delegate.name}</p>
                    <p className="text-softGray text-xs mt-1">{delegate.college}</p>
                    <span className="inline-block mt-2 px-3 py-0.5 rounded-full text-xs font-bold text-black"
                      style={{ background: '#C79330' }}>
                      {delegate.committee}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#413A30' }}>
                    <span className="text-warmGray text-xs uppercase tracking-wider">Portfolio</span>
                    <span className="text-white text-sm font-semibold text-right max-w-[200px]">{delegate.portfolio}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b" style={{ borderColor: '#413A30' }}>
                    <span className="text-warmGray text-xs uppercase tracking-wider">Delegate ID</span>
                    <span className="text-gold text-sm font-mono font-bold">{delegate.delegateId || '—'}</span>
                  </div>
                  <div className="py-2">
                    <span className="text-warmGray text-xs uppercase tracking-wider block mb-1">Agenda</span>
                    <span className="text-softGray text-xs leading-relaxed">
                      {agenda || 'Will be uploaded soon'}
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: '#413A30' }}>
                  <div className="flex items-center gap-2">
                    <FaIdCard className="text-gold text-lg" />
                    <span className="text-warmGray text-xs">Student Parliament 2026</span>
                  </div>
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ background: '#C79330' }}>
                    <span className="text-black font-bold text-xs">TI</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Download Button */}
          <div className="flex justify-center">
            <button
              onClick={downloadCard}
              disabled={downloading}
              className="flex items-center gap-3 bg-gold hover:bg-goldHover text-black font-bold px-8 py-4 rounded-xl transition-all duration-300 shadow-lg disabled:opacity-50"
            >
              <FaDownload />
              {downloading ? 'Downloading...' : 'Download ID Card'}
            </button>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
