'use client'
import { motion } from 'framer-motion'
import { FaLightbulb, FaUsers, FaGlobe, FaHandshake } from 'react-icons/fa'

export default function About() {
  const objectives = [
    {
      icon: <FaLightbulb />,
      title: 'Foster Leadership',
      desc: 'Develop leadership skills through parliamentary debates and discussions on critical national and international issues.'
    },
    {
      icon: <FaUsers />,
      title: 'Youth Empowerment',
      desc: 'Empower young minds to voice their opinions on national issues and participate actively in democratic processes.'
    },
    {
      icon: <FaGlobe />,
      title: 'Global Perspective',
      desc: 'Understand international affairs and diplomatic relations through simulated G20 and international committee sessions.'
    },
    {
      icon: <FaHandshake />,
      title: 'Collaborative Learning',
      desc: 'Build networks and collaborate with peers from across India, fostering unity and mutual understanding.'
    }
  ]

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      {/* Hero Section */}
      <section className="bg-darkBrown py-20 border-b border-mutedBrown">
        <div className="container mx-auto px-4 max-w-[1200px] text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-gold mb-6"
          >
            About छात्र संसद
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl md:text-2xl text-softGray"
          >
            India's Premier Youth Parliament Initiative
          </motion.p>
        </div>
      </section>

      {/* About Think India */}
      <section className="py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold mb-8 text-center text-gold uppercase tracking-wider">About Think India</h2>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-darkBronze p-8 rounded-lg border border-mutedBrown"
            >
              <p className="text-lg text-softGray leading-relaxed mb-6">
                Think India is a youth-driven organization dedicated to fostering leadership, critical thinking, and civic engagement among young Indians. Through various initiatives including Model United Nations, Youth Parliaments, and leadership workshops, we aim to create a generation of informed and responsible citizens who actively participate in shaping India's future.
              </p>
              <p className="text-lg text-softGray leading-relaxed">
                Our flagship event, छात्र संसद (Student Parliament), brings together over 500 delegates from across the country to debate, discuss, and deliberate on pressing national and international issues in a simulated parliamentary environment.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Event Vision */}
      <section className="py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold mb-12 text-center text-gold uppercase tracking-wider">Our Vision</h2>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto bg-darkBronze p-8 rounded-lg border border-mutedBrown"
          >
            <p className="text-lg text-softGray mb-6 leading-relaxed">
              छात्र संसद envisions a future where every young Indian has the platform, knowledge, and confidence to participate actively in democratic processes. We believe that by simulating parliamentary procedures and debates, we can prepare the next generation of leaders, policymakers, and informed citizens.
            </p>
            <p className="text-lg text-softGray leading-relaxed">
              Through this three-day intensive program, delegates experience the workings of Indian democracy firsthand, learning the art of negotiation, consensus-building, and effective communication while addressing real-world challenges facing our nation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Event Objectives */}
      <section className="py-24 bg-deepBlack">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h2 className="text-4xl font-bold mb-12 text-center text-gold uppercase tracking-wider">Event Objectives</h2>
          <div className="grid md:grid-cols-2 gap-8">
            {objectives.map((obj, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
                className="bg-darkBronze p-8 rounded-lg border border-mutedBrown hover:border-gold transition-all duration-300"
              >
                <div className="text-5xl text-gold mb-4">{obj.icon}</div>
                <h3 className="text-2xl font-bold mb-3 text-white">{obj.title}</h3>
                <p className="text-softGray">{obj.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Youth Parliament Concept */}
      <section className="py-24 bg-darkBrown">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-4xl font-bold mb-8 text-gold uppercase tracking-wider">Youth Parliament Concept</h2>
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-darkBronze p-8 rounded-lg border border-mutedBrown"
            >
              <p className="text-xl leading-relaxed mb-6 text-softGray">
                A Youth Parliament is a simulation of parliamentary proceedings where young participants take on the roles of Members of Parliament, debating and voting on bills, resolutions, and motions just like in the real Parliament.
              </p>
              <p className="text-xl leading-relaxed text-softGray">
                This experiential learning platform helps students understand democratic processes, develop public speaking skills, learn parliamentary etiquette, and gain insights into governance and policy-making while building confidence and critical thinking abilities.
              </p>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  )
}
