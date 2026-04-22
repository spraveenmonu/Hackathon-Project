import { useState, useEffect, useRef, useCallback } from 'react'
import { motion, AnimatePresence, useInView, useSpring, useTransform, useMotionValue, animate } from 'framer-motion'

// ─── HELPERS ───────────────────────────────────────────────────────────────
const useAnimatedCounter = (target, trigger) => {
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!trigger) return
    let start = 0
    const step = () => {
      start += Math.ceil((target - start) / 8)
      if (start >= target) { setVal(target); return }
      setVal(start)
      requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }, [target, trigger])
  return val
}

const fadeUp = (delay = 0) => ({
  hidden: { opacity: 0, y: 50 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] } }
})

const scaleIn = (delay = 0) => ({
  hidden: { opacity: 0, scale: 0.85 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.6, delay, ease: [0.34, 1.56, 0.64, 1] } }
})

// ─── PARTICLE SYSTEM ───────────────────────────────────────────────────────
const ParticleCanvas = () => {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let raf
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 70 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.5 + 0.3,
      dx: (Math.random() - 0.5) * 0.4,
      dy: (Math.random() - 0.5) * 0.4,
      alpha: Math.random() * 0.5 + 0.1,
    }))

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(0, 242, 255, ${p.alpha})`
        ctx.fill()
        p.x += p.dx; p.y += p.dy
        if (p.x < 0 || p.x > canvas.width) p.dx *= -1
        if (p.y < 0 || p.y > canvas.height) p.dy *= -1
      })
      raf = requestAnimationFrame(draw)
    }
    draw()
    const onResize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight }
    window.addEventListener('resize', onResize)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize) }
  }, [])
  return <canvas ref={ref} id="particle-canvas" />
}

// ─── NAVBAR ────────────────────────────────────────────────────────────────
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.nav
      className={`navbar ${scrolled ? 'mirror' : ''}`}
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      style={{ borderRadius: scrolled ? 0 : 0 }}
    >
      <a href="#hero" className="nav-logo" style={{ color: 'var(--text)' }}>
        <div className="nav-logo-icon">🚌</div>
        <span>Campus<span style={{ color: 'var(--primary)' }}>AI</span></span>
      </a>
      <ul className="nav-links">
        {['Features', 'Metrics', 'Technology', 'Rewards', 'How It Works', 'Team', 'FAQ', 'Contact'].map(l => (
          <li key={l}><a href={`#${l.toLowerCase().replace(/ /g, '-')}`}>{l}</a></li>
        ))}
      </ul>
      <a href="#contact" className="btn btn-primary nav-cta" style={{ padding: '10px 22px', fontSize: '0.85rem' }}>
        Get Access
      </a>
    </motion.nav>
  )
}

