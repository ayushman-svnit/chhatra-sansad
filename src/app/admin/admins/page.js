'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { FaUserShield, FaPlus, FaTrash, FaArrowLeft, FaEye, FaEyeSlash } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { collection, getDocs, addDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'

export default function ManageAdmins() {
  const router = useRouter()
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentAdmin, setCurrentAdmin] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  useEffect(() => {
    const session = getAdminSession()
    if (!session) { router.push('/admin/login'); return }
    setCurrentAdmin(session)
    fetchAdmins()
  }, [router])

  const fetchAdmins = async () => {
    try {
      const snap = await getDocs(collection(db, 'admins'))
      setAdmins(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error('Error fetching admins:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
      setError('All fields are required')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    // Check duplicate
    if (admins.some(a => a.email.toLowerCase() === form.email.toLowerCase().trim())) {
      setError('An admin with this email already exists')
      return
    }
    setSaving(true)
    try {
      await addDoc(collection(db, 'admins'), {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        password: form.password,
        addedBy: currentAdmin.email,
        addedAt: serverTimestamp(),
      })
      setForm({ name: '', email: '', password: '' })
      setShowForm(false)
      await fetchAdmins()
    } catch (err) {
      setError('Failed to add admin. Try again.')
      console.error(err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (adminId, adminEmail) => {
    if (adminEmail === currentAdmin.email) {
      alert("You can't remove yourself.")
      return
    }
    if (!confirm(`Remove admin ${adminEmail}?`)) return
    try {
      await deleteDoc(doc(db, 'admins', adminId))
      await fetchAdmins()
    } catch (err) {
      console.error('Error removing admin:', err)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-deepBlack flex items-center justify-center pt-20">
        <div className="text-gold text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      <div className="container mx-auto px-4 py-8 max-w-[800px]">

        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => router.push('/admin/dashboard')}
            className="text-gold hover:text-goldHover transition-colors">
            <FaArrowLeft className="text-xl" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gold font-cinzel">Manage Admins</h1>
            <p className="text-softGray text-sm mt-1">Add or remove admin accounts</p>
          </div>
          <button
            onClick={() => { setShowForm(!showForm); setError('') }}
            className="ml-auto flex items-center gap-2 bg-gold hover:bg-goldHover text-black font-bold px-4 py-2 rounded-lg text-sm transition-all"
          >
            <FaPlus /> Add Admin
          </button>
        </div>

        {/* Add Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl p-6 mb-6"
            style={{ background: '#16120F', border: '1px solid #C79330' }}
          >
            <h2 className="text-gold font-bold text-lg mb-4 font-cinzel">New Admin</h2>
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="block text-softGray text-sm mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:outline-none focus:border-gold text-sm"
                  placeholder="Admin Name"
                  disabled={saving}
                />
              </div>
              <div>
                <label className="block text-softGray text-sm mb-1">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:outline-none focus:border-gold text-sm"
                  placeholder="admin@example.com"
                  disabled={saving}
                />
              </div>
              <div>
                <label className="block text-softGray text-sm mb-1">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="w-full px-4 py-2.5 pr-10 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:outline-none focus:border-gold text-sm"
                    placeholder="Min 6 characters"
                    disabled={saving}
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-warmGray hover:text-gold transition-colors">
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="bg-gold hover:bg-goldHover text-black font-bold px-6 py-2.5 rounded-lg text-sm transition-all disabled:opacity-50">
                  {saving ? 'Adding...' : 'Add Admin'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setError('') }}
                  className="border border-mutedBrown text-softGray hover:text-white px-6 py-2.5 rounded-lg text-sm transition-all">
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Admins List */}
        <div className="space-y-3">
          {admins.length === 0 ? (
            <div className="text-center py-12 text-softGray">No admins found.</div>
          ) : admins.map((admin, i) => (
            <motion.div
              key={admin.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between gap-4 px-5 py-4 rounded-xl"
              style={{ background: '#16120F', border: '1px solid #413A30' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gold/20 border border-gold/40 flex items-center justify-center flex-shrink-0">
                  <FaUserShield className="text-gold text-sm" />
                </div>
                <div className="min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{admin.name}</p>
                  <p className="text-softGray text-xs truncate">{admin.email}</p>
                  {admin.addedBy && (
                    <p className="text-warmGray text-xs">Added by {admin.addedBy}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {admin.email === currentAdmin?.email && (
                  <span className="text-xs bg-gold/20 text-gold px-2 py-0.5 rounded-full border border-gold/30">You</span>
                )}
                <button
                  onClick={() => handleDelete(admin.id, admin.email)}
                  disabled={admin.email === currentAdmin?.email}
                  className="text-red-400 hover:text-red-300 transition-colors disabled:opacity-30 disabled:cursor-not-allowed p-1"
                  title={admin.email === currentAdmin?.email ? "Can't remove yourself" : 'Remove admin'}
                >
                  <FaTrash />
                </button>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </main>
  )
}
