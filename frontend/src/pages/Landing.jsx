import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

/* Inline SVG car silhouette for the zoom animation */
function CarSVG({ className }) {
  return (
    <svg className={className} viewBox="0 0 240 80" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <path d="M20 50 Q24 30 60 26 L100 20 Q130 16 155 22 L200 30 Q218 34 222 44 L224 52 Q224 58 216 58 L24 58 Q16 58 16 52 Z"
            fill="#7c3aed" opacity="0.9"/>
      {/* Roof */}
      <path d="M65 26 Q80 10 105 8 L145 8 Q168 8 180 22"
            fill="#9d5ffc" opacity="0.85"/>
      {/* Windows */}
      <path d="M72 25 Q80 13 100 11 L135 11 Q150 11 158 21 L130 24 Z"
            fill="#1a1a2e" opacity="0.8"/>
      <path d="M162 21 Q170 14 175 21 Z" fill="#1a1a2e" opacity="0.7"/>
      {/* Front wheel */}
      <circle cx="180" cy="58" r="13" fill="#1a1a2e"/>
      <circle cx="180" cy="58" r="8" fill="#2a2a40"/>
      <circle cx="180" cy="58" r="3" fill="#7c3aed"/>
      {/* Rear wheel */}
      <circle cx="65" cy="58" r="13" fill="#1a1a2e"/>
      <circle cx="65" cy="58" r="8" fill="#2a2a40"/>
      <circle cx="65" cy="58" r="3" fill="#7c3aed"/>
      {/* Headlight */}
      <ellipse cx="220" cy="46" rx="4" ry="3" fill="#fbbf24" opacity="0.9"/>
      <path d="M224 43 L238 38 L238 50 L224 48 Z" fill="#fbbf2440"/>
    </svg>
  )
}

/* Animated road / ground strip */
function Road() {
  return (
    <div className="absolute bottom-[120px] left-0 right-0 h-[3px] overflow-hidden">
      <div
        className="h-full w-[400%] animate-road-move"
        style={{
          background: 'repeating-linear-gradient(90deg, #7c3aed44 0px, #7c3aed44 40px, transparent 40px, transparent 80px)',
        }}
      />
    </div>
  )
}

/* Wave SVG background */
function Waves() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Wave 1 — slow, large, dim */}
      <svg
        className="absolute -bottom-10 left-0 w-[200%] animate-wave-shift"
        style={{ animationDuration: '10s' }}
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#7c3aed"
          fillOpacity="0.07"
          d="M0,192L48,176C96,160,192,128,288,138.7C384,149,480,203,576,197.3C672,192,768,128,864,128C960,128,1056,192,1152,213.3C1248,235,1344,213,1392,202.7L1440,192L1440,320L0,320Z"
        />
      </svg>
      {/* Wave 2 — medium speed */}
      <svg
        className="absolute -bottom-4 left-0 w-[200%] animate-wave-shift"
        style={{ animationDuration: '7s', animationDelay: '-3s' }}
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#9d5ffc"
          fillOpacity="0.06"
          d="M0,256L60,240C120,224,240,192,360,181.3C480,171,600,181,720,197.3C840,213,960,235,1080,234.7C1200,235,1320,213,1380,202.7L1440,192L1440,320L0,320Z"
        />
      </svg>
      {/* Wave 3 — fast, bright accent */}
      <svg
        className="absolute bottom-0 left-0 w-[200%] animate-wave-shift"
        style={{ animationDuration: '5s', animationDelay: '-1.5s' }}
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#7c3aed"
          fillOpacity="0.04"
          d="M0,288L80,277.3C160,267,320,245,480,240C640,235,800,245,960,261.3C1120,277,1280,299,1360,309.3L1440,320L1440,320L0,320Z"
        />
      </svg>
      {/* Radial glow top-left */}
      <div
        className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, #7c3aed18 0%, transparent 70%)' }}
      />
      {/* Radial glow bottom-right */}
      <div
        className="absolute bottom-[-100px] right-[-100px] w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, #9d5ffc14 0%, transparent 70%)' }}
      />
    </div>
  )
}