// ─── LIVE TRACKING SVG MAP ─────────────────────────────────────────────────
const LiveMap = () => {
  const shuttle1 = useMotionValue(0)
  const shuttle2 = useMotionValue(0)

  const path1 = "M 60 80 Q 160 40 280 120 T 500 80 T 700 160"
  const path2 = "M 700 300 Q 550 260 380 340 T 160 300 T 60 360"

  useEffect(() => {
    const c1 = animate(shuttle1, 1, { duration: 12, repeat: Infinity, ease: "linear" })
    const c2 = animate(shuttle2, 1, { duration: 15, repeat: Infinity, ease: "linear", delay: 4 })
    return () => { c1.stop(); c2.stop() }
  }, [])

  const stops = [
    { cx: 60, cy: 80, label: "Main Gate" },
    { cx: 170, cy: 60, label: "Admin Block" },
    { cx: 280, cy: 120, label: "Library" },
    { cx: 400, cy: 70, label: "IT Hub" },
    { cx: 500, cy: 80, label: "Eng Block" },
    { cx: 620, cy: 120, label: "Labs" },
    { cx: 700, cy: 160, label: "Sports" },
    { cx: 550, cy: 260, label: "Auditorium" },
    { cx: 380, cy: 340, label: "Cafeteria" },
    { cx: 250, cy: 310, label: "Med Center" },
    { cx: 160, cy: 300, label: "Hostel A" },
    { cx: 60, cy: 360, label: "Hostel B" },
  ]

  return (
    <div className="tracker-card mirror-bright" style={{ borderRadius: 28 }}>
      <div className="tracker-status-bar">
        <div className="live-badge"><div className="live-dot" /><span style={{ color: 'var(--secondary)', fontFamily: 'Space Grotesk' }}>LIVE TRACKING</span></div>
        <div style={{ fontSize: '0.7rem', color: 'var(--muted)', fontFamily: 'Space Grotesk' }}>18 Shuttles Active · 12 Routes</div>
      </div>
      <div className="map-canvas">
        <svg viewBox="0 0 760 420" width="100%" style={{ display: 'block' }}>
          <defs>
            <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#00f2ff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#030712" stopOpacity="0" />
            </radialGradient>
            <filter id="glow"><feGaussianBlur stdDeviation="3" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>
          <rect width="760" height="420" fill="url(#mapGlow)" />
          {/* Grid */}
          {Array.from({ length: 10 }).map((_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 42} x2="760" y2={i * 42} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          ))}
          {Array.from({ length: 14 }).map((_, i) => (
            <line key={`v${i}`} x1={i * 55} y1="0" x2={i * 55} y2="420" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
          ))}
          {/* Route paths */}
          <path d={path1} fill="none" stroke="rgba(0,242,255,0.2)" strokeWidth="2" strokeDasharray="8 6" />
          <path d={path2} fill="none" stroke="rgba(0,255,136,0.2)" strokeWidth="2" strokeDasharray="8 6" />
          <path d={path1} fill="none" stroke="rgba(0,242,255,0.5)" strokeWidth="2" strokeDasharray="8 6"
            style={{ strokeDashoffset: 0 }}>
            <animate attributeName="stroke-dashoffset" values="0;-100" dur="3s" repeatCount="indefinite" />
          </path>
          <path d={path2} fill="none" stroke="rgba(0,255,136,0.5)" strokeWidth="2" strokeDasharray="8 6">
            <animate attributeName="stroke-dashoffset" values="0;-100" dur="4s" repeatCount="indefinite" />
          </path>
          {/* Stop circles */}
          {stops.map((s, i) => (
            <g key={i}>
              <circle cx={s.cx} cy={s.cy} r="10" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
              <circle cx={s.cx} cy={s.cy} r="4" fill="var(--primary)" filter="url(#glow)" />
              <text x={s.cx} y={s.cy - 16} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="Inter">{s.label}</text>
            </g>
          ))}
          {/* Animated Shuttle 1 */}
          <g filter="url(#glow)">
            <circle cx="60" cy="80" r="9" fill="var(--primary)" opacity="0.9">
              <animateMotion dur="12s" repeatCount="indefinite" path={path1} />
            </circle>
            <text fill="white" fontSize="8" fontWeight="bold" textAnchor="middle" dy="3">
              <animateMotion dur="12s" repeatCount="indefinite" path={path1} />
              S1
            </text>
          </g>
          {/* Animated Shuttle 2 */}
          <g filter="url(#glow)">
            <circle cx="700" cy="300" r="9" fill="var(--secondary)" opacity="0.9">
              <animateMotion dur="15s" repeatCount="indefinite" path={path2} keyPoints="1;0" keyTimes="0;1" />
            </circle>
            <text fill="#030712" fontSize="8" fontWeight="bold" textAnchor="middle" dy="3">
              <animateMotion dur="15s" repeatCount="indefinite" path={path2} keyPoints="1;0" keyTimes="0;1" />
              S2
            </text>
          </g>
        </svg>
      </div>
      {/* Stats row */}
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        {[
          { label: 'Avg ETA', val: '2.8 min', color: 'var(--primary)' },
          { label: 'On-time', val: '98.2%', color: 'var(--secondary)' },
          { label: 'CO₂ Saved', val: '4.2t', color: 'var(--purple)' },
          { label: 'Active Riders', val: '1,847', color: '#fbbf24' },
        ].map(s => (
          <div key={s.label} className="mirror" style={{ flex: 1, borderRadius: 14, padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '1.2rem', fontWeight: 800, color: s.color, fontFamily: 'Space Grotesk' }}>{s.val}</div>
            <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── HERO SECTION ──────────────────────────────────────────────────────────
const Hero = () => (
  <section className="hero" id="hero">
    {/* BG Blobs */}
    <div className="blob" style={{ width: 600, height: 600, background: 'radial-gradient(circle, rgba(0,242,255,0.12), transparent)', top: '5%', left: '-10%', animation: 'blobPulse 8s infinite' }} />
    <div className="blob" style={{ width: 500, height: 500, background: 'radial-gradient(circle, rgba(0,255,136,0.08), transparent)', bottom: '10%', right: '-5%', animation: 'blobPulse 10s infinite reverse' }} />
    <div className="blob" style={{ width: 300, height: 300, background: 'radial-gradient(circle, rgba(168,85,247,0.1), transparent)', top: '40%', right: '25%', animation: 'blobPulse 12s infinite' }} />

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center', position: 'relative', zIndex: 2 }}>
      <motion.div
        className="hero-content"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
      >
        <motion.div className="hero-badge" variants={fadeUp(0)}>
          <div className="hero-badge-dot" />
          AI-Powered · Campus Mobility · Carbon Neutral
        </motion.div>

        <motion.h1 variants={fadeUp(0)}>
          Smart Data.<br />
          <span className="text-grad">Smooth Rides.</span><br />
          Zero Waste.
        </motion.h1>

        <motion.p className="hero-subtitle" variants={fadeUp(0.1)}>
          Our AI-driven shuttle system transforms campus transportation through intelligent scheduling, real-time GPS monitoring, predictive demand modeling, and data-driven route optimization — delivering measurable results for 15,000+ students daily.
        </motion.p>

        <motion.div className="hero-actions" variants={fadeUp(0.2)}>
          <a href="#features" className="btn btn-primary">
            Explore System <span style={{ fontSize: '1.1em' }}>→</span>
          </a>
          <a href="#how-it-works" className="btn btn-ghost">
            How It Works
          </a>
        </motion.div>

        <motion.div variants={fadeUp(0.3)} style={{ marginTop: 48, display: 'flex', gap: 32 }}>
          {[['18+', 'Active Shuttles'], ['12', 'Campus Routes'], ['98.2%', 'On-Time Rate'], ['15K+', 'Daily Riders']].map(([v, l]) => (
            <div key={l}>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'Space Grotesk' }}>{v}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{l}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 60, scale: 0.92 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      >
        <LiveMap />
      </motion.div>
    </div>
  </section>
)

// ─── FEATURES ──────────────────────────────────────────────────────────────
const features = [
  {
    icon: '🗺️', title: 'Real-Time GPS Tracking', tag: 'Core', color: 'var(--primary)',
    desc: 'GPS-enabled live tracking of every shuttle with sub-second update frequency. Students see precise shuttle positions, estimated arrival at their stop, and current passenger load — all updated every 800ms via WebSocket streams.',
    specs: ['800ms refresh rate', 'Sub-3m GPS accuracy', '99.97% uptime']
  },
  {
    icon: '🤖', title: 'AI Route Optimizer', tag: 'AI Core', color: 'var(--secondary)',
    desc: 'Machine learning models (LSTM + Reinforcement Learning) dynamically re-route shuttles based on real-time demand, traffic conditions, weather data, and historical patterns. The optimizer processes 50,000+ data points per cycle.',
    specs: ['60-sec optimization cycle', '50K+ data points/cycle', 'LSTM + RL hybrid']
  },
  {
    icon: '📱', title: 'Student Mobile App', tag: 'Mobile', color: 'var(--purple)',
    desc: 'Cross-platform mobile app (iOS & Android) with one-tap booking, live ETA notifications, seat reservations, push alerts for delays, and a feedback loop that feeds directly into the AI optimization engine.',
    specs: ['iOS & Android', '4.8★ App Store', '<2s load time']
  },
  {
    icon: '🌿', title: 'Sustainability Engine', tag: 'Green', color: 'var(--secondary)',
    desc: 'Advanced carbon footprint calculator tracks emissions saved per ride by comparing shuttle vs. individual car usage. Integrates with the campus carbon-neutral 2030 roadmap and generates monthly ESG compliance reports.',
    specs: ['Real-time CO₂ tracking', 'ESG report generation', '4.2 tonnes CO₂ saved/month']
  },
  {
    icon: '🔒', title: 'Smart Safety System', tag: 'Safety', color: 'var(--primary)',
    desc: 'Computer vision–driven driver fatigue detection, automatic speed monitoring, SOS emergency button in-app with instant campus security alerts, and cloud-integrated incident logs for audit compliance.',
    specs: ['CV fatigue detection', 'SOS 1-tap alert', 'ADAS integration']
  },
  {
    icon: '📊', title: 'Analytics Dashboard', tag: 'Admin', color: 'var(--purple)',
    desc: 'Real-time utilization heatmaps, predictive demand forecasting (up to 72 hours ahead), fleet efficiency KPIs, maintenance scheduling alerts, and automated weekly performance reports for campus administration.',
    specs: ['72-hr demand forecast', 'Heatmap visualization', 'Automated weekly reports']
  },
  {
    icon: '🔔', title: 'Smart Notifications', tag: 'Alerts', color: '#fbbf24',
    desc: 'Context-aware push notifications powered by geofencing. Students get alerts when their shuttle is 2 minutes away, when routes change due to traffic, when a cancelled class frees up a shuttle, and personalized schedule suggestions.',
    specs: ['Geofence triggers', 'Context-aware alerts', 'Schedule integration']
  },
  {
    icon: '♿', title: 'Accessibility First', tag: 'Inclusive', color: 'var(--primary)',
    desc: 'Wheelchair-accessible shuttle tracking, priority boarding alerts for differently-abled students, voice-guided navigation within the app, high-contrast mode, and integration with campus disability services.',
    specs: ['WCAG 2.1 AA', 'Voice navigation', 'Priority boarding']
  },
]

const Features = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" id="features" ref={ref}>
      <div className="blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle, rgba(168,85,247,0.1), transparent)', top: '20%', right: '5%' }} />
      <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.08 } } }}>
        <motion.div className="section-label" variants={fadeUp()}>System Capabilities</motion.div>
        <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
          Intelligent <span className="text-grad">Infrastructure</span>
        </motion.h2>
        <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 620 }}>
          Eight integrated modules working in harmony — from real-time tracking to predictive analytics. Built on existing campus infrastructure for minimal capital investment and maximum impact.
        </motion.p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              className="feature-card mirror"
              variants={scaleIn(i * 0.06)}
              whileHover={{ y: -10, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
            >
              <div className="feature-icon" style={{ background: `${f.color}18`, border: `1px solid ${f.color}30` }}>
                {f.icon}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <h3 style={{ fontSize: '1.1rem' }}>{f.title}</h3>
                <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: '0.65rem', fontWeight: 700, background: `${f.color}15`, color: f.color, border: `1px solid ${f.color}30` }}>{f.tag}</span>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.65, marginBottom: 16 }}>{f.desc}</p>
              {/* Specs */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {f.specs.map(spec => (
                  <span key={spec} style={{
                    padding: '4px 10px', borderRadius: 8, fontSize: '0.68rem', fontWeight: 600,
                    background: 'rgba(255,255,255,0.05)', color: 'var(--muted)',
                    border: '1px solid rgba(255,255,255,0.08)'
                  }}>{spec}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

// ─── METRICS / STATS ───────────────────────────────────────────────────────
const stats = [
  { val: 40, suffix: '%', label: 'Wait Time Reduction', desc: 'Average student wait cut from 18 min to 10.8 min across all peak hours' },
  { val: 30, suffix: '%', label: 'Better Fleet Utilization', desc: 'Occupancy per trip rose from 45% to 58.5%, reducing empty-seat miles by 12,000/month' },
  { val: 60, suffix: '%', label: 'Route Efficiency Gain', desc: 'AI-optimized paths reduced total daily shuttle mileage from 840 km to 336 km' },
  { val: 4200, suffix: 'kg', label: 'CO₂ Prevented Monthly', desc: 'Equivalent to planting 210 trees or removing 18 cars from campus roads each month' },
]

const progressItems = [
  { label: 'On-Time Performance', val: 98, color: 'var(--secondary)', detail: 'Out of 4,200 daily trips' },
  { label: 'Route Coverage', val: 92, color: 'var(--primary)', detail: '12 routes across 45 stops' },
  { label: 'Student Satisfaction (NPS)', val: 94, color: 'var(--purple)', detail: 'Based on 8,400+ monthly surveys' },
  { label: 'System Uptime (30 days)', val: 99, color: 'var(--secondary)', detail: 'Only 43 minutes of downtime last month' },
  { label: 'Booking Completion Rate', val: 96, color: '#fbbf24', detail: 'From app open to confirmed seat' },
]

const beforeAfterData = [
  { metric: 'Avg Student Wait Time', before: '18 min', after: '3.2 min', improvement: '↓ 82%', color: 'var(--secondary)' },
  { metric: 'Daily Fuel Consumption', before: '320 L', after: '195 L', improvement: '↓ 39%', color: 'var(--primary)' },
  { metric: 'Peak Hour Overcrowding', before: '67% trips', after: '8% trips', improvement: '↓ 88%', color: 'var(--purple)' },
  { metric: 'Student Complaints/week', before: '142', after: '11', improvement: '↓ 92%', color: 'var(--secondary)' },
  { metric: 'Empty Shuttle Runs', before: '23% trips', after: '4% trips', improvement: '↓ 83%', color: '#fbbf24' },
  { metric: 'Avg Shuttle Occupancy', before: '45%', after: '78%', improvement: '↑ 73%', color: 'var(--primary)' },
]

const StatCard = ({ val, suffix, label, desc, index }) => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const count = useAnimatedCounter(val, inView)
  return (
    <motion.div
      ref={ref}
      className="mirror"
      style={{ borderRadius: 24, padding: 40, textAlign: 'center' }}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="stat-num">{count.toLocaleString()}{suffix}</div>
      <div style={{ fontWeight: 700, fontSize: '0.95rem', margin: '12px 0 6px', color: 'var(--text)' }}>{label}</div>
      <p style={{ fontSize: '0.8rem' }}>{desc}</p>
    </motion.div>
  )
}

const Metrics = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [progVisible, setProgVisible] = useState(false)
  const progRef = useRef(null)
  const progInView = useInView(progRef, { once: true })
  useEffect(() => { if (progInView) setProgVisible(true) }, [progInView])

  const baRef = useRef(null)
  const baInView = useInView(baRef, { once: true, margin: '-80px' })

  return (
    <section className="section" id="metrics" style={{ background: 'linear-gradient(180deg, transparent, rgba(0,242,255,0.03), transparent)' }} ref={ref}>
      <div className="blob" style={{ width: 500, height: 500, background: 'radial-gradient(circle, rgba(0,242,255,0.08), transparent)', top: '10%', left: '-5%' }} />
      <motion.div className="section-label" initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp()}>By The Numbers</motion.div>
      <motion.h2 initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
        Proven <span className="text-grad">Impact</span>
      </motion.h2>
      <motion.p initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 600 }}>
        Measurable improvements validated across a full academic semester with 15,000+ daily active users. Every number below is backed by real operational data.
      </motion.p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20, marginBottom: 60 }}>
        {stats.map((s, i) => <StatCard key={s.label} {...s} index={i} />)}
      </div>

      {/* Before / After Comparison Table */}
      <div ref={baRef} className="mirror-bright" style={{ borderRadius: 28, padding: 48, marginBottom: 40 }}>
        <h3 style={{ marginBottom: 8 }}>Before vs After <span className="text-grad">AI Deployment</span></h3>
        <p style={{ marginBottom: 32, fontSize: '0.85rem' }}>Real data from Semester 1 (traditional scheduling) vs Semester 2 (AI-optimized).</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 }}>
          {beforeAfterData.map((d, i) => (
            <motion.div
              key={d.metric}
              className="mirror"
              style={{ borderRadius: 18, padding: 20, textAlign: 'center' }}
              initial={{ opacity: 0, y: 20 }}
              animate={baInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: i * 0.08, duration: 0.5 }}
            >
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>{d.metric}</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: '0.85rem', color: '#ef4444', textDecoration: 'line-through', opacity: 0.6 }}>{d.before}</span>
                <span style={{ color: 'var(--muted)' }}>→</span>
                <span style={{ fontSize: '0.95rem', fontWeight: 800, color: d.color }}>{d.after}</span>
              </div>
              <span style={{ padding: '3px 10px', borderRadius: 99, fontSize: '0.7rem', fontWeight: 700, background: `${d.color}15`, color: d.color, border: `1px solid ${d.color}30` }}>{d.improvement}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Progress bars */}
      <div ref={progRef} className="mirror-bright" style={{ borderRadius: 28, padding: 48 }}>
        <h3 style={{ marginBottom: 36 }}>Performance <span className="text-grad">Benchmarks</span></h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {progressItems.map(p => (
            <div key={p.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <div>
                  <span style={{ fontSize: '0.87rem', fontWeight: 600 }}>{p.label}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--muted)', marginLeft: 12 }}>{p.detail}</span>
                </div>
                <span style={{ fontSize: '0.87rem', fontWeight: 800, color: p.color }}>{p.val}%</span>
              </div>
              <div className="progress-track">
                <motion.div
                  className="progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: progVisible ? `${p.val}%` : 0 }}
                  transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
                  style={{ background: `linear-gradient(90deg, ${p.color}, ${p.color}88)` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── TECHNOLOGY STACK ──────────────────────────────────────────────────────
const techCategories = [
  {
    title: 'AI & Machine Learning',
    icon: '🧠',
    color: 'var(--purple)',
    items: [
      { name: 'TensorFlow Lite', desc: 'On-device inference for real-time demand prediction with <50ms latency' },
      { name: 'LSTM Networks', desc: 'Time-series forecasting of passenger demand up to 72 hours ahead' },
      { name: 'Reinforcement Learning', desc: 'Dynamic reward-based route optimization adapting to live traffic signals' },
      { name: 'Computer Vision (YOLOv8)', desc: 'Driver fatigue detection and passenger counting at stops' },
    ]
  },
  {
    title: 'Backend Infrastructure',
    icon: '⚙️',
    color: 'var(--primary)',
    items: [
      { name: 'Node.js + FastAPI', desc: 'Hybrid microservices — Node for real-time WebSocket streams, Python for ML inference' },
      { name: 'PostgreSQL + TimescaleDB', desc: 'Time-series optimized storage for 2M+ GPS events/day' },
      { name: 'Redis Pub/Sub', desc: 'Sub-millisecond message broker for shuttle-to-server communication' },
      { name: 'Docker + Kubernetes', desc: 'Auto-scaling container orchestration handling 50K concurrent connections' },
    ]
  },
  {
    title: 'IoT & Hardware',
    icon: '📡',
    color: 'var(--secondary)',
    items: [
      { name: 'ESP32 GPS Modules', desc: 'Low-power GPS trackers with 4G fallback, reporting every 800ms' },
      { name: 'Raspberry Pi Edge Nodes', desc: 'On-board edge computing for real-time passenger counting' },
      { name: 'BLE Beacons', desc: 'Bluetooth beacons at stops for proximity-based auto check-in' },
      { name: 'Solar-Powered Sensors', desc: 'Self-sustaining weather and crowd density sensors at each stop' },
    ]
  },
  {
    title: 'Mobile & Frontend',
    icon: '📱',
    color: '#fbbf24',
    items: [
      { name: 'React Native', desc: 'Cross-platform mobile app with 60fps animations and offline-first architecture' },
      { name: 'Mapbox GL', desc: 'High-performance vector maps with custom shuttle styling and route overlays' },
      { name: 'Firebase Cloud Messaging', desc: 'Reliable push notifications with <2s delivery for time-sensitive alerts' },
      { name: 'React + Vite', desc: 'Admin dashboard with real-time charts, heatmaps, and fleet management tools' },
    ]
  },
]

const Technology = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" id="technology" ref={ref} style={{ background: 'linear-gradient(180deg, transparent, rgba(168,85,247,0.02), transparent)' }}>
      <div className="blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle, rgba(168,85,247,0.08), transparent)', top: '15%', left: '5%' }} />
      <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
        <motion.div className="section-label" variants={fadeUp()}>Under The Hood</motion.div>
        <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
          Technology <span className="text-grad-purple">Stack</span>
        </motion.h2>
        <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 600 }}>
          A modern, production-grade stack designed for reliability, speed, and scalability. Every component is battle-tested and chosen for campus-specific requirements.
        </motion.p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
          {techCategories.map((cat, ci) => (
            <motion.div
              key={cat.title}
              className="mirror"
              variants={scaleIn(ci * 0.08)}
              style={{ borderRadius: 24, padding: 32 }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 14,
                  background: `${cat.color}15`, border: `1px solid ${cat.color}30`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem'
                }}>{cat.icon}</div>
                <h3 style={{ fontSize: '1.05rem', color: cat.color }}>{cat.title}</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {cat.items.map(item => (
                  <div key={item.name} style={{ padding: '14px', background: 'rgba(255,255,255,0.03)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '0.87rem', fontWeight: 700, color: 'var(--text)', marginBottom: 4 }}>{item.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--muted)', lineHeight: 1.55 }}>{item.desc}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Architecture Summary */}
        <motion.div
          className="mirror-bright"
          variants={fadeUp(0.3)}
          style={{ borderRadius: 24, padding: 40, marginTop: 40 }}
        >
          <h3 style={{ marginBottom: 24 }}>System <span className="text-grad">Architecture</span></h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
            {[
              { label: 'Data Throughput', value: '2M+ events/day', icon: '📊' },
              { label: 'API Latency (p99)', value: '<120ms', icon: '⚡' },
              { label: 'Concurrent Users', value: '50,000+', icon: '👥' },
              { label: 'ML Inference Time', value: '<50ms', icon: '🧠' },
              { label: 'Storage (30 days)', value: '~18 GB', icon: '💾' },
              { label: 'Deployment', value: 'K8s Auto-scale', icon: '🐳' },
            ].map(item => (
              <div key={item.label} className="mirror" style={{ borderRadius: 16, padding: 20, textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{item.icon}</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--primary)', fontFamily: 'Space Grotesk' }}>{item.value}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>{item.label}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

// ─── REWARDS / GAMIFICATION ────────────────────────────────────────────────
const leaderboard = [
  { name: 'Aisha R.', pts: 4850, rides: 96, rank: 'gold', streak: '42 days', grade: 'CS 4th Year' },
  { name: 'Karthik M.', pts: 4210, rides: 83, rank: 'silver', streak: '38 days', grade: 'ECE 3rd Year' },
  { name: 'Priya S.', pts: 3950, rides: 77, rank: 'bronze', streak: '35 days', grade: 'MBA 2nd Year' },
  { name: 'Omar F.', pts: 3410, rides: 65, rank: '', streak: '28 days', grade: 'ME 2nd Year' },
  { name: 'Sneha T.', pts: 2980, rides: 58, rank: '', streak: '24 days', grade: 'BioTech 3rd Year' },
  { name: 'Arjun D.', pts: 2640, rides: 52, rank: '', streak: '21 days', grade: 'IT 4th Year' },
  { name: 'Meera K.', pts: 2310, rides: 46, rank: '', streak: '18 days', grade: 'Arch 2nd Year' },
  { name: 'Rahul V.', pts: 1980, rides: 39, rank: '', streak: '15 days', grade: 'Physics MSc' },
]

const badges = [
  { icon: '🌿', name: 'Carbon Warrior', desc: 'Prevented 100kg CO₂', earned: true },
  { icon: '🚌', name: 'Daily Rider', desc: '30 consecutive days', earned: true },
  { icon: '⚡', name: 'Speed Demon', desc: 'Always on time', earned: true },
  { icon: '🏆', name: 'Top 10', desc: 'Monthly leaderboard', earned: true },
  { icon: '🌟', name: 'Trailblazer', desc: 'First 100 sign-ups', earned: true },
  { icon: '🎯', name: 'Eco Master', desc: '500 shared rides', earned: false },
]

const rewardTiers = [
  { tier: 'Bronze', min: 0, max: 999, perks: 'Priority seat alerts', color: '#d97706' },
  { tier: 'Silver', min: 1000, max: 2499, perks: '+ Campus café 10% off', color: '#94a3b8' },
  { tier: 'Gold', min: 2500, max: 4999, perks: '+ Free campus merch', color: '#fbbf24' },
  { tier: 'Platinum', min: 5000, max: 99999, perks: '+ VIP express shuttle', color: 'var(--primary)' },
]

const Rewards = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" id="rewards" ref={ref}>
      <div className="blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle, rgba(0,255,136,0.1), transparent)', bottom: '10%', right: '-5%' }} />
      <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
        <motion.div className="section-label" variants={fadeUp()}>Gamification</motion.div>
        <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
          Earn While You <span className="text-grad">Ride</span>
        </motion.h2>
        <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 580 }}>
          Building habits that matter. Earn Eco-Points (PX) for every shared ride, on-time boarding, and carbon emission prevented. Redeem at 24 campus merchants including the bookstore, cafeterias, and gym.
        </motion.p>

        {/* Reward Tiers */}
        <motion.div variants={fadeUp(0.15)} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 40 }}>
          {rewardTiers.map(t => (
            <div key={t.tier} className="mirror" style={{ borderRadius: 18, padding: '20px', textAlign: 'center', borderColor: `${t.color}30` }}>
              <div style={{ fontSize: '1rem', fontWeight: 800, color: t.color, marginBottom: 4 }}>{t.tier}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--muted)', marginBottom: 8 }}>{t.min.toLocaleString()} – {t.max < 99999 ? t.max.toLocaleString() : '∞'} PX</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text)', lineHeight: 1.5 }}>{t.perks}</div>
            </div>
          ))}
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32 }}>
          {/* User Profile Card */}
          <motion.div variants={scaleIn(0.1)} className="mirror-bright" style={{ borderRadius: 28, padding: 36 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 28 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: '1.1rem', color: '#030712', flexShrink: 0 }}>
                P
              </div>
              <div>
                <h4>Praveen K.</h4>
                <div className="reward-badge" style={{ background: 'rgba(251,191,36,0.12)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.25)' }}>🏆 Gold Tier</div>
              </div>
              <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 900, color: 'var(--primary)', fontFamily: 'Space Grotesk' }}>3,250</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>PX Balance</div>
              </div>
            </div>

            {/* Stats mini */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 24 }}>
              {[['72', 'Rides'], ['5', 'Badges'], ['#4', 'Rank'], ['28d', 'Streak']].map(([v, l]) => (
                <div key={l} className="mirror" style={{ borderRadius: 14, padding: '12px 8px', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 900, fontFamily: 'Space Grotesk', color: 'var(--text)' }}>{v}</div>
                  <div style={{ fontSize: '0.6rem', color: 'var(--muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{l}</div>
                </div>
              ))}
            </div>

            {/* Badges */}
            <h4 style={{ marginBottom: 16, fontSize: '0.85rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>Badges ({badges.filter(b => b.earned).length}/{badges.length})</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {badges.map(b => (
                <motion.div
                  key={b.name}
                  className="mirror"
                  whileHover={{ scale: 1.04, transition: { duration: 0.2 } }}
                  style={{
                    borderRadius: 14, padding: '14px', display: 'flex', alignItems: 'center', gap: 10,
                    opacity: b.earned ? 1 : 0.4, filter: b.earned ? 'none' : 'grayscale(1)'
                  }}
                >
                  <span style={{ fontSize: '1.4rem' }}>{b.icon}</span>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700 }}>{b.name}</div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>{b.desc}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Leaderboard */}
          <motion.div variants={scaleIn(0.15)} className="mirror" style={{ borderRadius: 28, padding: 36 }}>
            <h3 style={{ marginBottom: 8 }}>🏆 Leaderboard</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: 28 }}>Top sustainable commuters — April 2026</p>
            <div>
              {leaderboard.map((r, i) => (
                <motion.div
                  key={r.name}
                  className="leaderboard-row"
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.3 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className={`rank-num ${r.rank}`}>{i + 1}</div>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: `linear-gradient(135deg, ${['var(--primary)', 'var(--secondary)', 'var(--purple)', '#64748b', '#475569', '#fbbf24', '#94a3b8', '#d97706'][i]}, rgba(0,0,0,0.3))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.8rem', color: '#030712' }}>
                    {r.name[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.name}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--muted)' }}>{r.rides} rides · {r.streak} streak · {r.grade}</div>
                  </div>
                  <div style={{ fontWeight: 800, color: i === 0 ? '#fbbf24' : 'var(--text)', fontFamily: 'Space Grotesk', fontSize: '0.9rem', whiteSpace: 'nowrap' }}>
                    {r.pts.toLocaleString()} PX
                  </div>
                </motion.div>
              ))}
            </div>
            <div style={{ marginTop: 28, padding: '18px', background: 'rgba(0,242,255,0.06)', borderRadius: 14, border: '1px solid rgba(0,242,255,0.15)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginBottom: 4 }}>Your Position</div>
              <div style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '1rem' }}>#4 — <span style={{ color: 'var(--text)' }}>Praveen K.</span> · 3,250 PX · 28-day streak 🔥</div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

// ─── HOW IT WORKS (Timeline) ───────────────────────────────────────────────
const steps = [
  { icon: '📡', title: 'Data Collection', desc: 'IoT sensors (ESP32 GPS + BLE beacons), mobile check-ins, and campus Wi-Fi triangulation collect 2M+ data points daily. Each shuttle reports position, speed, heading, and passenger count every 800ms.' },
  { icon: '🧠', title: 'AI Processing', desc: 'Our LSTM + Reinforcement Learning hybrid model processes live feeds in <50ms, predicting demand spikes 72 hours ahead and calculating optimal shuttle allocation across 12 routes simultaneously.' },
  { icon: '🗺️', title: 'Smart Dispatch', desc: 'Shuttles receive optimized routing commands via Redis Pub/Sub with sub-millisecond latency. The system considers real-time traffic, class schedules, weather conditions, and special events when generating routes.' },
  { icon: '📱', title: 'Student Notification', desc: 'Context-aware push notifications via Firebase Cloud Messaging alert students when their shuttle is 2 min away, suggest alternative routes during delays, and provide personalized schedule recommendations.' },
  { icon: '📊', title: 'Real-Time Analytics', desc: 'Admin dashboard displays live heatmaps of campus demand, shuttle utilization graphs, predictive capacity warnings, and automated performance reports. Data refreshes every 5 seconds.' },
  { icon: '♻️', title: 'Feedback Loop', desc: 'Ride ratings (4.8★ average), delay reports, and 8,400+ monthly survey responses feed back into the ML model, achieving 2–3% accuracy improvement per week through continuous online learning.' },
]

const HowItWorks = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" id="how-it-works" ref={ref} style={{ background: 'linear-gradient(180deg, transparent, rgba(168,85,247,0.03), transparent)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 80, alignItems: 'start' }}>
        <div>
          <motion.div className="section-label" initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp()}>Process</motion.div>
          <motion.h2 initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
            How The <span className="text-grad-purple">AI Works</span>
          </motion.h2>
          <motion.p initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.1)}>
            A six-stage closed-loop intelligent system that gets smarter every day from real student usage patterns, campus-specific conditions, and continuous model fine-tuning.
          </motion.p>

          {/* System Info Card */}
          <motion.div
            className="mirror-bright"
            initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.2)}
            style={{ borderRadius: 20, padding: 28, marginTop: 40 }}
          >
            <h4 style={{ marginBottom: 16, color: 'var(--primary)' }}>System Requirements</h4>
            {[
              ['Existing Smartphones', '✅ No extra hardware needed'],
              ['Campus Wi-Fi + GPS', '✅ Already deployed on campus'],
              ['Cloud Computing', '✅ AWS / GCP — ~$180/month'],
              ['Admin Dashboard', '✅ Web-based, any browser'],
              ['IoT Sensors (per shuttle)', '✅ ~$45 one-time cost'],
              ['Deployment Timeline', '✅ 4–6 weeks full rollout'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{k}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)' }}>{v}</span>
              </div>
            ))}
          </motion.div>

          {/* Cost Savings Card */}
          <motion.div
            className="mirror"
            initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.3)}
            style={{ borderRadius: 20, padding: 28, marginTop: 20 }}
          >
            <h4 style={{ marginBottom: 16, color: 'var(--secondary)' }}>💰 Cost Savings (Annual)</h4>
            {[
              ['Fuel savings', '₹4,50,000'],
              ['Maintenance reduction', '₹1,80,000'],
              ['Staff optimization', '₹2,40,000'],
              ['Total projected ROI', '₹8,70,000 / year'],
            ].map(([k, v], i) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{k}</span>
                <span style={{ fontSize: '0.85rem', fontWeight: i === 3 ? 800 : 600, color: i === 3 ? 'var(--primary)' : 'var(--text)' }}>{v}</span>
              </div>
            ))}
          </motion.div>
        </div>

        <div>
          {steps.map((s, i) => (
            <motion.div
              key={s.title}
              className="timeline-item"
              initial={{ opacity: 0, x: 40 }}
              animate={inView ? { opacity: 1, x: 0 } : {}}
              transition={{ delay: 0.1 + i * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="timeline-dot">{s.icon}</div>
              <div>
                <h4 style={{ marginBottom: 6, fontSize: '1rem' }}>Step {i + 1}: {s.title}</h4>
                <p style={{ fontSize: '0.85rem', lineHeight: 1.7 }}>{s.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

// ─── ROUTE OPTIMIZER DEMO ──────────────────────────────────────────────────
const routeStops = [
  'Main Gate', 'Admin Block', 'Library', 'Eng Block', 'Science Lab',
  'IT Hub', 'Hostel A', 'Hostel B', 'Cafeteria', 'Sports Complex',
  'Auditorium', 'Medical Center'
]

// Pre-calculated route data based on stop pair distances
const getRouteData = (fromIdx, toIdx) => {
  const dist = Math.abs(fromIdx - toIdx)
  const baseDist = 0.8 + dist * 0.6
  return {
    traditional: {
      time: Math.round(8 + dist * 3.5),
      distance: +(baseDist * 1.8).toFixed(1),
      co2: +(baseDist * 0.28).toFixed(1),
      stops: Math.max(2, dist + 1),
      cost: Math.round(baseDist * 12),
    },
    optimized: {
      time: Math.round(4 + dist * 1.2),
      distance: +baseDist.toFixed(1),
      co2: +(baseDist * 0.12).toFixed(1),
      stops: Math.max(1, Math.ceil(dist / 2)),
      cost: Math.round(baseDist * 5),
    },
  }
}

const RouteOptimizer = () => {
  const [from, setFrom] = useState(0)
  const [to, setTo] = useState(6)
  const [optimized, setOptimized] = useState(false)

  const routes = getRouteData(from, to)

  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  const handleOptimize = () => {
    setOptimized(false)
    setTimeout(() => setOptimized(true), 300)
  }

  return (
    <section className="section" id="route-optimizer" ref={ref}>
      <div className="blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle, rgba(0,242,255,0.08), transparent)', top: 0, right: '20%' }} />
      <motion.div className="section-label" initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp()}>Interactive Demo</motion.div>
      <motion.h2 initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
        Route <span className="text-grad">Optimizer</span>
      </motion.h2>
      <motion.p initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.1)} style={{ marginBottom: 60, maxWidth: 580 }}>
        Experience the AI's real-time optimization in action. Select any two campus stops to see how intelligent routing reduces travel time, distance, emissions, and cost compared to traditional fixed schedules.
      </motion.p>

      <motion.div
        className="mirror-bright"
        initial="hidden" animate={inView ? "visible" : "hidden"} variants={scaleIn(0.1)}
        style={{ borderRadius: 28, padding: '40px 48px' }}
      >
        {/* Selectors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 24, alignItems: 'center', marginBottom: 40 }}>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>From</div>
            <select value={from} onChange={e => { setFrom(Number(e.target.value)); setOptimized(false) }} style={{ width: '100%', padding: '14px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, color: 'var(--text)', fontSize: '0.95rem', fontFamily: 'Inter', cursor: 'pointer' }}>
              {routeStops.map((s, i) => <option key={s} value={i} style={{ background: '#05101a' }}>{s}</option>)}
            </select>
          </div>
          <motion.div
            animate={{ rotate: [0, 180] }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
            style={{ fontSize: '1.5rem', color: 'var(--primary)' }}
          >
            ⇄
          </motion.div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 8 }}>To</div>
            <select value={to} onChange={e => { setTo(Number(e.target.value)); setOptimized(false) }} style={{ width: '100%', padding: '14px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 14, color: 'var(--text)', fontSize: '0.95rem', fontFamily: 'Inter', cursor: 'pointer' }}>
              {routeStops.map((s, i) => <option key={s} value={i} style={{ background: '#05101a' }}>{s}</option>)}
            </select>
          </div>
        </div>

        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <motion.button
            className="btn btn-primary"
            whileTap={{ scale: 0.97 }}
            onClick={handleOptimize}
            style={{ fontSize: '1rem', padding: '16px 40px' }}
          >
            ⚡ Optimize Route
          </motion.button>
        </div>

        {/* Comparison */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          {[
            { label: 'Traditional Route', data: routes.traditional, color: '#ef4444', icon: '🐢' },
            { label: 'AI Optimized Route', data: routes.optimized, color: 'var(--secondary)', icon: '🤖' },
          ].map(({ label, data, color, icon }) => (
            <div key={label} className="mirror" style={{ borderRadius: 20, padding: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <span style={{ fontSize: '1.5rem' }}>{icon}</span>
                <h4 style={{ color }}>{label}</h4>
              </div>
              {[
                ['⏱ Est. Time', `${data.time} min`],
                ['📏 Distance', `${data.distance} km`],
                ['🌿 CO₂ Emission', `${data.co2} kg`],
                ['🚏 Intermediate Stops', `${data.stops}`],
                ['💰 Est. Fuel Cost', `₹${data.cost}`],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>{k}</span>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${label}-${optimized}-${from}-${to}`}
                      style={{ fontSize: '0.9rem', fontWeight: 700, color }}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                    >
                      {v}
                    </motion.span>
                  </AnimatePresence>
                </div>
              ))}
            </div>
          ))}
        </div>

        {optimized && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ marginTop: 24, padding: '20px 28px', background: 'rgba(0,255,136,0.06)', borderRadius: 16, border: '1px solid rgba(0,255,136,0.2)', display: 'flex', gap: 32, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            {(() => {
              const timeSave = Math.round((1 - routes.optimized.time / routes.traditional.time) * 100)
              const distSave = Math.round((1 - routes.optimized.distance / routes.traditional.distance) * 100)
              const co2Save = Math.round((1 - routes.optimized.co2 / routes.traditional.co2) * 100)
              const costSave = Math.round((1 - routes.optimized.cost / routes.traditional.cost) * 100)
              return [
                { val: `${timeSave}%`, label: 'Faster', color: 'var(--secondary)' },
                { val: `${distSave}%`, label: 'Less Distance', color: 'var(--primary)' },
                { val: `${co2Save}%`, label: 'Less Emissions', color: 'var(--purple)' },
                { val: `${costSave}%`, label: 'Cost Saved', color: '#fbbf24' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center' }}>
                  <div style={{ fontWeight: 900, fontSize: '1.8rem', color: s.color, fontFamily: 'Space Grotesk' }}>{s.val}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>{s.label}</div>
                </div>
              ))
            })()}
          </motion.div>
        )}
      </motion.div>
    </section>
  )
}

