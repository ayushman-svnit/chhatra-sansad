'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaPlay, FaStop, FaVideo } from 'react-icons/fa'
import { db } from '@/lib/firebase'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { getAdminSession } from '@/lib/adminAuth'
import { useRouter } from 'next/navigation'

export default function LiveStreamControl() {
  const router = useRouter()
  const [streamData, setStreamData] = useState({
    isLive: false,
    streamUrl: '',
    title: '',
    committee: 'Lok Sabha'
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!getAdminSession()) { router.push('/admin/login'); return }
    fetchStreamData()
  }, [router])

  const fetchStreamData = async () => {
    try {
      if (!db) {
        setLoading(false)
        return
      }
      const streamDoc = await getDoc(doc(db, 'livestream', 'current'))
      if (streamDoc.exists()) {
        setStreamData(streamDoc.data())
      }
    } catch (error) {
      console.error('Error fetching stream data:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleStream = async () => {
    if (!db) {
      alert('Firebase not configured')
      return
    }

    setSaving(true)
    try {
      const newStatus = !streamData.isLive
      const updatedData = {
        ...streamData,
        isLive: newStatus,
        lastUpdated: new Date().toISOString()
      }

      await setDoc(doc(db, 'livestream', 'current'), updatedData)
      setStreamData(updatedData)
      alert(newStatus ? 'Stream started!' : 'Stream stopped!')
    } catch (error) {
      console.error('Error toggling stream:', error)
      alert('Failed to update stream status')
    } finally {
      setSaving(false)
    }
  }

  const updateStreamConfig = async () => {
    if (!db) {
      alert('Firebase not configured')
      return
    }

    setSaving(true)
    try {
      await updateDoc(doc(db, 'livestream', 'current'), {
        streamUrl: streamData.streamUrl,
        title: streamData.title,
        committee: streamData.committee,
        lastUpdated: new Date().toISOString()
      })
      alert('Stream configuration updated!')
    } catch (error) {
      console.error('Error updating config:', error)
      alert('Failed to update configuration')
    } finally {
      setSaving(false)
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
        <h1 className="text-4xl font-bold mb-8 text-gold">Live Stream Control</h1>

        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze p-6 rounded-lg border border-mutedBrown"
          >
            <h2 className="text-2xl font-bold mb-6 text-white">Stream Configuration</h2>
            <div className="space-y-4">
              <div>
                <label className="block font-semibold mb-2 text-softGray">Stream Title</label>
                <input
                  type="text"
                  value={streamData.title}
                  onChange={(e) => setStreamData({...streamData, title: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="e.g., Lok Sabha Session 2"
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-softGray">Stream URL / Embed Code</label>
                <textarea
                  value={streamData.streamUrl}
                  onChange={(e) => setStreamData({...streamData, streamUrl: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                  placeholder="YouTube embed URL or stream link"
                  rows={3}
                />
              </div>
              <div>
                <label className="block font-semibold mb-2 text-softGray">Committee</label>
                <select 
                  value={streamData.committee}
                  onChange={(e) => setStreamData({...streamData, committee: e.target.value})}
                  className="w-full px-4 py-3 bg-darkBrown border border-mutedBrown rounded-lg text-white focus:border-gold focus:outline-none"
                >
                  <option>Lok Sabha</option>
                  <option>AIPPM</option>
                  <option>G20</option>
                  <option>International Press</option>
                </select>
              </div>
              <button
                onClick={updateStreamConfig}
                disabled={saving}
                className="w-full bg-gold hover:bg-goldHover text-black font-semibold py-3 rounded-lg transition-all"
              >
                {saving ? 'Saving...' : 'Save Configuration'}
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-darkBronze p-6 rounded-lg border border-mutedBrown"
          >
            <h2 className="text-2xl font-bold mb-6 text-white">Stream Control</h2>
            <div className="text-center">
              <div className={`w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center ${
                streamData.isLive ? 'bg-red-500' : 'bg-mutedBrown'
              }`}>
                <FaVideo className="text-6xl text-white" />
              </div>
              <p className="text-2xl font-bold mb-6 text-white">
                Status: {streamData.isLive ? 
                  <span className="text-green-500">LIVE</span> : 
                  <span className="text-softGray">Offline</span>
                }
              </p>
              <button
                onClick={toggleStream}
                disabled={saving}
                className={`${
                  streamData.isLive ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                } text-white font-semibold py-4 px-8 rounded-lg transition-all flex items-center gap-3 mx-auto`}
              >
                {streamData.isLive ? (
                  <>
                    <FaStop /> Stop Stream
                  </>
                ) : (
                  <>
                    <FaPlay /> Start Stream
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
