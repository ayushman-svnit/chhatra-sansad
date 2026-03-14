'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaUserShield, FaLock } from 'react-icons/fa'
import { adminLogin } from '@/lib/adminAuth'

export default function AdminLogin() {
  const router = useRouter()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await adminLogin(credentials.email, credentials.password)
      router.push('/admin/dashboard')
    } catch (err) {
      console.error('Admin login error:', err)
      setError('Invalid admin credentials. Please check your email and password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-deepBlack px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-darkBronze rounded-2xl shadow-2xl p-8 md:p-10 w-full max-w-md border-2 border-gold"
      >
        <div className="text-center mb-8">
          <FaUserShield className="text-6xl text-gold mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gold mb-2">Admin Login</h1>
          <p className="text-softGray font-semibold">छात्र संसद Management</p>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 border-l-4 border-red-500 text-red-400 p-4 rounded-lg mb-6"
          >
            {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-softGray font-bold mb-2">Admin Email</label>
            <div className="relative">
              <FaUserShield className="absolute left-4 top-4 text-mutedBrown" />
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-darkBrown border-2 border-mutedBrown rounded-lg focus:outline-none focus:border-gold transition-colors text-white"
                placeholder="admin@example.com"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-softGray font-bold mb-2">Password</label>
            <div className="relative">
              <FaLock className="absolute left-4 top-4 text-mutedBrown" />
              <input
                type="password"
                value={credentials.password}
                onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-darkBrown border-2 border-mutedBrown rounded-lg focus:outline-none focus:border-gold transition-colors text-white"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gold hover:bg-goldHover text-black font-bold py-4 rounded-lg transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Logging in...' : 'Login as Admin'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-mutedBrown text-center">
          <a href="/" className="text-softGray hover:text-gold transition-colors">
            ← Back to Home
          </a>
        </div>
      </motion.div>
    </main>
  )
}