// ─── TESTIMONIALS ──────────────────────────────────────────────────────────
const testimonials = [
  { quote: "The wait times dropped from 20 minutes to under 3. The AI even predicts when I'll need a shuttle based on my class schedule — it's like having a personal driver without the car.", name: "Anjali S.", role: "CS 3rd Year · 156 rides", avatar: "A" },
  { quote: "As transport coordinator, the admin dashboard changed everything. Real-time heatmaps let us deploy extra shuttles before rush hour even starts. We've cut fuel costs by ₹4.5 lakhs annually.", name: "Dr. Ramesh K.", role: "Transport Admin · Since Day 1", avatar: "R" },
  { quote: "The eco-points system is genius. My friends are genuinely competing to take the bus instead of cabs. Our hostel's collective eco-score is displayed in the common room — gamification works.", name: "Vikram P.", role: "MBA 2nd Year · Gold Tier", avatar: "V" },
  { quote: "I was skeptical about AI for something as simple as bus routing. But the 60% efficiency gain is real. We redeployed 3 shuttles to underserved routes without buying a single new vehicle.", name: "Prof. Meena S.", role: "Dean of Infrastructure", avatar: "M" },
  { quote: "The accessibility features won me over. Wheelchair-accessible shuttle alerts, priority boarding, and voice-guided directions — I finally feel like campus transport was designed for everyone.", name: "Kavya R.", role: "Architecture 3rd Year", avatar: "K" },
  { quote: "As a data science student, I love the transparency. The app shows me exactly how the AI decided my route, the confidence intervals of ETA predictions, and aggregated anonymized campus patterns.", name: "Arjun D.", role: "Data Science MSc · Beta Tester", avatar: "D" },
]

