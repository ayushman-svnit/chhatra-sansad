'use client'
import { motion } from 'framer-motion'
import { FaFilePdf, FaDownload } from 'react-icons/fa'

export default function Resources() {
  const resources = [
    {
      category: 'Lok Sabha',
      documents: [
        { title: 'Agenda Document', size: '2.5 MB', url: '/docs/lok-sabha-agenda.pdf' },
        { title: 'Background Guide', size: '3.1 MB', url: '/docs/lok-sabha-bg.pdf' },
        { title: 'Rules of Procedure', size: '1.8 MB', url: '/docs/lok-sabha-rules.pdf' }
      ]
    },
    {
      category: 'AIPPM',
      documents: [
        { title: 'Agenda Document', size: '2.2 MB', url: '/docs/aippm-agenda.pdf' },
        { title: 'Background Guide', size: '2.9 MB', url: '/docs/aippm-bg.pdf' },
        { title: 'Rules of Procedure', size: '1.5 MB', url: '/docs/aippm-rules.pdf' }
      ]
    },
    {
      category: 'G20',
      documents: [
        { title: 'Agenda Document', size: '3.0 MB', url: '/docs/g20-agenda.pdf' },
        { title: 'Background Guide', size: '3.5 MB', url: '/docs/g20-bg.pdf' },
        { title: 'Rules of Procedure', size: '2.0 MB', url: '/docs/g20-rules.pdf' }
      ]
    },
    {
      category: 'International Press',
      documents: [
        { title: 'Press Guidelines', size: '1.5 MB', url: '/docs/press-guidelines.pdf' },
        { title: 'Reporting Format', size: '1.2 MB', url: '/docs/press-format.pdf' }
      ]
    }
  ]

  return (
    <main className="pt-20 min-h-screen bg-light">
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Resources</h1>
          <p className="text-xl md:text-2xl">Committee Documents & Materials</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8">
        {resources.map((category, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8"
          >
            <h2 className="text-3xl font-bold mb-4">{category.category}</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {category.documents.map((doc, docIndex) => (
                <div key={docIndex} className="card flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <FaFilePdf className="text-4xl text-red-500" />
                    <div>
                      <h3 className="font-semibold">{doc.title}</h3>
                      <p className="text-sm text-gray-500">{doc.size}</p>
                    </div>
                  </div>
                  <button className="text-primary hover:text-secondary transition-colors">
                    <FaDownload className="text-2xl" />
                  </button>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </main>
  )
}
