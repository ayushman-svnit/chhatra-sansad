'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaUpload, FaTrash, FaArrowLeft, FaImage } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, orderBy, query } from 'firebase/firestore'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { getAdminSession } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function MediaUpload() {
  const router = useRouter()
  const [uploading, setUploading] = useState(false)
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)
  const [title, setTitle] = useState('')
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchPhotos()
  }, [router])

  const fetchPhotos = async () => {
    try {
      const snap = await getDocs(query(collection(db, 'gallery'), orderBy('uploadedAt', 'desc')))
      setPhotos(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error('Error fetching photos:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) { alert('Please select an image'); return }
    if (!title.trim()) { alert('Please enter a title'); return }

    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'gallery')
      await addDoc(collection(db, 'gallery'), {
        title: title.trim(),
        url,
        uploadedAt: serverTimestamp(),
      })
      setTitle('')
      setFile(null)
      setPreview(null)
      await fetchPhotos()
    } catch (err) {
      console.error('Upload error:', err)
      alert('Upload failed: ' + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this photo?')) return
    try {
      await deleteDoc(doc(db, 'gallery', id))
      setPhotos(prev => prev.filter(p => p.id !== id))
    } catch (err) {
      alert('Delete failed: ' + err.message)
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
    <main className="pt-20 min-h-screen bg-deepBlack">
      <div className="container mx-auto px-4 py-8 max-w-[1200px]">
        <div className="flex items-center gap-4 mb-8">
          <Link href="/admin/dashboard">
            <button className="bg-darkBronze text-gold p-3 rounded-lg hover:bg-mutedBrown transition-colors">
              <FaArrowLeft />
            </button>
          </Link>
          <h1 className="text-4xl font-bold text-gold">Gallery Management</h1>
        </div>

        {/* Upload Form */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-darkBronze border border-mutedBrown rounded-xl p-6 mb-10"
        >
          <h2 className="text-xl font-bold text-white mb-4">Upload New Photo</h2>
          <form onSubmit={handleUpload} className="grid md:grid-cols-2 gap-6 items-start">
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Photo title (e.g. Opening Ceremony)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              />
              <label className="flex flex-col items-center justify-center w-full h-36 border-2 border-dashed border-mutedBrown rounded-lg cursor-pointer hover:border-gold transition-colors bg-deepBlack">
                <FaImage className="text-3xl text-mutedBrown mb-2" />
                <span className="text-softGray text-sm">{file ? file.name : 'Click to select image'}</span>
                <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              </label>
              <button
                type="submit"
                disabled={uploading}
                className="w-full flex items-center justify-center gap-2 bg-gold hover:bg-goldHover text-black font-bold py-3 rounded-lg transition-all disabled:opacity-50"
              >
                <FaUpload />
                {uploading ? 'Uploading...' : 'Upload Photo'}
              </button>
            </div>
            {/* Preview */}
            <div className="flex items-center justify-center">
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-52 rounded-xl border-2 border-gold object-cover" />
              ) : (
                <div className="w-full h-52 rounded-xl border-2 border-dashed border-mutedBrown flex items-center justify-center text-softGray">
                  Preview
                </div>
              )}
            </div>
          </form>
        </motion.div>

        {/* Photos Grid */}
        <h2 className="text-2xl font-bold text-white mb-4">Uploaded Photos ({photos.length})</h2>
        {photos.length === 0 ? (
          <div className="text-center py-16 text-softGray">No photos uploaded yet.</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {photos.map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.04 }}
                className="relative group rounded-xl overflow-hidden border border-mutedBrown hover:border-gold transition-all"
              >
                <img src={photo.url} alt={photo.title} className="w-full h-44 object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                  <p className="text-white text-sm font-semibold text-center">{photo.title}</p>
                  <button
                    onClick={() => handleDelete(photo.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
                <div className="p-2 bg-darkBronze">
                  <p className="text-white text-xs font-semibold truncate">{photo.title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