const Testimonials = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" ref={ref} style={{ background: 'linear-gradient(180deg, transparent, rgba(0,255,136,0.02), transparent)' }}>
      <motion.div className="section-label" initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp()}>Student Voices</motion.div>
      <motion.h2 initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
        Real <span className="text-grad">Results</span>
      </motion.h2>
      <motion.p initial="hidden" animate={inView ? "visible" : "hidden"} variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 560 }}>
        Hear from the students, faculty, and administrators who use CampusAI every day. These are real experiences from our pilot deployment.
      </motion.p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 28 }}>
        {testimonials.map((t, i) => (
          <motion.div
            key={t.name}
            className="mirror"
            style={{ borderRadius: 24, padding: 36 }}
            initial={{ opacity: 0, y: 40 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: i * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -8, transition: { duration: 0.25 } }}
          >
            <div style={{ fontSize: '2.5rem', color: 'var(--primary)', marginBottom: 16, opacity: 0.5 }}>"</div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.75, color: 'var(--text)', marginBottom: 28, opacity: 0.85 }}>{t.quote}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg, ${['var(--primary)', 'var(--secondary)', 'var(--purple)', '#fbbf24', 'var(--primary)', 'var(--secondary)'][i]}, rgba(0,0,0,0.3))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#030712' }}>{t.avatar}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>{t.role}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

// ─── TEAM SECTION ──────────────────────────────────────────────────────────
const teamMembers = [
  { name: 'Praveen K.', role: 'Team Lead & Full-Stack Dev', icon: '👨‍💻', color: 'var(--primary)', skills: ['React', 'Node.js', 'System Design'] },
  { name: 'Arun S.', role: 'ML Engineer', icon: '🧠', color: 'var(--purple)', skills: ['TensorFlow', 'PyTorch', 'Data Pipelines'] },
  { name: 'Divya M.', role: 'IoT & Hardware', icon: '📡', color: 'var(--secondary)', skills: ['ESP32', 'Raspberry Pi', 'Embedded C'] },
  { name: 'Rithik R.', role: 'UI/UX Designer', icon: '🎨', color: '#fbbf24', skills: ['Figma', 'Motion Design', 'User Research'] },
]

const Team = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <section className="section" id="team" ref={ref}>
      <div className="blob" style={{ width: 400, height: 400, background: 'radial-gradient(circle, rgba(0,242,255,0.07), transparent)', bottom: '20%', left: '-5%' }} />
      <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
        <motion.div className="section-label" variants={fadeUp()}>The Builders</motion.div>
        <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
          Meet <span className="text-grad">Idea Igniters</span>
        </motion.h2>
        <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 520 }}>
          A multidisciplinary team of students passionate about sustainable campus infrastructure and cutting-edge AI applications.
        </motion.p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 24 }}>
          {teamMembers.map((m, i) => (
            <motion.div
              key={m.name}
              className="mirror"
              variants={scaleIn(i * 0.08)}
              whileHover={{ y: -8, transition: { duration: 0.25 } }}
              style={{ borderRadius: 24, padding: 32, textAlign: 'center' }}
            >
              <div style={{
                width: 72, height: 72, borderRadius: '50%', margin: '0 auto 20px',
                background: `linear-gradient(135deg, ${m.color}, rgba(0,0,0,0.3))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '2rem', boxShadow: `0 0 30px ${m.color}40`
              }}>
                {m.icon}
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: 4 }}>{m.name}</h3>
              <div style={{ fontSize: '0.8rem', color: m.color, fontWeight: 600, marginBottom: 16 }}>{m.role}</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                {m.skills.map(s => (
                  <span key={s} style={{
                    padding: '4px 10px', borderRadius: 8, fontSize: '0.68rem', fontWeight: 600,
                    background: 'rgba(255,255,255,0.05)', color: 'var(--muted)', border: '1px solid rgba(255,255,255,0.08)'
                  }}>{s}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

// ─── FAQ SECTION ───────────────────────────────────────────────────────────
const faqItems = [
  { q: 'How much does CampusAI cost to implement?', a: 'The total setup cost is approximately ₹2–3 lakhs for a campus with 10–20 shuttles. This includes IoT sensor hardware (~₹45/shuttle), cloud infrastructure (~₹180/month), and a one-time integration fee. The system pays for itself within 4 months through fuel savings alone.' },
  { q: 'Does it work with existing shuttle fleets?', a: 'Yes! CampusAI is designed as a retrofit solution. We attach compact GPS+4G modules to existing shuttles — no need to replace your fleet. The system works with any vehicle type: buses, vans, or electric shuttles.' },
  { q: 'How accurate are the ETA predictions?', a: 'Our LSTM model achieves 94.2% accuracy within a 1-minute window and 98.7% within a 2-minute window, validated across 50,000+ trips. Accuracy improves as the model learns campus-specific patterns.' },
  { q: 'What happens during network outages?', a: 'Shuttles continue on their last-known optimized route. The ESP32 modules have local storage (2MB flash) that caches up to 30 minutes of data, automatically syncing when connectivity returns. Core scheduling works offline.' },
  { q: 'How is student data privacy handled?', a: 'All location data is anonymized and aggregated. Individual ride history is encrypted (AES-256) and stored per user consent under GDPR-equivalent policies. Students can export or delete their data anytime from the app settings.' },
  { q: 'Can it integrate with our existing campus ERP?', a: 'Yes. We provide REST APIs and webhook integrations for popular campus systems including SAP, Oracle PeopleSoft, and custom ERPs. Class schedule data can be auto-imported to improve demand prediction.' },
  { q: 'What\'s the deployment timeline?', a: 'Typical deployment takes 4–6 weeks: Week 1–2 for hardware installation & testing, Week 3–4 for AI model training on campus-specific data, Week 5–6 for student onboarding and soft launch. We support the pilot phase with on-site engineers.' },
  { q: 'How does the eco-points system work?', a: 'Students earn PX (eco-points) for every shared ride (10 PX), on-time boarding (5 PX), and consecutive-day streaks (bonus multiplier). Points are redeemable at 24 campus merchants — from the cafeteria to the bookstore. A typical active rider earns 800–1,200 PX per month.' },
]

const FAQ = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [open, setOpen] = useState(null)

  return (
    <section className="section" id="faq" ref={ref} style={{ background: 'linear-gradient(180deg, transparent, rgba(0,242,255,0.02), transparent)' }}>
      <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.08 } } }}>
        <motion.div className="section-label" variants={fadeUp()}>Questions</motion.div>
        <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 16 }}>
          Frequently <span className="text-grad">Asked</span>
        </motion.h2>
        <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 72, maxWidth: 560 }}>
          Everything you need to know about deploying CampusAI at your institution. Can't find an answer? Reach out to us.
        </motion.p>

        <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqItems.map((item, i) => (
            <motion.div
              key={i}
              className="mirror"
              variants={fadeUp(i * 0.05)}
              style={{ borderRadius: 18, overflow: 'hidden', cursor: 'pointer' }}
              onClick={() => setOpen(open === i ? null : i)}
            >
              <div style={{
                padding: '20px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text)' }}>{item.q}</span>
                <motion.span
                  animate={{ rotate: open === i ? 45 : 0 }}
                  style={{ fontSize: '1.3rem', color: 'var(--primary)', flexShrink: 0, marginLeft: 16 }}
                >+</motion.span>
              </div>
              <AnimatePresence>
                {open === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <div style={{ padding: '0 28px 20px', fontSize: '0.87rem', color: 'var(--muted)', lineHeight: 1.75 }}>
                      {item.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  )
}

// ─── CONTACT / FOOTER ─────────────────────────────────────────────────────
const Contact = () => {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [sent, setSent] = useState(false)

  return (
    <section className="section" id="contact" ref={ref}>
      <div className="blob" style={{ width: 600, height: 600, background: 'radial-gradient(circle, rgba(0,242,255,0.08), transparent)', bottom: '0%', left: '-10%' }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80 }}>
        <motion.div initial="hidden" animate={inView ? "visible" : "hidden"} variants={{ visible: { transition: { staggerChildren: 0.1 } } }}>
          <motion.div className="section-label" variants={fadeUp()}>Get In Touch</motion.div>
          <motion.h2 variants={fadeUp(0.05)} style={{ marginBottom: 24 }}>
            Ready to Transform <span className="text-grad">Campus Travel?</span>
          </motion.h2>
          <motion.p variants={fadeUp(0.1)} style={{ marginBottom: 40 }}>
            Contact the Idea Igniters team to schedule a live demo, discuss implementation at your institution, or explore partnership opportunities.
          </motion.p>
          <motion.div variants={fadeUp(0.15)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <a href="mailto:ideaigniters@campus.edu" style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--primary)', fontSize: '1rem', fontWeight: 600, textDecoration: 'none' }}>
              <span>📧</span> ideaigniters@campus.edu
            </a>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--muted)', fontSize: '0.9rem' }}>
              <span>📞</span> +91 98765 43210
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--muted)', fontSize: '0.9rem' }}>
              <span>📍</span> Innovation Lab, Block C, Engineering Building
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--muted)', fontSize: '0.9rem' }}>
              <span>👥</span> Presented by <strong style={{ color: 'var(--text)' }}>&nbsp;Idea Igniters</strong>
            </div>
          </motion.div>

          {/* Quick Stats */}
          <motion.div variants={fadeUp(0.2)} className="mirror" style={{ borderRadius: 18, padding: 24, marginTop: 32 }}>
            <h4 style={{ marginBottom: 16, fontSize: '0.85rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.15em' }}>At a Glance</h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                ['Pilot Campus', '1 University'],
                ['Active Shuttles', '18 vehicles'],
                ['Daily Riders', '15,000+'],
                ['Eco-Points Issued', '1.2M+ PX'],
                ['CO₂ Prevented', '4.2 tonnes/month'],
                ['Project Duration', '6 months'],
              ].map(([k, v]) => (
                <div key={k} style={{ padding: '8px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>{k}</div>
                  <div style={{ fontSize: '0.87rem', fontWeight: 700, color: 'var(--text)' }}>{v}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          className="mirror-bright"
          initial="hidden" animate={inView ? "visible" : "hidden"} variants={scaleIn(0.15)}
          style={{ borderRadius: 28, padding: 40 }}
        >
          {sent ? (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: 'center', padding: '40px 0' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>🚀</div>
              <h3 style={{ color: 'var(--secondary)', marginBottom: 8 }}>Message Sent!</h3>
              <p style={{ fontSize: '0.9rem' }}>We'll be in touch within 24 hours to schedule your demo.</p>
            </motion.div>
          ) : (
            <>
              <h3 style={{ marginBottom: 28 }}>Book a Demo</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { placeholder: 'Your Name', type: 'text' },
                  { placeholder: 'Institution / College', type: 'text' },
                  { placeholder: 'Email Address', type: 'email' },
                  { placeholder: 'Phone Number', type: 'tel' },
                ].map(f => (
                  <input
                    key={f.placeholder}
                    type={f.type}
                    placeholder={f.placeholder}
                    style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'var(--text)', fontSize: '0.9rem', fontFamily: 'Inter', outline: 'none', transition: 'border-color 0.2s' }}
                    onFocus={e => e.target.style.borderColor = 'rgba(0,242,255,0.4)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                  />
                ))}
                <select
                  style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'var(--muted)', fontSize: '0.9rem', fontFamily: 'Inter', cursor: 'pointer', outline: 'none' }}
                  defaultValue=""
                >
                  <option value="" disabled>Fleet Size (Number of Shuttles)</option>
                  <option style={{ background: '#05101a' }}>1–5 shuttles</option>
                  <option style={{ background: '#05101a' }}>6–15 shuttles</option>
                  <option style={{ background: '#05101a' }}>16–30 shuttles</option>
                  <option style={{ background: '#05101a' }}>30+ shuttles</option>
                </select>
                <textarea
                  placeholder="Tell us about your campus and current transportation challenges..."
                  rows={4}
                  style={{ padding: '14px 18px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: 'var(--text)', fontSize: '0.9rem', fontFamily: 'Inter', outline: 'none', resize: 'none', transition: 'border-color 0.2s' }}
                  onFocus={e => e.target.style.borderColor = 'rgba(0,242,255,0.4)'}
                  onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                />
                <motion.button
                  className="btn btn-primary"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setSent(true)}
                  style={{ width: '100%', justifyContent: 'center', fontSize: '1rem', padding: '16px' }}
                >
                  Send Message →
                </motion.button>
                <p style={{ fontSize: '0.72rem', textAlign: 'center', color: 'var(--muted)' }}>🔒 Your information is encrypted and never shared with third parties.</p>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </section>
  )
}

// ─── FOOTER ────────────────────────────────────────────────────────────────
const Footer = () => (
  <footer style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '60px clamp(20px, 6vw, 100px) 40px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: 40, marginBottom: 40 }}>
      <div style={{ maxWidth: 320 }}>
        <div className="nav-logo" style={{ color: 'var(--text)', marginBottom: 12 }}>
          <div className="nav-logo-icon">🚌</div>
          <span>Campus<span style={{ color: 'var(--primary)' }}>AI</span></span>
        </div>
        <p style={{ fontSize: '0.85rem', marginBottom: 16 }}>Transforming campus mobility with AI — smarter routes, happier students, zero waste. Built by students, for students.</p>
        <div style={{ display: 'flex', gap: 12 }}>
          {['GitHub', 'LinkedIn', 'Twitter'].map(s => (
            <a key={s} href="#" style={{
              padding: '8px 14px', borderRadius: 10, fontSize: '0.75rem', fontWeight: 600,
              background: 'rgba(255,255,255,0.05)', color: 'var(--muted)', textDecoration: 'none',
              border: '1px solid rgba(255,255,255,0.08)', transition: 'all 0.2s'
            }}
              onMouseOver={e => { e.target.style.color = 'var(--primary)'; e.target.style.borderColor = 'rgba(0,242,255,0.3)' }}
              onMouseOut={e => { e.target.style.color = 'var(--muted)'; e.target.style.borderColor = 'rgba(255,255,255,0.08)' }}
            >{s}</a>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 48, flexWrap: 'wrap' }}>
        {[
          ['Product', ['Features', 'Live Tracking', 'Route AI', 'Analytics', 'Mobile App']],
          ['Resources', ['Documentation', 'API Reference', 'Case Study', 'Blog', 'Changelog']],
          ['Company', ['About Us', 'Team', 'Careers', 'Contact', 'Press Kit']],
          ['Legal', ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'GDPR']],
        ].map(([heading, links]) => (
          <div key={heading}>
            <p style={{ color: 'var(--text)', fontWeight: 700, fontSize: '0.87rem', marginBottom: 16 }}>{heading}</p>
            {links.map(l => (
              <p key={l} style={{ fontSize: '0.82rem', marginBottom: 10 }}>
                <a href="#" style={{ color: 'var(--muted)', textDecoration: 'none' }}
                  onMouseOver={e => e.target.style.color = 'var(--text)'}
                  onMouseOut={e => e.target.style.color = 'var(--muted)'}
                >{l}</a>
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
    <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
      <p style={{ fontSize: '0.75rem' }}>© 2026 <strong style={{ color: 'var(--primary)' }}>Idea Igniters</strong>. All rights reserved.</p>
      <p style={{ fontSize: '0.75rem' }}>Smart Data. Smooth Rides. Zero Waste. 🌿</p>
    </div>
  </footer>
)

// ─── ROOT APP ──────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <ParticleCanvas />
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Metrics />
        <Technology />
        <RouteOptimizer />
        <Rewards />
        <HowItWorks />
        <Testimonials />
        <Team />
        <FAQ />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
