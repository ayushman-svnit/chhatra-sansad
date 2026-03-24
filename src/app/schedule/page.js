'use client'
import { motion } from 'framer-motion'
import { FaClock, FaCalendarDay } from 'react-icons/fa'

export default function Schedule() {
  const schedule = [
    {
      day: 'Day 1 — 4th April',
      sessions: [
        { time: '8:15 – 9:00', title: 'Registration Process', desc: 'Delegate check-in and credential verification' },
        { time: '9:00 – 10:15', title: 'Inauguration', desc: 'Chief Guest address and official event inauguration' },
        { time: '10:30 – 12:30', title: 'Session 1', desc: 'Introduction to agendas and committee proceedings' },
        { time: '12:30 – 2:00', title: 'Lunch', desc: 'Networking and informal consultations' },
        { time: '2:00 – 4:30', title: 'Session 2', desc: 'Formal debate and moderated caucus' },
        { time: '4:30 – 4:45', title: 'High Tea', desc: 'Refreshment break' },
        { time: '4:45 – 6:00', title: 'Session 3', desc: 'Continued deliberations and unmoderated caucus' },
        { time: '6:00 onwards', title: 'Cultural Program', desc: 'Performances and social mixer' },
      ]
    },
    {
      day: 'Day 2 — 5th April',
      sessions: [
        { time: '8:30 – 9:30', title: 'Breakfast', desc: 'Morning networking' },
        { time: '9:30 – 12:30', title: 'Session 4', desc: 'Resolution drafting and bloc negotiations' },
        { time: '12:30 – 2:00', title: 'Lunch', desc: 'Informal consultations' },
        { time: '2:00 – 4:00', title: 'Session 5', desc: 'Final debates and voting procedures' },
        { time: '4:00 – 4:15', title: 'High Tea', desc: 'Refreshment break' },
        { time: '4:15 – 5:00', title: 'Zero Hour', desc: 'Open floor discussions and special mentions' },
        { time: '5:00 – 6:00', title: 'Closing Ceremony', desc: 'Award distribution, vote of thanks and farewell' },
      ]
    }
  ]

  return (
    <main className="min-h-screen bg-deepBlack pt-20">
      <section className="py-16 text-center">
        <div className="container mx-auto px-4 max-w-[1200px]">
          <h1 className="text-4xl md:text-5xl font-bold text-gold mb-4">Event Schedule</h1>
          <p className="text-softGray text-lg">4th – 5th April 2026</p>
        </div>
      </section>

      <section className="pb-20">
        <div className="container mx-auto px-4 max-w-[800px]">
          {schedule.map((day, dayIndex) => (
            <motion.div
              key={dayIndex}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <FaCalendarDay className="text-gold text-2xl" />
                <h2 className="text-2xl font-bold text-gold">{day.day}</h2>
              </div>
              <div className="space-y-3">
                {day.sessions.map((session, sessionIndex) => (
                  <div key={sessionIndex} className="flex gap-4 bg-darkBronze border border-mutedBrown rounded-xl px-5 py-4">
                    <div className="flex items-center gap-2 text-gold font-semibold min-w-[130px] text-sm">
                      <FaClock className="flex-shrink-0" />
                      {session.time}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-bold">{session.title}</h3>
                      <p className="text-softGray text-sm mt-0.5">{session.desc}</p>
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
