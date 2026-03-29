'use client'
import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import Image from 'next/image'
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
      setUser(currentUser || null)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setShowUserMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Close mobile menu on route change
  useEffect(() => { setIsOpen(false) }, [pathname])

  const handleLogout = async () => {
    try {
      await signOut(auth)
      setShowUserMenu(false)
      router.push('/')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Committees', path: '/committees' },
    { name: 'Speakers', path: '/speakers' },
    { name: 'Schedule', path: '/schedule' },
    { name: 'Gallery', path: '/gallery' },
    { name: 'Announcements', path: '/announcements' },
  ]

  return (
    <nav className="fixed w-full z-50 bg-deepBlack/95 backdrop-blur-sm border-b border-mutedBrown">
      <div className="mx-auto px-4 max-w-[1200px]">

        {/* Top bar — always visible */}
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link href="/" className="flex-shrink-0 block">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/40">
              <Image
                src="/think-india-logo.png"
                alt="Think India"
                width={40}
                height={40}
                priority
                className="w-full h-full object-cover"
              />
            </div>
          </Link>

          {/* Desktop links — only on xl+ to avoid cramping */}
          <div className="hidden xl:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                href={link.path}
                className={`text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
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
                  className="flex items-center gap-2 bg-gold hover:bg-goldHover text-black font-bold py-2 px-4 rounded-md text-sm transition-all"
                >
                  <FaUserCircle />
                  <span>My Account</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-52 bg-darkBronze border border-gold rounded-lg shadow-xl py-2 z-50">
                    <Link href="/profile" onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-white hover:bg-gold hover:text-black transition-colors text-sm">
                      <FaUserCircle /> View Profile
                    </Link>
                    <Link href="/dashboard" onClick={() => setShowUserMenu(false)}
                      className="flex items-center gap-3 px-4 py-3 text-white hover:bg-gold hover:text-black transition-colors text-sm">
                      <FaTachometerAlt /> Dashboard
                    </Link>
                    <div className="border-t border-mutedBrown my-1" />
                    <button onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500 hover:text-white transition-colors text-sm">
                      <FaSignOutAlt /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login"
                className="bg-gold hover:bg-goldHover text-black font-bold py-2 px-5 rounded-md text-sm transition-all whitespace-nowrap">
                Delegate Login
              </Link>
            )}
          </div>

          {/* Hamburger — shows below xl */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="xl:hidden text-white hover:text-gold transition-colors p-2 -mr-1"
            aria-label="Toggle menu"
          >
            {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
          </button>
        </div>

        {/* Mobile / tablet dropdown */}
        {isOpen && (
          <div className="xl:hidden border-t border-mutedBrown py-3">
            <div className="flex flex-col">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  href={link.path}
                  onClick={() => setIsOpen(false)}
                  className={`py-3 px-1 text-sm font-medium border-b border-mutedBrown/30 transition-colors ${
                    pathname === link.path ? 'text-gold' : 'text-white hover:text-gold'
                  }`}
                >
                  {link.name}
                </Link>
              ))}

              <div className="pt-3">
                {user ? (
                  <>
                    <Link href="/profile" onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 py-3 text-sm text-white hover:text-gold transition-colors">
                      <FaUserCircle /> My Profile
                    </Link>
                    <Link href="/dashboard" onClick={() => setIsOpen(false)}
                      className="flex items-center gap-2 py-3 text-sm text-white hover:text-gold transition-colors">
                      <FaTachometerAlt /> Dashboard
                    </Link>
                    <button onClick={() => { setIsOpen(false); handleLogout() }}
                      className="flex items-center gap-2 py-3 text-sm text-red-400 hover:text-red-300 transition-colors">
                      <FaSignOutAlt /> Logout
                    </button>
                  </>
                ) : (
                  <Link href="/login" onClick={() => setIsOpen(false)}
                    className="block bg-gold hover:bg-goldHover text-black font-bold py-3 px-6 rounded-md text-center text-sm transition-all">
                    Delegate Login
                  </Link>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </nav>
  )
}
