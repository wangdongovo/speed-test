'use client'

import { useState, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Zap, ArrowDown, ArrowUp, Activity, RefreshCw } from 'lucide-react'

// Types for Speed Test Results
interface SpeedResults {
  ping: number | null
  download: number | null
  upload: number | null
}

export default function SpeedTestPage() {
  const [isTesting, setIsTesting] = useState(false)
  const [currentTest, setCurrentTest] = useState<
    'ping' | 'download' | 'upload' | 'done' | null
  >(null)
  const [results, setResults] = useState<SpeedResults>({
    ping: null,
    download: null,
    upload: null,
  })

  const runPingTest = useCallback(async () => {
    setCurrentTest('ping')
    const pings: number[] = []
    for (let i = 0; i < 5; i++) {
      const start = performance.now()
      await fetch('/favicon.ico', { cache: 'no-store' }).catch(() => {})
      const end = performance.now()
      pings.push(end - start)
      setResults(prev => ({
        ...prev,
        ping: Math.round(pings.reduce((a, b) => a + b) / pings.length),
      }))
      await new Promise(r => setTimeout(r, 100))
    }
  }, [])

  const runDownloadTest = useCallback(async () => {
    setCurrentTest('download')
    const start = performance.now()
    try {
      const response = await fetch(
        'https://upload.wikimedia.org/wikipedia/commons/3/3f/JPEG_example_flower.jpg',
        { cache: 'no-store' },
      )
      const reader = response.body?.getReader()
      let receivedLength = 0
      if (reader) {
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          receivedLength += value.length
          const currentDuration = (performance.now() - start) / 1000
          const mbps = Number(
            ((receivedLength * 8) / 1024 / 1024 / currentDuration).toFixed(2),
          )
          setResults(prev => ({ ...prev, download: mbps }))
        }
      }
    } catch {
      setResults(prev => ({ ...prev, download: 0.5 })) // Fallback for demo
    }
  }, [])

  const runUploadTest = useCallback(async () => {
    setCurrentTest('upload')
    const dummyData = new Uint8Array(2 * 1024 * 1024) // 2MB
    const start = performance.now()
    try {
      await fetch('/api/upload-test', {
        method: 'POST',
        body: dummyData,
      })
    } catch {}
    const end = performance.now()
    const durationInSeconds = (end - start) / 1000
    const sizeInBits = dummyData.length * 8
    const mbps = Number(
      (sizeInBits / 1024 / 1024 / durationInSeconds).toFixed(2),
    )
    setResults(prev => ({ ...prev, upload: mbps }))
  }, [])

  const startTest = async () => {
    setIsTesting(true)
    setResults({ ping: null, download: null, upload: null })

    await runPingTest()
    await new Promise(r => setTimeout(r, 400))
    await runDownloadTest()
    await new Promise(r => setTimeout(r, 400))
    await runUploadTest()

    setCurrentTest('done')
    setIsTesting(false)
  }

  const score = useMemo(() => {
    if (
      results.ping !== null &&
      results.download !== null &&
      results.upload !== null
    ) {
      return Math.max(
        0,
        Math.min(
          100,
          Math.round(
            (results.download * 1.5 + results.upload) / 2 - results.ping / 5,
          ),
        ),
      )
    }
    return null
  }, [results.ping, results.download, results.upload])

  // SVG Gauge Animation logic
  const activeColor = useMemo(() => {
    switch (currentTest) {
      case 'ping':
        return '#009F5E'
      case 'download':
        return '#009F5E'
      case 'upload':
        return '#A9CE56'
      case 'done':
        return '#009F5E'
      default:
        return '#009F5E'
    }
  }, [currentTest])

  // SVG Gauge Animation logic
  const gaugePercent = useMemo(() => {
    if (currentTest === 'download')
      return Math.min(100, (results.download || 0) * 2)
    if (currentTest === 'upload')
      return Math.min(100, (results.upload || 0) * 5)
    if (currentTest === 'done') return score || 0
    return 0
  }, [currentTest, results, score])

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#070001] font-sans flex flex-col items-center py-12 px-4 md:p-12 relative overflow-x-hidden">
      {/* Soft Background Accents */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_0%,rgba(0,159,94,0.03),transparent)]"></div>
      <motion.div
        animate={{
          x: [0, 50, 0],
          y: [0, 30, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-24 -left-24 w-96 h-96 bg-[#009F5E]/5 blur-[100px] rounded-full"
      />
      <motion.div
        animate={{
          x: [0, -80, 0],
          y: [0, 120, 0],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
        className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full"
      />

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12 md:mb-16 relative z-10 w-full max-w-2xl px-4"
      >
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white border border-[#E2E8F0] shadow-sm rounded-full text-[#009F5E] text-xs font-bold uppercase tracking-widest mb-6 backdrop-blur-md">
          <Activity size={14} className="animate-pulse" />
          Mobility Green Transformation
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-[#070001] mb-6 leading-[1.1]">
          Speed Test <span className="text-[#009F5E]">GX</span>
        </h1>
        <p className="text-[#94A3B8] text-base md:text-lg max-w-lg mx-auto leading-relaxed">
          Measuring the pulse of your digital mobility with carbon-conscious
          intelligence.
        </p>
      </motion.div>

      {/* Speed Gauge */}
      <div className="relative w-64 h-64 md:w-80 md:h-80 mb-16 md:mb-20 flex items-center justify-center">
        {/* SVG Gauge Background */}
        <svg
          className="absolute w-full h-full -rotate-90 transform"
          viewBox="0 0 100 100"
        >
          {/* Background Outer Ring */}
          <circle
            cx="50"
            cy="50"
            r="48"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="0.5"
          />
          {/* Dashed Inner Ring */}
          <circle
            cx="50"
            cy="50"
            r="42"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="1"
            strokeDasharray="2 4"
          />
          {/* Main Progress Track */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#F1F5F9"
            strokeWidth="2"
          />
          {/* Glowing Echo Ring (Delayed) */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={activeColor}
            strokeWidth="8"
            strokeDasharray="282.7"
            initial={{ strokeDashoffset: 282.7, opacity: 0 }}
            animate={{
              strokeDashoffset: 282.7 - (282.7 * gaugePercent) / 100,
              opacity: isTesting ? 0.15 : 0,
            }}
            transition={{ type: 'spring', stiffness: 20, damping: 20 }}
            strokeLinecap="round"
            style={{ filter: 'blur(8px)' }}
          />
          {/* Main Progress Bar */}
          <motion.circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#gauge-gradient)"
            strokeWidth="5"
            strokeDasharray="282.7"
            initial={{ strokeDashoffset: 282.7 }}
            animate={{ strokeDashoffset: 282.7 - (282.7 * gaugePercent) / 100 }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
            strokeLinecap="round"
          />
          {/* Scanning Radar Line */}
          {isTesting && (
            <motion.line
              x1="50"
              y1="50"
              x2="50"
              y2="5"
              stroke={activeColor}
              strokeWidth="1"
              strokeLinecap="round"
              initial={{ rotate: 0 }}
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
              style={{ originX: '50px', originY: '50px', opacity: 0.5 }}
            />
          )}
          <defs>
            <linearGradient
              id="gauge-gradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#009F5E" />
              <stop offset="100%" stopColor="#A9CE56" />
            </linearGradient>
          </defs>
        </svg>

        {/* Center Content */}
        <AnimatePresence mode="wait">
          {!isTesting && currentTest !== 'done' ? (
            <motion.button
              key="start"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.1, opacity: 0 }}
              onClick={startTest}
              className="group relative w-40 h-40 md:w-48 md:h-48 bg-white border border-[#E2E8F0] rounded-full flex flex-col items-center justify-center shadow-lg hover:shadow-xl transition-all duration-500"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#009F5E]/5 to-[#A9CE56]/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <Zap
                size={40}
                className="text-[#009F5E] mb-3 group-hover:scale-110 transition-transform md:size-48"
                style={{ width: '40px', height: '40px' }}
              />
              <span className="text-lg md:text-xl font-black tracking-tight text-[#070001]">
                START GX
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="active"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center z-10"
            >
              {currentTest === 'done' ? (
                <div className="flex flex-col items-center">
                  <motion.div
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="text-6xl md:text-7xl font-black text-[#070001] mb-1"
                  >
                    {score}
                  </motion.div>
                  <div className="text-[#94A3B8] font-bold uppercase tracking-widest text-xs md:text-sm">
                    GX Efficiency
                  </div>
                  <button
                    onClick={startTest}
                    className="mt-6 p-3 bg-white border border-[#E2E8F0] rounded-full hover:bg-[#F8FAFC] transition-colors shadow-sm"
                  >
                    <RefreshCw size={20} className="text-[#009F5E]" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="text-4xl md:text-5xl font-black text-[#070001] mb-2 tabular-nums">
                    {gaugePercent.toFixed(0)}
                  </div>
                  <div className="text-[#009F5E] font-bold uppercase tracking-widest text-[10px] md:text-xs animate-pulse bg-[#009F5E]/5 px-3 py-1 rounded-full">
                    {currentTest}...
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Results HUD */}
      <motion.div
        layout
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8 w-full max-w-6xl relative z-10 px-4"
      >
        <StatCard
          icon={<Activity size={24} />}
          label="Latency / Ping"
          value={results.ping}
          unit="ms"
          isActive={currentTest === 'ping'}
          delay={0.1}
        />
        <StatCard
          icon={<ArrowDown size={24} />}
          label="Download"
          value={results.download}
          unit="Mbps"
          isActive={currentTest === 'download'}
          delay={0.2}
        />
        <StatCard
          icon={<ArrowUp size={24} />}
          label="Upload"
          value={results.upload}
          unit="Mbps"
          isActive={currentTest === 'upload'}
          delay={0.3}
        />
      </motion.div>
    </main>
  )
}

interface StatCardProps {
  icon: React.ReactNode
  label: string
  value: number | null
  unit: string
  isActive: boolean
  delay: number
}

function StatCard({
  icon,
  label,
  value,
  unit,
  isActive,
  delay,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -6, transition: { duration: 0.3, ease: 'easeOut' } }}
      transition={{ delay }}
      className={`relative p-8 md:p-10 rounded-[40px] bg-white transition-all duration-700 overflow-hidden ${
        isActive
          ? 'shadow-[0_20px_50px_rgba(0,159,94,0.1)] border-2 border-[#009F5E]/30'
          : 'shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-[#E2E8F0] hover:shadow-md'
      }`}
    >
      {/* Active Gradient Pulse */}
      {isActive && (
        <motion.div
          animate={{ opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute inset-0 bg-gradient-to-br from-[#009F5E]/5 to-transparent pointer-events-none"
        />
      )}

      {/* Card Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <motion.div
            animate={isActive ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity }}
            className={`p-4 rounded-[20px] transition-all duration-500 ${
              isActive
                ? 'bg-gradient-to-br from-[#009F5E] to-[#A9CE56] text-white shadow-lg'
                : 'bg-[#F8FAFC] text-[#94A3B8] border border-[#E2E8F0]'
            }`}
          >
            {icon}
          </motion.div>
          <span
            className={`font-black text-sm uppercase tracking-widest transition-colors ${
              isActive ? 'text-[#070001]' : 'text-[#94A3B8]'
            }`}
          >
            {label}
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <motion.span
            key={value}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className={`text-5xl md:text-6xl font-black tracking-tighter tabular-nums transition-colors ${
              isActive ? 'text-[#070001]' : 'text-[#334155]'
            }`}
          >
            {value ?? '--'}
          </motion.span>
          <span className="text-[#94A3B8] font-black text-xs uppercase tracking-widest">
            {unit}
          </span>
        </div>
      </div>

      {/* Progress Footer */}
      {isActive && (
        <div className="absolute bottom-0 left-0 w-full h-1.5 bg-[#F1F5F9]">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.8, ease: 'circOut' }}
            className="h-full bg-gradient-to-r from-[#009F5E] to-[#A9CE56] origin-left"
          />
        </div>
      )}
    </motion.div>
  )
}
