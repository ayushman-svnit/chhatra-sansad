'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { FaUsers, FaCircle } from 'react-icons/fa'

export default function LiveStream() {
  const [isLive, setIsLive] = useState(true)
  const [viewerCount, setViewerCount] = useState(342)
  const [messages, setMessages] = useState([
    { user: 'Priya', message: 'Great debate!' },
    { user: 'Arjun', message: 'Excellent points raised' },
    { user: 'Sneha', message: 'Looking forward to the next session' }
  ])
  const [newMessage, setNewMessage] = useState('')

  const sendMessage = (e) => {
    e.preventDefault()
    if (newMessage.trim()) {
      setMessages([...messages, { user: 'You', message: newMessage }])
      setNewMessage('')
    }
  }

  return (
    <main className="pt-20 min-h-screen bg-dark">
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-black rounded-xl overflow-hidden shadow-2xl"
            >
              {/* Stream Status */}
              <div className="bg-gradient-to-r from-primary to-secondary p-4 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  {isLive && (
                    <>
                      <FaCircle className="text-red-500 animate-pulse" />
                      <span className="text-white font-bold">LIVE</span>
                    </>
                  )}
                  <span className="text-white text-xl font-bold hindi-text">छात्र संसद 2026</span>
                </div>
                <div className="flex items-center gap-2 text-white">
                  <FaUsers />
                  <span className="font-semibold">{viewerCount} watching</span>
                </div>
              </div>

              {/* Video Container */}
              <div className="aspect-video bg-gray-900 flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="text-6xl mb-4">📹</div>
                  <p className="text-xl">Live Stream Player</p>
                  <p className="text-gray-400 mt-2">WebRTC Stream will appear here</p>
                </div>
              </div>

              {/* Stream Info */}
              <div className="bg-gray-900 text-white p-6">
                <h2 className="text-2xl font-bold mb-2">Lok Sabha - Session 2</h2>
                <p className="text-gray-400">National Education Policy Reform Debate</p>
              </div>
            </motion.div>
          </div>

          {/* Live Chat */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-2xl flex flex-col h-[600px]"
          >
            <div className="bg-primary text-white p-4 rounded-t-xl">
              <h3 className="text-xl font-bold">Live Chat</h3>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.map((msg, index) => (
                <div key={index} className="bg-gray-100 rounded-lg p-3">
                  <span className="font-bold text-primary">{msg.user}: </span>
                  <span className="text-gray-700">{msg.message}</span>
                </div>
              ))}
            </div>

            {/* Message Input */}
            <form onSubmit={sendMessage} className="p-4 border-t">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary"
                />
                <button type="submit" className="btn-primary !py-2">
                  Send
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </main>
  )
}
