import Link from 'next/link'
import { FaInstagram, FaLinkedin, FaYoutube } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="bg-deepBlack text-softGray py-12 border-t border-mutedBrown">
      <div className="container mx-auto px-4 max-w-[1200px]">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold text-gold mb-4">THINK INDIA SVNIT</h3>
            <p className="text-warmGray">
              Student Parliament 2026
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/" className="text-warmGray hover:text-gold transition-colors">Home</Link></li>
              <li><Link href="/about" className="text-warmGray hover:text-gold transition-colors">About</Link></li>
              <li><Link href="/committees" className="text-warmGray hover:text-gold transition-colors">Committees</Link></li>
              <li><Link href="/speakers" className="text-warmGray hover:text-gold transition-colors">Speakers</Link></li>
              <li><Link href="/gallery" className="text-warmGray hover:text-gold transition-colors">Gallery</Link></li>
              <li><Link href="/leaderboard" className="text-warmGray hover:text-gold transition-colors">Leaderboard</Link></li>
              <li><Link href="/announcements" className="text-warmGray hover:text-gold transition-colors">Announcements</Link></li>
              <li><Link href="/login" className="text-warmGray hover:text-gold transition-colors">Delegate Login</Link></li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-white">Follow Us</h4>
            <div className="flex gap-4 text-2xl">
              <a href="https://www.instagram.com/chhatrasansad.svnit?igsh=MTVlajVvZDkwaXdmZg==" className="text-warmGray hover:text-gold transition-colors hover:scale-110 transform duration-300">
                <FaInstagram />
              </a>
              <a href="https://www.linkedin.com/company/thinkindiaorg/" className="text-warmGray hover:text-gold transition-colors hover:scale-110 transform duration-300">
                <FaLinkedin />
              </a>
              <a href="#" className="text-warmGray hover:text-gold transition-colors hover:scale-110 transform duration-300">
                <FaYoutube />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-mutedBrown pt-8 text-center text-warmGray">
          <p>&copy; 2026 Think India SVNIT. All rights reserved.</p>
          <p className="text-xs mt-1 text-warmGray/60">Designed &amp; Developed by Ayushman Singh</p>
        </div>
      </div>
    </footer>
  )
}
