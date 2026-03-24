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
              <div style={{ padding: '20px 24px' }}>
                {/* Photo + Name */}
                <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '20px' }}>
                  <div style={{ width: '80px', height: '80px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0, border: '2px solid #C79330' }}>
                    {delegate.photo ? (
                      <img src={delegate.photo} alt={delegate.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} crossOrigin="anonymous" />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#413A30', color: '#C79330', fontSize: '36px' }}>
                        <FaUserCircle />
                      </div>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#C79330', fontWeight: 'bold', fontSize: '18px', lineHeight: '1.2', margin: 0 }}>{delegate.name}</p>
                    <p style={{ color: '#9CA3AF', fontSize: '11px', marginTop: '4px', marginBottom: '8px' }}>{delegate.college}</p>
                    <div style={{ display: 'inline-block', background: '#C79330', color: '#000', fontWeight: 'bold', fontSize: '11px', padding: '3px 12px', borderRadius: '999px' }}>
                      {delegate.committee}
                    </div>
                  </div>
                </div>

                {/* Details */}
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #413A30' }}>
                    <span style={{ color: '#9CA3AF', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Portfolio</span>
                    <span style={{ color: '#fff', fontSize: '13px', fontWeight: '600' }}>{delegate.portfolio}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #413A30' }}>
                    <span style={{ color: '#9CA3AF', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Delegate ID</span>
                    <span style={{ color: '#C79330', fontSize: '13px', fontWeight: 'bold', fontFamily: 'monospace' }}>{delegate.delegateId || '—'}</span>
                  </div>
                  <div style={{ padding: '8px 0' }}>
                    <span style={{ color: '#9CA3AF', fontSize: '10px', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '4px' }}>Agenda</span>
                    <span style={{ color: '#D1D5DB', fontSize: '11px', lineHeight: '1.5' }}>
                      {agenda || 'Will be uploaded soon'}
                    </span>
                  </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '12px', borderTop: '1px solid #413A30' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FaIdCard style={{ color: '#C79330', fontSize: '16px' }} />
                    <span style={{ color: '#9CA3AF', fontSize: '11px' }}>Chhatra Sansad 2026</span>
                  </div>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                    <img src="/think-india-logo.png" alt="Think India" style={{ width: '100%', height: '100%', objectFit: 'cover' }} crossOrigin="anonymous" />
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
