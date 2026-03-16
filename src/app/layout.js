import { Cinzel, Raleway, Noto_Sans_Devanagari } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import PageLoader from '@/components/PageLoader'

const cinzel = Cinzel({
  subsets: ['latin'],
  variable: '--font-cinzel',
  weight: ['400', '600', '700', '900'],
})

const raleway = Raleway({
  subsets: ['latin'],
  variable: '--font-raleway',
  weight: ['300', '400', '500', '600', '700'],
})

const notoSansDevanagari = Noto_Sans_Devanagari({ 
  subsets: ['devanagari'],
  variable: '--font-hindi'
})

export const metadata = {
  title: 'छात्र संसद - Think India Youth Parliament',
  description: 'National Youth Parliament organized by Think India',
  icons: {
    icon: '/fav.png',
    apple: '/fav.png',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${raleway.variable} ${cinzel.variable} ${notoSansDevanagari.variable} font-raleway`}>
        <PageLoader>
          <Navbar />
          {children}
          <Footer />
        </PageLoader>
      </body>
    </html>
  )
}
