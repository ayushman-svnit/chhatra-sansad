'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaUpload, FaFilePdf, FaTrash } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { getAdminSession } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'

export default function UploadDocuments() {
  const router = useRouter()
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    committee: '',
    type: '',
    file: null
  })

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchDocuments()
  }, [router])

  const fetchDocuments = async () => {
    try {
      if (!db) {
        setLoading(false)
        return
      }
      const docsSnapshot = await getDocs(collection(db, 'documents'))
      const docsData = docsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setDocuments(docsData)
    } catch (error) {
      console.error('Error fetching documents:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      setFormData({...formData, file})
    } else {
      alert('Please select a PDF file')
    }
  }

  const handleUpload = async (e) => {
    e.preventDefault()
    
    if (!db) {
      alert('Firebase not configured')
      return
    }

    if (!formData.file) {
      alert('Please select a file')
      return
    }

    setUploading(true)
    try {
      // Upload to Cloudinary
      const fileUrl = await uploadToCloudinary(formData.file)

      // Save to Firestore
      await addDoc(collection(db, 'documents'), {
        title: formData.title,
        committee: formData.committee,
        type: formData.type,
        url: fileUrl,
        uploadedAt: serverTimestamp()
      })

      alert('Document uploaded successfully!')
      setFormData({ title: '', committee: '', type: '', file: null })
      fetchDocuments()
    } catch (error) {
      console.error('Error uploading document:', error)
      alert('Failed to upload document')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return

    try {
      await deleteDoc(doc(db, 'documents', docId))
      alert('Document deleted!')
      fetchDocuments()
    } catch (error) {
      console.error('Error deleting document:', error)
      alert('Failed to delete document')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="pt-20 min-h-screen bg-deepBlack">
      <div className="container mx-auto px-4 py-8 max-w-[1200px]">
        <h1 className="text-4xl font-bold mb-8 text-gold">Upload Documents</h1>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze p-6 rounded-lg border border-mutedBrown"
          >
            <h2 className="text-2xl font-bold mb-6 text-white">Upload New Document</h2>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block font-semibold mb-2 text-softGray">Document Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="e.g., Lok Sabha Agenda"
                  required
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-softGray">Committee</label>
                <select 
                  value={formData.committee}
                  onChange={(e) => setFormData({...formData, committee: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  required
                >
                  <option value="">Select Committee</option>
                  <option>Lok Sabha</option>
                  <option>AIPPM</option>
                  <option>G20</option>
                  <option>International Press</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-2 text-softGray">Document Type</label>
                <select 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  required
                >
                  <option value="">Select Type</option>
                  <option>Agenda</option>
                  <option>Background Guide</option>
                  <option>Rules of Procedure</option>
                  <option>Research Paper</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-2 text-softGray">Upload PDF</label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-gold hover:bg-goldHover text-black font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <FaUpload />
                {uploading ? 'Uploading...' : 'Upload Document'}
              </button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze p-6 rounded-lg border border-mutedBrown"
          >
            <h2 className="text-2xl font-bold mb-6 text-white">Uploaded Documents</h2>
            {documents.length === 0 ? (
              <p className="text-softGray text-center py-8">No documents uploaded yet</p>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center gap-4 p-4 bg-darkBrown rounded-lg border border-mutedBrown">
                    <FaFilePdf className="text-4xl text-red-500" />
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{doc.title}</h3>
                      <p className="text-sm text-softGray">{doc.committee} • {doc.type}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(doc.id)}
                      className="text-red-500 hover:text-red-600 p-2"
                    >
                      <FaTrash />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  )
}
