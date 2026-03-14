'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaPlus, FaEdit, FaTrash, FaSave, FaTimes } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'

export default function ManageCommittees() {
  const router = useRouter()
  const [committees, setCommittees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    icon: 'landmark',
    agenda: '',
    desc: '',
    delegates: 0,
    chairperson: 'To be announced',
    order: 1
  })

  const iconOptions = ['landmark', 'users', 'globe', 'newspaper', 'gavel', 'flag']

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchCommittees()
  }, [router])

  const fetchCommittees = async () => {
    try {
      if (!db) {
        setLoading(false)
        return
      }
      const committeesSnapshot = await getDocs(collection(db, 'committees'))
      const committeesData = committeesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setCommittees(committeesData.sort((a, b) => a.order - b.order))
    } catch (error) {
      console.error('Error fetching committees:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!db) {
      alert('Firebase not configured')
      return
    }

    try {
      if (editingId) {
        // Update existing committee
        await updateDoc(doc(db, 'committees', editingId), {
          ...formData,
          delegates: parseInt(formData.delegates),
          order: parseInt(formData.order),
          updatedAt: serverTimestamp()
        })
        alert('Committee updated successfully!')
      } else {
        // Add new committee
        await addDoc(collection(db, 'committees'), {
          ...formData,
          delegates: parseInt(formData.delegates),
          order: parseInt(formData.order),
          createdAt: serverTimestamp()
        })
        alert('Committee added successfully!')
      }
      
      resetForm()
      fetchCommittees()
    } catch (error) {
      console.error('Error saving committee:', error)
      alert('Failed to save committee')
    }
  }

  const handleEdit = (committee) => {
    setFormData({
      name: committee.name,
      icon: committee.icon,
      agenda: committee.agenda,
      desc: committee.desc,
      delegates: committee.delegates,
      chairperson: committee.chairperson,
      order: committee.order
    })
    setEditingId(committee.id)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this committee?')) return

    try {
      await deleteDoc(doc(db, 'committees', id))
      alert('Committee deleted!')
      fetchCommittees()
    } catch (error) {
      console.error('Error deleting committee:', error)
      alert('Failed to delete committee')
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      icon: 'landmark',
      agenda: '',
      desc: '',
      delegates: 0,
      chairperson: 'To be announced',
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
          <h1 className="text-4xl font-bold text-gold">Manage Committees</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-gold hover:bg-goldHover text-black font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2"
          >
            {showForm ? <><FaTimes /> Cancel</> : <><FaPlus /> Add Committee</>}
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
              {editingId ? 'Edit Committee' : 'Add New Committee'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Committee Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                    placeholder="e.g., Lok Sabha"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Icon</label>
                  <select
                    value={formData.icon}
                    onChange={(e) => setFormData({...formData, icon: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  >
                    {iconOptions.map(icon => (
                      <option key={icon} value={icon}>{icon}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-2 text-softGray">Agenda</label>
                <input
                  type="text"
                  value={formData.agenda}
                  onChange={(e) => setFormData({...formData, agenda: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="Committee agenda"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold mb-2 text-softGray">Description</label>
                <textarea
                  value={formData.desc}
                  onChange={(e) => setFormData({...formData, desc: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="Committee description"
                  rows={3}
                  required
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Delegates Count</label>
                  <input
                    type="number"
                    value={formData.delegates}
                    onChange={(e) => setFormData({...formData, delegates: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-2 text-softGray">Chairperson</label>
                  <input
                    type="text"
                    value={formData.chairperson}
                    onChange={(e) => setFormData({...formData, chairperson: e.target.value})}
                    className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                    placeholder="Chairperson name"
                    required
                  />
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
              </div>

              <button
                type="submit"
                className="w-full bg-gold hover:bg-goldHover text-black font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <FaSave /> {editingId ? 'Update Committee' : 'Add Committee'}
              </button>
            </form>
          </motion.div>
        )}

        {/* Committees List */}
        <div className="space-y-4">
          {committees.length === 0 ? (
            <div className="bg-darkBronze p-8 rounded-lg border border-mutedBrown text-center">
              <p className="text-softGray">No committees added yet. Click "Add Committee" to get started.</p>
            </div>
          ) : (
            committees.map((committee) => (
              <motion.div
                key={committee.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-darkBronze p-6 rounded-lg border border-mutedBrown hover:border-gold transition-all"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-2xl font-bold text-white">{committee.name}</h3>
                      <span className="text-sm text-softGray">({committee.icon})</span>
                    </div>
                    <p className="text-gold mb-2">{committee.agenda}</p>
                    <p className="text-softGray mb-3">{committee.desc}</p>
                    <div className="flex gap-6 text-sm text-softGray">
                      <span>Delegates: {committee.delegates}</span>
                      <span>Chairperson: {committee.chairperson}</span>
                      <span>Order: {committee.order}</span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(committee)}
                      className="bg-darkBrown hover:bg-mutedBrown text-gold p-3 rounded-lg transition-all"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDelete(committee.id)}
                      className="bg-darkBrown hover:bg-red-900 text-red-500 p-3 rounded-lg transition-all"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </main>
  )
}
