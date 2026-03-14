'use client'
import { motion } from 'framer-motion'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-deepBlack">
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-6"
      >
        {/* Logo SVG */}
        <div className="relative w-48 h-48">
          {/* Outer spinning ring */}
          <motion.svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 200 200"
            animate={{ rotate: 360 }}
            transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
          >
            <circle
              cx="100" cy="100" r="92"
              fill="none"
              stroke="#C79330"
              strokeWidth="2"
              strokeDasharray="12 6"
              opacity="0.6"
            />
          </motion.svg>

          {/* Inner static ring */}
          <svg className="absolute inset-0 w-full h-full" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="80" fill="none" stroke="#C79330" strokeWidth="1.5" opacity="0.4" />
          </svg>

          {/* Main logo SVG — Parliament dome */}
          <motion.svg
            className="absolute inset-0 w-full h-full"
            viewBox="0 0 200 200"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {/* Dome base platform */}
            <rect x="38" y="128" width="124" height="6" rx="2" fill="#C79330" />

            {/* Dome columns */}
            {Array.from({ length: 11 }).map((_, i) => (
              <motion.rect
                key={i}
                x={46 + i * 10}
                y={100}
                width="4"
                height="28"
                rx="1"
                fill="#C79330"
                initial={{ scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.4 + i * 0.05, duration: 0.3, ease: 'easeOut' }}
                style={{ transformOrigin: `${48 + i * 10}px 128px` }}
              />
            ))}

            {/* Dome curved body */}
            <motion.path
              d="M38,100 Q100,42 162,100"
              fill="#C79330"
              fillOpacity="0.15"
              stroke="#C79330"
              strokeWidth="2.5"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.2, duration: 1, ease: 'easeInOut' }}
            />

            {/* Dome horizontal lines (texture) */}
            {[58, 68, 78, 88].map((y, i) => (
              <motion.path
                key={y}
                d={`M${52 + i * 4},${y} Q100,${y - 8 + i * 2} ${148 - i * 4},${y}`}
                fill="none"
                stroke="#C79330"
                strokeWidth="1"
                opacity="0.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.6 + i * 0.1, duration: 0.5 }}
              />
            ))}

            {/* Dome top knob */}
            <motion.circle
              cx="100" cy="50" r="4"
              fill="#C79330"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1, duration: 0.3 }}
            />

            {/* Flag pole */}
            <motion.line
              x1="100" y1="50" x2="100" y2="30"
              stroke="#C79330"
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 1.1, duration: 0.3 }}
            />

            {/* Flag */}
            <motion.path
              d="M100,30 L118,35 L100,40 Z"
              fill="#C79330"
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.3, duration: 0.4 }}
            />

            {/* Ribbon banner */}
            <motion.path
              d="M30,148 Q35,140 50,142 L150,142 Q165,140 170,148 Q165,158 150,155 L50,155 Q35,158 30,148 Z"
              fill="#16120F"
              stroke="#C79330"
              strokeWidth="1.5"
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.8, duration: 0.5, ease: 'easeOut' }}
              style={{ transformOrigin: '100px 148px' }}
            />

            {/* Ribbon left curl */}
            <motion.path
              d="M30,148 Q22,148 20,155 Q22,162 30,158"
              fill="none"
              stroke="#C79330"
              strokeWidth="1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.3 }}
            />
            {/* Ribbon right curl */}
            <motion.path
              d="M170,148 Q178,148 180,155 Q178,162 170,158"
              fill="none"
              stroke="#C79330"
              strokeWidth="1.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2, duration: 0.3 }}
            />

            {/* Center emblem circle on ribbon */}
            <motion.circle
              cx="100" cy="148" r="9"
              fill="#0F0B08"
              stroke="#C79330"
              strokeWidth="1.5"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.0, duration: 0.3 }}
            />
            <motion.circle
              cx="100" cy="148" r="5"
              fill="none"
              stroke="#C79330"
              strokeWidth="1"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 1.1, duration: 0.3 }}
            />
          </motion.svg>
        </div>

        {/* Text */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
        >
          <p className="text-gold text-3xl font-bold tracking-wider mb-1">छात्र संसद</p>
          <p className="text-softGray text-xs uppercase tracking-widest">Think India · SVNIT</p>
        </motion.div>

        {/* Loading bar */}
        <motion.div className="w-48 h-0.5 bg-mutedBrown rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gold rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ delay: 0.5, duration: 1.8, ease: 'easeInOut' }}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}
