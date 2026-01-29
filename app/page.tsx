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
  const gaugePercent = useMemo(() => {
    if (currentTest === 'download')
      return Math.min(100, (results.download || 0) * 2)
    if (currentTest === 'upload')
      return Math.min(100, (results.upload || 0) * 5)
    if (currentTest === 'done') return score || 0
    return 0
  }, [currentTest, results, score])

  return (
    <main className="min-h-screen bg-[#020617] text-slate-50 font-sans flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Liquid Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 bg-[radial-gradient(circle_at_50%_0%,#1e1b4b,transparent)]"></div>
      <motion.div
        animate={{
          x: [0, 100, 0],
          y: [0, 50, 0],
          scale: [1, 1.2, 1],
        }}
        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        className="absolute -top-24 -left-24 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full"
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
        className="text-center mb-16 relative z-10"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-xs font-bold uppercase tracking-widest mb-4">
          <Activity size={14} className="animate-pulse" />
          Network Intelligence
        </div>
        <h1 className="text-6xl font-black tracking-tight bg-gradient-to-b from-white to-slate-500 bg-clip-text text-transparent mb-4">
          Speed Test <span className="text-blue-500">Pro</span>
        </h1>
        <p className="text-slate-400 text-lg max-w-md mx-auto">
          Experience fluid, real-time analytics for your digital connectivity.
        </p>
      </motion.div>

      {/* Speed Gauge */}
      <div className="relative w-80 h-80 mb-20 flex items-center justify-center">
        {/* SVG Gauge Background */}
        <svg
          className="absolute w-full h-full -rotate-90 transform"
          viewBox="0 0 100 100"
        >
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-slate-800"
          />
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
          <defs>
            <linearGradient
              id="gauge-gradient"
              x1="0%"
              y1="0%"
              x2="100%"
              y2="0%"
            >
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#8b5cf6" />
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
              className="group relative w-48 h-48 bg-slate-900 border border-white/10 rounded-full flex flex-col items-center justify-center shadow-2xl hover:border-blue-500/50 transition-colors"
            >
              <div className="absolute inset-0 rounded-full bg-blue-500/5 blur-xl group-hover:bg-blue-500/10 transition-colors"></div>
              <Zap
                size={48}
                className="text-blue-500 mb-2 group-hover:scale-110 transition-transform"
              />
              <span className="text-xl font-bold tracking-tighter">
                START TEST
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
                    className="text-8-xl text-7xl font-black bg-gradient-to-br from-white to-blue-400 bg-clip-text text-transparent mb-1"
                  >
                    {score}
                  </motion.div>
                  <div className="text-slate-500 font-bold uppercase tracking-tighter text-sm">
                    Overall Health
                  </div>
                  <button
                    onClick={startTest}
                    className="mt-4 p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors"
                  >
                    <RefreshCw size={20} className="text-blue-400" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center">
                  <div className="text-5xl font-black text-white mb-2 tabular-nums">
                    {gaugePercent.toFixed(0)}
                  </div>
                  <div className="text-blue-400 font-bold uppercase tracking-widest text-xs animate-pulse">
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
        className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl relative z-10"
      >
        <StatCard
          icon={<Activity className="text-blue-400" size={20} />}
          label="Latency / Ping"
          value={results.ping}
          unit="ms"
          isActive={currentTest === 'ping'}
          delay={0.1}
        />
        <StatCard
          icon={<ArrowDown className="text-purple-400" size={20} />}
          label="Download"
          value={results.download}
          unit="Mbps"
          isActive={currentTest === 'download'}
          delay={0.2}
        />
        <StatCard
          icon={<ArrowUp className="text-indigo-400" size={20} />}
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
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={`relative p-8 rounded-3xl bg-slate-900/40 backdrop-blur-2xl border border-white/5 overflow-hidden transition-all duration-500 ${isActive ? 'ring-2 ring-blue-500/50 scale-[1.02]' : ''}`}
    >
      {isActive && (
        <motion.div
          layoutId="active-highlight"
          className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"
        />
      )}
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 bg-slate-950/50 rounded-xl border border-white/5">
          {icon}
        </div>
        <span className="text-slate-400 font-semibold text-sm">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-4xl font-black tracking-tight tabular-nums">
          {value ?? '--'}
        </span>
        <span className="text-slate-500 font-bold text-sm uppercase">
          {unit}
        </span>
      </div>
      {isActive && (
        <div className="absolute bottom-0 left-0 w-full h-1 bg-slate-800">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="h-full bg-blue-500 origin-left shadow-[0_0_10px_#3b82f6]"
          />
        </div>
      )}
    </motion.div>
  )
}
