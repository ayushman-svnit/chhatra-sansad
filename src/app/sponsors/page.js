'use client'
import { motion } from 'framer-motion'

export default function Sponsors() {
  const sponsorTiers = [
    {
      tier: 'Title Sponsor',
      sponsors: [{ name: 'Company A', logo: '/sponsors/sponsor1.png' }]
    },
    {
      tier: 'Co-Sponsors',
      sponsors: [
        { name: 'Company B', logo: '/sponsors/sponsor2.png' },
        { name: 'Company C', logo: '/sponsors/sponsor3.png' }
      ]
    },
    {
      tier: 'Partners',
      sponsors: [
        { name: 'Partner 1', logo: '/sponsors/partner1.png' },
        { name: 'Partner 2', logo: '/sponsors/partner2.png' },
        { name: 'Partner 3', logo: '/sponsors/partner3.png' },
        { name: 'Partner 4', logo: '/sponsors/partner4.png' }
      ]
    }
  ]

  return (
    <main className="pt-20">
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Our Sponsors</h1>
          <p className="text-xl md:text-2xl">Partners in Youth Empowerment</p>
        </div>
      </section>

      <section className="py-20 bg-light">
        <div className="container mx-auto px-4">
          {sponsorTiers.map((tier, tierIndex) => (
            <motion.div
              key={tierIndex}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16"
            >
              <h2 className="text-3xl font-bold text-center mb-8">{tier.tier}</h2>
              <div className={`grid gap-8 ${
                tier.tier === 'Title Sponsor' ? 'md:grid-cols-1' : 
                tier.tier === 'Co-Sponsors' ? 'md:grid-cols-2' : 
                'md:grid-cols-4'
              }`}>
                {tier.sponsors.map((sponsor, index) => (
                  <div key={index} className="card flex items-center justify-center p-8">
                    <div className="w-full h-32 bg-gray-200 rounded flex items-center justify-center">
                      <span className="text-gray-500">{sponsor.name} Logo</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  )
}
