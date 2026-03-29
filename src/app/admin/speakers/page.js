'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaUpload } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { getAdminSession } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'

export default function ManageSpeakers() {
  const router = useRouter()
  const [speakers, setSpeakers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    bio: '',
    photo: '',
    committee: '',
    order: 1
  })

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchSpeakers()
  }, [router])

  const fetchSpeakers = async () => {
    try {
      if (!db) {
        setLoading(false)
        return
      }
      const speakersSnapshot = await getDocs(collection(db, 'speakers'))
      const speakersData = speakersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setSpeakers(speakersData.sort((a, b) => a.order - b.order))
    } catch (error) {
      console.error('Error fetching speakers:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'speakers')
      setFormData(prev => ({ ...prev, photo: url }))
    } catch (error) {
      console.error('Error uploading photo:', error)
      alert('Upload failed: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!db) {
      alert('Firebase not configured')
      return
    }

    if (!formData.photo) {
      alert('Please upload a photo')
      return
    }

    try {
      if (editingId) {
        // Update existing speaker
        await updateDoc(doc(db, 'speakers', editingId), {
          ...formData,
          order: parseInt(formData.order),
          updatedAt: serverTimestamp()
        })
        alert('Speaker updated successfully!')
      } else {
        // Add new speaker
        await addDoc(collection(db, 'speakers'), {
          ...formData,
          order: parseInt(formData.order),
          createdAt: serverTimestamp()
        })
        alert('Speaker added successfully!')
      }
      
      resetForm()
      fetchSpeakers()
    } catch (error) {
      console.error('Error saving speaker:', error)
      alert('Failed to save speaker')
    }
  }

  const handleEdit = (speaker) => {
    setFormData({
      name: speaker.name,
      role: speaker.role,
      bio: speaker.bio,
      photo: speaker.photo,
      committee: speaker.committee || '',
      order: speaker.order
    })
    setEditingId(speaker.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this speaker?')) return

    try {
      await deleteDoc(doc(db, 'speakers', id))
      alert('Speaker deleted!')
      fetchSpeakers()
    } catch (error) {
      console.error('Error deleting speaker:', error)
      alert('Failed to delete speaker')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      role: '',
      bio: '',
      photo: '',
      committee: '',
      order: 1
    })
    setEditingId(null)
    setShowForm(false)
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
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gold">Manage Speakers</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gold hover:bg-goldHover text-black font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2"
          >
            {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> Add Speaker</>}
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-darkBronze p-6 rounded-lg border border-mutedBrown mb-8"
          >
            <h2 className="text-2xl font-bold mb-6 text-white">
              {editingId ? 'Edit Speaker' : 'Add New Speaker'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                    placeholder="e.g., Shri Rajesh Kumar"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Role / Designation</label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({...formData, role: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                    placeholder="e.g., Chief Guest"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Committee (optional)</label>
                  <select
                    value={formData.committee}
                    onChange={(e) => setFormData({...formData, committee: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  >
                    <option value="">Guest / General (no committee)</option>
                    <option value="Lok Sabha">Lok Sabha</option>
                    <option value="AIPPM">AIPPM</option>
                    <option value="G20">G20</option>
                    <option value="International Press">International Press</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2 text-softGray">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({...formData, bio: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="Brief biography"
                  rows={3}
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-2 text-softGray">Photo</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="flex-1 px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  />
                  {uploading && <span className="text-gold">Uploading...</span>}
                </div>
                {formData.photo && (
                  <div className="mt-3">
                    <img src={formData.photo} alt="Preview" className="w-32 h-32 rounded-full object-cover border-2 border-gold" />
                  </div>
                )}
              </div>

              <div>
                <label className="block font-semibold mb-2 text-softGray">Display Order</label>
                <input
                  type="number"
                  value={formData.order}
                  onChange={(e) => setFormData({...formData, order: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  min="1"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={uploading}
                className="w-full bg-gold hover:bg-goldHover text-black font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <FaSave /> {editingId ? 'Update Speaker' : 'Add Speaker'}
              </button>
            </form>
          </motion.div>
        )}

        {/* Speakers List */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {speakers.length === 0 ? (
            <div className="col-span-full bg-darkBronze p-8 rounded-lg border border-mutedBrown text-center">
              <p className="text-softGray">No speakers added yet. Click "Add Speaker" to get started.</p>
            </div>
          ) : (
            speakers.map((speaker) => (
              <motion.div
                key={speaker.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-darkBronze p-6 rounded-lg border border-mutedBrown hover:border-gold transition-all"
              >
                <div className="text-center mb-4">
                  <img 
                    src={speaker.photo} 
                    alt={speaker.name}
                    className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-2 border-gold"
                  />
                  <h3 className="text-xl font-bold text-white mb-1">{speaker.name}</h3>
                  <p className="text-gold text-sm mb-1">{speaker.role}</p>
                  {speaker.committee && (
                    <p className="text-softGray/60 text-xs mb-2 uppercase tracking-wider">{speaker.committee}</p>
                  )}
                  <p className="text-softGray text-sm mb-3">{speaker.bio}</p>
                  <p className="text-xs text-softGray">Order: {speaker.order}</p>
                </div>
                <div className="flex gap-2 justify-center">
                  <button
                    onClick={() => handleEdit(speaker)}
                    className="bg-darkBrown hover:bg-mutedBrown text-gold px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                  >
                    <FaEdit /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(speaker.id)}
                    className="bg-darkBrown hover:bg-red-900 text-red-500 px-4 py-2 rounded-lg transition-all flex items-center gap-2"
                  >
                    <FaTrash /> Delete
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
