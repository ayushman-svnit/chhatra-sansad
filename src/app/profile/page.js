'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { FaStar, FaUniversity, FaEnvelope, FaIdCard, FaUserCircle, FaScroll, FaCamera } from 'react-icons/fa'
import { auth, db } from '@/lib/firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { collection, query, where, getDocs, updateDoc, doc } from 'firebase/firestore'
import { uploadToCloudinary } from '@/lib/cloudinary'

export default function Profile() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [delegate, setDelegate] = useState(null)
  const [delegateDocId, setDelegateDocId] = useState(null)
  const [agenda, setAgenda] = useState(null)
  const [uploading, setUploading] = useState(false)

  const uploadCount = delegate?.photoUploadCount || 0
  const canUpload = uploadCount < 3

  useEffect(() => {
    let isMounted = true
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!isMounted) return
      if (!user) { router.push('/login'); return }

      try {
        const q = query(collection(db, 'delegates'), where('email', '==', user.email))
        const snapshot = await getDocs(q)

        if (!snapshot.empty && isMounted) {
          const docSnap = snapshot.docs[0]
          setDelegateDocId(docSnap.id)
          const delegateData = docSnap.data()
          setDelegate(delegateData)

          const committeeSnap = await getDocs(collection(db, 'committees'))
          const matched = committeeSnap.docs.find(
            d => d.data().name?.trim().toLowerCase() === delegateData.committee?.trim().toLowerCase()
          )
          if (matched && isMounted) setAgenda(matched.data().agenda || null)
        }
      } catch (err) {
        console.error('Profile fetch error:', err)
      } finally {
        if (isMounted) setLoading(false)
      }
    })
    return () => { isMounted = false; unsubscribe() }
  }, [router])

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file || !delegateDocId) return
    if (!canUpload) return

    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'delegates')
      const newCount = uploadCount + 1
      await updateDoc(doc(db, 'delegates', delegateDocId), {
        photo: url,
        photoUploadCount: newCount
      })
      setDelegate(prev => ({ ...prev, photo: url, photoUploadCount: newCount }))
    } catch (err) {
      console.error('Photo upload error:', err)
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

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
          <div className="text-gold text-xl mb-4">Profile not found</div>
          <p className="text-softGray mb-6 text-sm">Please contact the administrator.</p>
          <Link href="/" className="text-gold hover:text-goldHover underline text-sm">← Back to Home</Link>
        </div>
      </div>
    )
  }

  return (
    <main className="pt-16 md:pt-20 min-h-screen bg-deepBlack relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(199,147,48,0.06) 0%, transparent 60%)' }} />
      <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
        style={{
          backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
          backgroundSize: '60px 60px'
        }} />
      <div className="container mx-auto px-3 sm:px-4 py-6 md:py-8 max-w-[900px] relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>

          {/* Profile Header */}
          <div className="rounded-xl p-5 sm:p-6 md:p-8 mb-5 md:mb-6"
            style={{ background: '#16120F', border: '1px solid #413A30' }}>
            <div className="flex flex-col sm:flex-row gap-5 md:gap-6 items-center sm:items-start">

              {/* Avatar + Upload */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div className="w-24 h-24 sm:w-28 sm:h-28 md:w-36 md:h-36 rounded-full overflow-hidden"
                  style={{ border: '3px solid #C79330' }}>
                  {delegate.photo ? (
                    <img src={delegate.photo} alt={delegate.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-darkBronze text-gold text-5xl md:text-6xl">
                      <FaUserCircle />
                    </div>
                  )}
                </div>

                {/* Upload button */}
                {canUpload ? (
                  <label className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md cursor-pointer transition-colors ${uploading ? 'opacity-50 cursor-not-allowed' : 'bg-gold/20 border border-gold/50 text-gold hover:bg-gold/30'}`}>
                    <FaCamera className="text-xs" />
                    {uploading ? 'Uploading...' : 'Change Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={uploading}
                    />
                  </label>
                ) : (
                  <span className="text-xs text-softGray/50 text-center">Upload limit reached</span>
                )}
                <span className="text-xs text-softGray/40">{uploadCount}/3 uploads used</span>
              </div>

              {/* Info */}
              <div className="flex-1 text-center sm:text-left">
                <p className="text-gold/60 text-xs uppercase tracking-widest mb-1 font-cinzel">Delegate</p>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gold mb-1 font-cinzel leading-tight">
                  {delegate.name}
                </h1>
                <p className="text-softGray text-sm md:text-base mb-4">{delegate.college || delegate.institute}</p>
                <div className="flex flex-wrap gap-2 justify-center sm:justify-start">
                  <span className="bg-gold/20 border border-gold/50 text-gold px-3 py-1 rounded-md text-xs md:text-sm font-semibold">
                    {delegate.committee}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Portfolio */}
          <div className="grid grid-cols-1 gap-3 md:gap-5 mb-5 md:mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="rounded-xl p-3 sm:p-4 md:p-5 flex items-center gap-4"
              style={{ background: '#16120F', border: '1px solid #413A30' }}
            >
              <div className="text-xl md:text-2xl text-gold flex-shrink-0"><FaStar /></div>
              <div>
                <div className="text-warmGray text-xs uppercase tracking-wider mb-0.5">Portfolio</div>
                <div className="text-white font-bold text-sm md:text-base">{delegate.portfolio || '—'}</div>
              </div>
            </motion.div>
          </div>

          {/* Delegate Information */}
          <div className="rounded-xl p-5 sm:p-6 md:p-8"
            style={{ background: '#16120F', border: '1px solid #413A30' }}>
            <h2 className="text-lg md:text-xl font-bold mb-5 text-gold font-cinzel">Delegate Information</h2>
            <div className="grid sm:grid-cols-2 gap-4 md:gap-5">
              <InfoRow icon={<FaEnvelope />} label="Email" value={delegate.email} />
              <InfoRow icon={<FaUniversity />} label="Institute" value={delegate.college || delegate.institute} />
              <InfoRow icon={<FaStar />} label="Committee" value={delegate.committee} />
              <InfoRow icon={<FaIdCard />} label="Portfolio" value={delegate.portfolio} />
              {delegate.delegateId && (
                <InfoRow icon={<FaIdCard />} label="Delegate ID" value={delegate.delegateId} mono />
              )}
            </div>

            {/* Agenda */}
            <div className="mt-5 pt-5 border-t border-mutedBrown/40">
              <div className="flex items-start gap-3">
                <FaScroll className="text-gold text-base mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-warmGray text-xs uppercase tracking-wider mb-1">Agenda</p>
                  {agenda ? (
                    <p className="text-softGray text-sm md:text-base leading-relaxed">{agenda}</p>
                  ) : (
                    <p className="text-gold/60 italic text-sm">Will be uploaded soon</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 text-center">
            <Link href="/dashboard" className="text-gold hover:text-goldHover transition-colors text-sm uppercase tracking-wider">
              ← Back to Dashboard
            </Link>
          </div>
        </motion.div>
      </div>
    </main>
  )
}

function InfoRow({ icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-gold text-base mt-0.5 flex-shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-warmGray text-xs uppercase tracking-wider mb-0.5">{label}</p>
        <p className={`text-white text-sm md:text-base break-words ${mono ? 'font-mono' : ''}`}>{value || '—'}</p>
      </div>
    </div>
  )
}
