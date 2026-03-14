'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FaUser, FaLock, FaUserCircle, FaInfoCircle } from 'react-icons/fa'
import { auth, db } from '@/lib/firebase'
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth'
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore'
import { onAuthStateChanged } from 'firebase/auth'

export default function Login() {
  const router = useRouter()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // If already logged in, redirect to dashboard
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.push('/dashboard')
      }
    })
    return () => unsubscribe()
  }, [router])

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (!db) throw new Error('Firebase not configured')

      // Check if delegate exists in Firestore
      const q = query(collection(db, 'delegates'), where('email', '==', credentials.email))
      const snapshot = await getDocs(q)

      if (snapshot.empty) {
        throw new Error('No delegate account found with this email.')
      }

      const delegateDoc = snapshot.docs[0]
      const delegateData = delegateDoc.data()

      if (delegateData.needsActivation) {
        // First login — verify temp password and create Firebase Auth account
        if (delegateData.tempPassword !== credentials.password) {
          throw new Error('Invalid password.')
        }

        try {
          // Create Firebase Auth account
          await createUserWithEmailAndPassword(auth, credentials.email, credentials.password)
        } catch (authErr) {
          if (authErr.code !== 'auth/email-already-in-use') {
            throw authErr
          }
          // Account already exists, just sign in
          await signInWithEmailAndPassword(auth, credentials.email, credentials.password)
        }

        // Mark as activated
        await updateDoc(doc(db, 'delegates', delegateDoc.id), {
          needsActivation: false,
          tempPassword: null,
        })
      } else {
        // Normal sign in
        await signInWithEmailAndPassword(auth, credentials.email, credentials.password)
      }

      router.push('/dashboard')
    } catch (err) {
      console.error('Login error:', err)
      const msg = err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential'
        ? 'Invalid email or password.'
        : err.message || 'Login failed. Please try again.'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-deepBlack pt-20 px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(199,147,48,0.08) 0%, transparent 70%)' }} />
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(199,147,48,1) 1px, transparent 1px), linear-gradient(90deg, rgba(199,147,48,1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }} />
      {/* Animated rings */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        {[250, 420, 600].map((size, i) => (
          <motion.div key={size} className="absolute rounded-full border border-gold/10"
            style={{ width: size, height: size }}
            animate={{ scale: [1, 1.06, 1], opacity: [0.3, 0.08, 0.3] }}
            transition={{ duration: 5 + i * 1.5, repeat: Infinity, ease: 'easeInOut', delay: i * 1 }} />
        ))}
      </div>
      {/* Floating particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[{ x: '8%', y: '25%', s: 3, d: 7 }, { x: '88%', y: '18%', s: 2, d: 9 }, { x: '15%', y: '72%', s: 3, d: 6 }, { x: '82%', y: '68%', s: 2, d: 8 }, { x: '50%', y: '8%', s: 2, d: 10 }, { x: '92%', y: '45%', s: 3, d: 7 }].map((p, i) => (
          <motion.div key={i} className="absolute rounded-full bg-gold"
            style={{ left: p.x, top: p.y, width: p.s, height: p.s, opacity: 0.4 }}
            animate={{ y: [0, -16, 0], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: p.d, repeat: Infinity, ease: 'easeInOut', delay: i * 0.7 }} />
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 bg-darkBronze rounded-2xl shadow-2xl p-8 md:p-10 w-full max-w-md border-2 border-gold"
        style={{ boxShadow: '0 0 60px rgba(199,147,48,0.12)' }}
      >
        <div className="text-center mb-8">
          <FaUserCircle className="text-6xl text-gold mx-auto mb-4" />
          <h1 className="text-4xl md:text-5xl font-bold text-gold drop-shadow-md mb-2">
            छात्र संसद
          </h1>
          <p className="text-xl font-semibold text-white mb-2">Delegate Login</p>
          <div className="bg-gold/10 border-l-4 border-gold p-3 rounded-lg mt-4">
            <div className="flex items-start gap-2 text-left">
              <FaInfoCircle className="text-gold mt-1 flex-shrink-0" />
              <p className="text-sm text-softGray">
                <strong className="text-gold">For Delegates Only:</strong> Use the credentials provided by the admin.
              </p>
            </div>
          </div>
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
            <label className="block text-softGray font-bold mb-2">Delegate Email</label>
            <div className="relative">
              <FaUser className="absolute left-4 top-4 text-warmGray" />
              <input
                type="email"
                value={credentials.email}
                onChange={(e) => setCredentials({ ...credentials, email: e.target.value })}
                className="w-full pl-12 pr-4 py-3 bg-darkBrown border-2 border-mutedBrown rounded-lg focus:outline-none focus:border-gold transition-colors text-white"
                placeholder="delegate@email.com"
                required
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className="block text-softGray font-bold mb-2">Password</label>
            <div className="relative">
              <FaLock className="absolute left-4 top-4 text-warmGray" />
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
            className="w-full bg-gold hover:bg-goldHover text-black font-bold py-4 rounded-lg transition-all duration-300 shadow-lg disabled:opacity-50"
          >
            {loading ? 'Logging in...' : 'Login to Dashboard'}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t-2 border-mutedBrown text-center space-y-3">
          <a href="/admin/login" className="block text-gold hover:text-goldHover font-semibold transition-colors">
            Admin Login →
          </a>
          <a href="/" className="block text-softGray hover:text-white transition-colors">
            ← Back to Home
          </a>
        </div>
      </motion.div>
    </main>
  )
}
