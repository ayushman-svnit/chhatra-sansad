'use client'
import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { FaImage, FaTimes, FaChevronLeft, FaChevronRight, FaCamera } from 'react-icons/fa'

export default function Gallery() {
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [lightbox, setLightbox] = useState(null)

  useEffect(() => {
    const fetchPhotos = async () => {
      try {
        if (!db) { setLoading(false); return }
        const snap = await getDocs(query(collection(db, 'gallery'), orderBy('uploadedAt', 'desc')))
        setPhotos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (err) {
        console.error('Gallery fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchPhotos()
  }, [])

  useEffect(() => {
    const handler = (e) => {
      if (lightbox === null) return
      if (e.key === 'ArrowLeft') setLightbox(i => (i - 1 + photos.length) % photos.length)
      if (e.key === 'ArrowRight') setLightbox(i => (i + 1) % photos.length)
      if (e.key === 'Escape') setLightbox(null)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [lightbox, photos.length])

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      {/* Header */}
      <section className="bg-darkBrown py-16 border-b border-mutedBrown">
        <div className="container mx-auto px-4 max-w-[1200px] text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <FaCamera className="text-5xl text-gold mx-auto mb-4" />
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold mb-4 uppercase tracking-wider">Gallery</h1>
            <p className="text-base sm:text-lg text-softGray">Moments from छात्र संसद 2026</p>
          </motion.div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4 max-w-[1200px]">
          {loading ? (
            <div className="text-center py-20 text-gold text-2xl">Loading...</div>
          ) : photos.length === 0 ? (
            <div className="text-center py-24">
              <FaImage className="text-6xl text-mutedBrown mx-auto mb-4" />
              <p className="text-softGray text-xl">Photos will be uploaded during the event.</p>
            </div>
          ) : (
            <>
              <p className="text-softGray mb-8 text-sm uppercase tracking-wider">{photos.length} photo{photos.length !== 1 ? 's' : ''}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {photos.map((photo, index) => (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: (index % 8) * 0.06 }}
                    whileHover={{ y: -6 }}
                    onClick={() => setLightbox(index)}
                    className="cursor-pointer group rounded-2xl overflow-hidden border border-mutedBrown hover:border-gold transition-all duration-300 shadow-lg hover:shadow-gold/20"
                    style={{ background: 'linear-gradient(145deg, #16120F, #0F0B08)' }}
                  >
                    {/* Image */}
                    <div className="relative overflow-hidden h-52">
                      <img
                        src={photo.url}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      {/* Hover overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <div className="bg-gold/90 text-black rounded-full p-3">
                          <FaImage className="text-xl" />
                        </div>
                      </div>
                    </div>
                    {/* Title — always visible */}
                    <div className="px-4 py-3 border-t border-mutedBrown">
                      <p className="text-white font-semibold text-sm truncate">{photo.title}</p>
                      <div className="w-8 h-0.5 bg-gold mt-1.5 group-hover:w-full transition-all duration-300" />
                    </div>
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button onClick={() => setLightbox(null)} className="absolute top-5 right-5 text-white hover:text-gold text-3xl z-10 transition-colors">
              <FaTimes />
            </button>
            {photos.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightbox(i => (i - 1 + photos.length) % photos.length) }}
                className="absolute left-4 text-white hover:text-gold text-3xl z-10 bg-black/50 p-3 rounded-full transition-colors"
              >
                <FaChevronLeft />
              </button>
            )}
            <motion.div
              key={lightbox}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center max-w-4xl w-full"
            >
              <img
                src={photos[lightbox].url}
                alt={photos[lightbox].title}
                className="max-h-[72vh] max-w-full object-contain rounded-xl border border-gold/30 shadow-2xl"
              />
              <div className="mt-4 text-center">
                <p className="text-white font-bold text-xl">{photos[lightbox].title}</p>
                <p className="text-softGray text-sm mt-1">{lightbox + 1} / {photos.length}</p>
              </div>
            </motion.div>
            {photos.length > 1 && (
              <button
                onClick={(e) => { e.stopPropagation(); setLightbox(i => (i + 1) % photos.length) }}
                className="absolute right-4 text-white hover:text-gold text-3xl z-10 bg-black/50 p-3 rounded-full transition-colors"
              >
                <FaChevronRight />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