/* Loading bar phases */
const PHASES = [
  { label: 'Initializing engine...', pct: 18 },
  { label: 'Loading vehicle inventory...', pct: 42 },
  { label: 'Syncing rental records...', pct: 67 },
  { label: 'Starting dashboard...', pct: 88 },
  { label: 'Ready.', pct: 100 },
]

export default function Landing() {
  const navigate = useNavigate()
  const [phase, setPhase] = useState(0)
  const [progress, setProgress] = useState(0)
  const [carVisible, setCarVisible] = useState(false)
  const [done, setDone] = useState(false)

  useEffect(() => {
    // Show car after 400ms
    const t1 = setTimeout(() => setCarVisible(true), 400)

    // Advance phases
    let idx = 0
    const interval = setInterval(() => {
      if (idx < PHASES.length) {
        setPhase(idx)
        setProgress(PHASES[idx].pct)
        idx++
      } else {
        clearInterval(interval)
        setTimeout(() => setDone(true), 400)
      }
    }, 520)

    return () => {
      clearTimeout(t1)
      clearInterval(interval)
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-bg-primary flex flex-col items-center justify-center overflow-hidden select-none">
      <Waves />

      {/* Brand */}
      <div className="relative z-10 flex flex-col items-center gap-2 mb-16 animate-fade-up" style={{ animationDelay: '0.1s', opacity: 0 }}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-accent-purple flex items-center justify-center shadow-lg shadow-accent-purple/30">
            <svg viewBox="0 0 24 24" fill="white" className="w-6 h-6">
              <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
            </svg>
          </div>
          <span className="text-3xl font-bold tracking-tight text-text-primary">VRM</span>
        </div>
        <p className="text-text-secondary text-sm font-medium tracking-widest uppercase">Vehicle Rental Management</p>
      </div>

      {/* Car animation stage */}
      <div className="relative z-10 w-full max-w-2xl h-32 mb-10">
        <Road />
        {carVisible && (
          <div className="absolute inset-0 flex items-center justify-center">
            <CarSVG className="w-72 animate-car-zoom drop-shadow-[0_0_24px_#7c3aed88]" />
          </div>
        )}
        {/* Speed lines */}
        {carVisible && (
          <div className="absolute inset-0 flex items-center justify-start pointer-events-none overflow-hidden">
            {[20, 35, 48, 62, 75].map((top, i) => (
              <div
                key={i}
                className="absolute h-px bg-gradient-to-r from-transparent via-accent-purple to-transparent opacity-30"
                style={{ top: `${top}%`, left: 0, right: 0, animationDelay: `${i * 0.1}s` }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Phase label */}
      <div className="relative z-10 w-full max-w-sm px-4 mb-3">
        <p
          className="text-center text-text-secondary text-sm font-medium transition-all duration-300"
          style={{ minHeight: '20px' }}
        >
          {PHASES[phase]?.label}
        </p>
      </div>

      {/* Progress bar */}
      <div className="relative z-10 w-full max-w-sm px-4 mb-10">
        <div className="h-1.5 bg-bg-card rounded-full overflow-hidden border border-border">
          <div
            className="h-full rounded-full bg-gradient-to-r from-accent-purple to-accent-purpleLight transition-all duration-500 ease-out shadow-[0_0_8px_#7c3aed88]"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span className="text-text-muted text-xs">Loading system</span>
          <span className="text-accent-purple text-xs font-semibold">{progress}%</span>
        </div>
      </div>

      {/* CTA — appears when done */}
      {done && (
        <div className="relative z-10 flex flex-col items-center gap-3 animate-fade-up">
          <button
            onClick={() => navigate('/signin')}
            className="btn-primary px-10 py-3 text-base animate-pulse-glow"
          >
            Get Started
          </button>
          <button
            onClick={() => navigate('/signup')}
            className="text-text-secondary hover:text-accent-purple text-sm transition-colors"
          >
            New user? Create account
          </button>
        </div>
      )}

      {/* Bottom tagline */}
      <p className="absolute bottom-6 text-text-muted text-xs tracking-wide z-10">
        Built with Python + React — Vehicle Rental Management System
      </p>
    </div>
  )
}
