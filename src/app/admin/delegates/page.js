'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaPlus, FaEdit, FaTrash, FaArrowLeft } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import { uploadToCloudinary } from '@/lib/cloudinary'
import Link from 'next/link'

export default function ManageDelegates() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [delegates, setDelegates] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingDelegate, setEditingDelegate] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    committee: '',
    portfolio: '',
    photo: '',
    delegateId: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [filterCommittee, setFilterCommittee] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  const committeeAgendas = {
    'Lok Sabha': 'Deliberation on the implementation of Uniform Civil Code in India',
    'AIPPM': 'All India Political Parties Meet on Electoral Reforms',
    'G20': 'Climate Change and Sustainable Development Goals',
    'International Press': 'Media Coverage and Reporting of Parliamentary Proceedings'
  }

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchDelegates().then(() => setLoading(false))
  }, [router])

  const fetchDelegates = async () => {
    try {
      if (!db) return
      const snapshot = await getDocs(collection(db, 'delegates'))
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
      setDelegates(data)
    } catch (error) {
      console.error('Error fetching delegates:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)

    try {
      const agenda = committeeAgendas[formData.committee] || ''
      
      if (editingDelegate) {
        // Update existing delegate
        const delegateRef = doc(db, 'delegates', editingDelegate.id)
        const updateData = { ...formData, agenda }
        delete updateData.password // Don't update password in Firestore
        await updateDoc(delegateRef, updateData)
        alert('Delegate updated successfully!')
      } else {
        // Create new delegate - DON'T use createUserWithEmailAndPassword
        // Instead, just store in Firestore and let them set password on first login
        // OR use a cloud function to create the user
        
        // For now, store delegate info and they'll need to register separately
        await addDoc(collection(db, 'delegates'), {
          name: formData.name,
          email: formData.email,
          tempPassword: formData.password,
          college: formData.college,
          committee: formData.committee,
          agenda: agenda,
          portfolio: formData.portfolio,
          photo: formData.photo,
          delegateId: formData.delegateId,
          role: 'delegate',
          needsActivation: true,
          createdAt: new Date()
        })
        
        alert('Delegate created! They need to complete registration at /login with their email and the password you set.')
      }

      setFormData({
        name: '',
        email: '',
        password: '',
        college: '',
        committee: '',
        portfolio: '',
        photo: '',
        delegateId: ''
      })
      setShowForm(false)
      setEditingDelegate(null)
      await fetchDelegates()
    } catch (error) {
      console.error('Error saving delegate:', error)
      alert('Error: ' + error.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (delegate) => {
    setEditingDelegate(delegate)
    setFormData({
      name: delegate.name || '',
      email: delegate.email || '',
      password: '',
      college: delegate.college || '',
      committee: delegate.committee || '',
      portfolio: delegate.portfolio || '',
      photo: delegate.photo || '',
      delegateId: delegate.delegateId || ''
    })
    setShowForm(true)
  }

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const url = await uploadToCloudinary(file, 'delegates')
      setFormData(prev => ({ ...prev, photo: url }))
    } catch (error) {
      console.error('Error uploading image:', error)
      alert('Image upload failed: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this delegate?')) return
    
    try {
      await deleteDoc(doc(db, 'delegates', id))
      alert('Delegate deleted successfully!')
      await fetchDelegates()
    } catch (error) {
      console.error('Error deleting delegate:', error)
      alert('Error deleting delegate')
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
    <main className="min-h-screen bg-deepBlack pt-20">
      <div className="container mx-auto px-4 py-8 max-w-[1200px]">
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard">
              <button className="bg-darkBronze text-gold p-3 rounded-lg hover:bg-mutedBrown">
                <FaArrowLeft />
              </button>
            </Link>
            <h1 className="text-4xl font-bold text-gold">Manage Delegates</h1>
          </div>
          <button
            onClick={() => {
              setShowForm(!showForm)
              setEditingDelegate(null)
              setFormData({
                name: '',
                email: '',
                password: '',
                college: '',
                committee: '',
                portfolio: '',
                photo: '',
                delegateId: ''
              })
            }}
            className="bg-gold text-black px-6 py-3 rounded-lg font-bold hover:bg-[#E0A83A] flex items-center gap-2"
          >
            <FaPlus /> Add Delegate
          </button>
        </div>

        {/* Add/Edit Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -30 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-darkBronze border border-gold p-6 rounded-xl mb-8"
          >
            <h2 className="text-2xl font-bold text-gold mb-4">
              {editingDelegate ? 'Edit Delegate' : 'Add New Delegate'}
            </h2>
            <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
                disabled={editingDelegate}
              />
              {!editingDelegate && (
                <input
                  type="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                  required
                />
              )}
              <input
                type="text"
                placeholder="Institute Name"
                value={formData.college}
                onChange={(e) => setFormData({...formData, college: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              />
              <select
                value={formData.committee}
                onChange={(e) => setFormData({...formData, committee: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              >
                <option value="">Select Committee</option>
                <option>Lok Sabha</option>
                <option>AIPPM</option>
                <option>G20</option>
                <option>International Press</option>
              </select>
              {formData.committee && (
                <div className="md:col-span-2 px-4 py-3 bg-gold/10 border border-gold rounded-lg">
                  <p className="text-gold text-sm font-semibold mb-1">Agenda (Auto-assigned):</p>
                  <p className="text-softGray text-sm">{committeeAgendas[formData.committee]}</p>
                </div>
              )}
              <input
                type="text"
                placeholder="Portfolio/Role"
                value={formData.portfolio}
                onChange={(e) => setFormData({...formData, portfolio: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              />

              <input
                type="text"
                placeholder="Delegate ID (e.g., CS2026-LS-001)"
                value={formData.delegateId}
                onChange={(e) => setFormData({...formData, delegateId: e.target.value})}
                className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none"
                required
              />
              
              {/* Image Upload */}
              <div className="md:col-span-2">
                <label className="block text-gold font-semibold mb-2">Profile Photo</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="px-4 py-3 bg-deepBlack text-white border border-mutedBrown rounded-lg focus:border-gold outline-none flex-1"
                    disabled={uploading}
                  />
                  {uploading && <span className="text-gold">Uploading...</span>}
                </div>
                {formData.photo && (
                  <div className="mt-3 flex items-center gap-4">
                    <img src={formData.photo} alt="Preview" className="w-20 h-20 rounded-full object-cover border-2 border-gold" />
                    <span className="text-softGray text-sm">Image uploaded successfully</span>
                  </div>
                )}
              </div>

              <div className="md:col-span-2 flex gap-4">
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="bg-gold text-black px-6 py-3 rounded-lg font-bold hover:bg-[#E0A83A] disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : editingDelegate ? 'Update Delegate' : 'Add Delegate'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false)
                    setEditingDelegate(null)
                  }}
                  className="bg-darkBrown text-white px-6 py-3 rounded-lg font-bold hover:bg-mutedBrown"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap gap-2">
            {['All', 'Lok Sabha', 'AIPPM', 'G20', 'International Press'].map((c) => (
              <button
                key={c}
                onClick={() => setFilterCommittee(c)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                  filterCommittee === c
                    ? 'bg-gold text-black'
                    : 'bg-darkBronze text-softGray border border-mutedBrown hover:border-gold hover:text-gold'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-4 py-2 bg-darkBronze text-white border border-mutedBrown rounded-lg focus:border-gold outline-none text-sm w-56"
          />
        </div>

        {/* Delegates List */}
        <div className="bg-darkBronze border border-mutedBrown rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-darkBrown border-b-2 border-gold">
                <tr>
                  <th className="text-left py-4 px-4 text-gold font-bold">Name</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Email</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Institute</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Committee</th>
                  <th className="text-left py-4 px-4 text-gold font-bold">Portfolio / Beat</th>
                  <th className="text-right py-4 px-4 text-gold font-bold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {delegates.filter(d =>
                  (filterCommittee === 'All' || d.committee === filterCommittee) &&
                  (searchQuery === '' || d.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                ).map((delegate) => (
                  <tr key={delegate.id} className="border-b border-mutedBrown hover:bg-darkBrown/50">
                    <td className="py-4 px-4 text-white font-semibold">{delegate.name}</td>
                    <td className="py-4 px-4 text-softGray">{delegate.email}</td>
                    <td className="py-4 px-4 text-softGray">{delegate.college}</td>
                    <td className="py-4 px-4">
                      <span className="bg-gold/20 text-gold px-3 py-1 rounded-full text-sm">
                        {delegate.committee}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-softGray text-sm">
                      {delegate.committee === 'International Press'
                        ? <span className="text-softGray/70 italic">{delegate.portfolio || '—'}</span>
                        : delegate.portfolio || '—'}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => handleEdit(delegate)}
                        className="text-blue-400 hover:text-blue-300 mr-3"
                      >
                        <FaEdit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(delegate.id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FaTrash size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {delegates.filter(d =>
            (filterCommittee === 'All' || d.committee === filterCommittee) &&
            (searchQuery === '' || d.name?.toLowerCase().includes(searchQuery.toLowerCase()))
          ).length === 0 && (
            <div className="text-center py-12 text-softGray">
              {delegates.length === 0 ? 'No delegates added yet. Click "Add Delegate" to create one.' : `No delegates in ${filterCommittee}.`}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
