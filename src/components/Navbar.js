'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FaBars, FaTimes, FaUserCircle, FaSignOutAlt, FaTachometerAlt } from 'react-icons/fa'
import { auth } from '@/lib/firebase'
import { onAuthStateChanged, signOut } from 'firebase/auth'

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const menuRef = useRef(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      // Only show delegate profile — admin uses sessionStorage, not Firebase Auth
      setUser(currentUser || null)
    })
    return () => unsubscribe()
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setShowUserMenu(false)
      router.push('/')
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Committees', path: '/committees' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Leaderboard', path: '/leaderboard' },
    { name: 'Announcements', path: '/announcements' },
  ]

  return (
    <nav className="fixed w-full z-50 bg-deepBlack/95 backdrop-blur-sm border-b border-mutedBrown">
      <div className="container mx-auto px-4 max-w-[1200px]">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="text-2xl font-bold text-gold tracking-wide">THINK INDIA SVNIT</div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`font-medium transition-colors duration-300 ${
                  pathname === link.path ? 'text-gold' : 'text-white hover:text-gold'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 bg-gold hover:bg-goldHover text-black font-bold py-2.5 px-4 rounded-md transition-all duration-300"
                >
                  <FaUserCircle className="text-xl" />
                  <span>My Account</span>
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-darkBronze border border-gold rounded-lg shadow-xl py-2 z-50">
                    <Link
                      href="/profile"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-white hover:bg-gold hover:text-black transition-colors"
                    >
                      <FaUserCircle /> View Profile
                    </Link>
                    <Link
                      href="/dashboard"
                      onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-white hover:bg-gold hover:text-black transition-colors"
                    >
                      <FaTachometerAlt /> Dashboard
                    </Link>
                    <div className="border-t border-mutedBrown my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                    >
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="bg-gold hover:bg-goldHover text-black font-bold py-2.5 px-6 rounded-md transition-all duration-300"
              >
                Delegate Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden text-2xl text-white hover:text-gold transition-colors"
          >
            {isOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="lg:hidden pb-4 border-t border-mutedBrown mt-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                onClick={() => setIsOpen(false)}
                className={`block py-3 font-medium transition-colors ${
                  pathname === link.path ? 'text-gold' : 'text-white hover:text-gold'
                }`}
              >
                {link.name}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-3 text-white hover:text-gold transition-colors"
                >
                  <FaUserCircle /> My Profile
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-2 py-3 text-white hover:text-gold transition-colors"
                >
                  <FaTachometerAlt /> Dashboard
                </Link>
                <button
                  onClick={() => { setIsOpen(false); handleLogout() }}
                  className="flex items-center gap-2 py-3 text-red-400 hover:text-red-300 transition-colors"
                >
                  <FaSignOutAlt /> Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="block mt-4 bg-gold hover:bg-goldHover text-black font-bold py-3 px-6 rounded-md text-center transition-all"
              >
                Delegate Login
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
