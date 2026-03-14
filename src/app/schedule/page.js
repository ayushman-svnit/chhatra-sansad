'use client'
import { motion } from 'framer-motion'
import { FaClock, FaCalendarDay } from 'react-icons/fa'

export default function Schedule() {
  const schedule = [
    {
      day: 'Day 1 - April 15, 2026',
      sessions: [
        { time: '09:00 AM', title: 'Registration & Welcome', desc: 'Delegate check-in and orientation' },
        { time: '10:30 AM', title: 'Opening Ceremony', desc: 'Chief Guest address and event inauguration' },
        { time: '12:00 PM', title: 'Committee Session 1', desc: 'Introduction to agendas and ice-breaking' },
        { time: '02:00 PM', title: 'Lunch Break', desc: 'Networking opportunity' },
        { time: '03:30 PM', title: 'Committee Session 2', desc: 'Formal debate begins' },
        { time: '06:00 PM', title: 'Cultural Evening', desc: 'Performances and social mixer' }
      ]
    },
    {
      day: 'Day 2 - April 16, 2026',
      sessions: [
        { time: '09:00 AM', title: 'Committee Session 3', desc: 'Moderated caucus and discussions' },
        { time: '11:00 AM', title: 'Crisis Update', desc: 'Dynamic scenario introduction' },
        { time: '01:00 PM', title: 'Lunch Break', desc: 'Informal consultations' },
        { time: '02:30 PM', title: 'Committee Session 4', desc: 'Resolution drafting' },
        { time: '05:00 PM', title: 'Press Conference', desc: 'International Press coverage' },
        { time: '07:00 PM', title: 'Delegate Social', desc: 'Networking dinner' }
      ]
    },
    {
      day: 'Day 3 - April 17, 2026',
      sessions: [
        { time: '09:00 AM', title: 'Committee Session 5', desc: 'Final debates and voting' },
        { time: '11:30 AM', title: 'Closing Session', desc: 'Resolution presentation' },
        { time: '01:00 PM', title: 'Lunch Break', desc: 'Final networking' },
        { time: '02:30 PM', title: 'Award Ceremony', desc: 'Recognition of outstanding delegates' },
        { time: '04:00 PM', title: 'Closing Ceremony', desc: 'Vote of thanks and farewell' }
      ]
    }
  ]

  return (
    <main className="pt-20">
      <section className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">Event Schedule</h1>
          <p className="text-xl md:text-2xl">Three Days of Intensive Parliamentary Action</p>
        </div>
      </section>

      <section className="py-20 bg-light">
        <div className="container mx-auto px-4">
          {schedule.map((day, dayIndex) => (
            <motion.div
              key={dayIndex}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-12"
            >
              <div className="flex items-center gap-3 mb-6">
                <FaCalendarDay className="text-3xl text-primary" />
                <h2 className="text-3xl font-bold">{day.day}</h2>
              </div>
              <div className="space-y-4">
                {day.sessions.map((session, sessionIndex) => (
                  <div key={sessionIndex} className="card flex gap-4">
                    <div className="flex items-center gap-2 text-primary font-bold min-w-[100px]">
                      <FaClock />
                      {session.time}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold mb-1">{session.title}</h3>
                      <p className="text-gray-600">{session.desc}</p>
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
