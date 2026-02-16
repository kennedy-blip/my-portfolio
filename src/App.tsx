import { useState, useEffect, useRef, useCallback } from 'react'

// Scene configuration
const SCENES = [
  { id: 'intro', title: 'INTRO', subtitle: 'The Beginning' },
  { id: 'origin', title: 'ACT I', subtitle: 'The Origin' },
  { id: 'education', title: 'ACT II', subtitle: 'The Training' },
  { id: 'skills', title: 'ACT III', subtitle: 'The Arsenal' },
  { id: 'hobbies', title: 'ACT IV', subtitle: 'The Human' },
  { id: 'character', title: 'ACT V', subtitle: 'The Soul' },
  { id: 'finale', title: 'FINALE', subtitle: 'Coming Soon' },
]

// Sound effects using Web Audio API
const useSoundEffects = () => {
  const audioContextRef = useRef<AudioContext | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)

  const initAudio = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    }
    return audioContextRef.current
  }, [])

  const playWhoosh = useCallback(() => {
    if (!soundEnabled) return
    const ctx = initAudio()
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(400, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.3)
    
    gainNode.gain.setValueAtTime(0.3, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.3)
  }, [soundEnabled, initAudio])

  const playDramatic = useCallback(() => {
    if (!soundEnabled) return
    const ctx = initAudio()
    
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(80, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.5)
    
    gainNode.gain.setValueAtTime(0.5, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.5)
  }, [soundEnabled, initAudio])

  const playClick = useCallback(() => {
    if (!soundEnabled) return
    const ctx = initAudio()
    
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    oscillator.type = 'square'
    oscillator.frequency.setValueAtTime(800, ctx.currentTime)
    
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.05)
  }, [soundEnabled, initAudio])

  const playReveal = useCallback(() => {
    if (!soundEnabled) return
    const ctx = initAudio()
    
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)
    
    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(200, ctx.currentTime)
    oscillator.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.2)
    
    gainNode.gain.setValueAtTime(0.2, ctx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2)
    
    oscillator.start(ctx.currentTime)
    oscillator.stop(ctx.currentTime + 0.2)
  }, [soundEnabled, initAudio])

  return { soundEnabled, setSoundEnabled, playWhoosh, playDramatic, playClick, playReveal }
}

function App() {
  const [currentScene, setCurrentScene] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [showIntro, setShowIntro] = useState(true)
  const [introStage, setIntroStage] = useState(0)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [parallaxOffset, setParallaxOffset] = useState({ x: 0, y: 0 })
  const [isMobile, setIsMobile] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  
  const { soundEnabled, setSoundEnabled, playWhoosh, playDramatic, playClick, playReveal } = useSoundEffects()

  // Check for mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Intro sequence
  useEffect(() => {
    if (!showIntro) return
    
    const timings = [1000, 2500, 4000, 5500, 7000]
    timings.forEach((time, index) => {
      setTimeout(() => setIntroStage(index + 1), time)
    })
    
    setTimeout(() => {
      setShowIntro(false)
      playDramatic()
    }, 8000)
  }, [showIntro, playDramatic])

  // Mouse tracking for spotlight and parallax (desktop only)
  useEffect(() => {
    if (isMobile) return
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY })
      setParallaxOffset({
        x: (e.clientX - window.innerWidth / 2) / 50,
        y: (e.clientY - window.innerHeight / 2) / 50
      })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [isMobile])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (showIntro || isTransitioning) return
      
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        navigateScene(1)
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        navigateScene(-1)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [showIntro, isTransitioning, currentScene])

  // Touch swipe navigation for mobile
  useEffect(() => {
    let touchStartX = 0
    let touchStartY = 0
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX
      touchStartY = e.touches[0].clientY
    }
    
    const handleTouchEnd = (e: TouchEvent) => {
      if (showIntro || isTransitioning) return
      
      const touchEndX = e.changedTouches[0].clientX
      const touchEndY = e.changedTouches[0].clientY
      const deltaX = touchEndX - touchStartX
      const deltaY = touchEndY - touchStartY
      
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 50) {
        if (deltaX < 0) {
          navigateScene(1)
        } else {
          navigateScene(-1)
        }
      }
    }
    
    window.addEventListener('touchstart', handleTouchStart)
    window.addEventListener('touchend', handleTouchEnd)
    return () => {
      window.removeEventListener('touchstart', handleTouchStart)
      window.removeEventListener('touchend', handleTouchEnd)
    }
  }, [showIntro, isTransitioning, currentScene])

  // Wheel navigation (desktop)
  useEffect(() => {
    if (isMobile) return
    let wheelTimeout: ReturnType<typeof setTimeout>
    
    const handleWheel = (e: WheelEvent) => {
      if (showIntro || isTransitioning) return
      e.preventDefault()
      
      clearTimeout(wheelTimeout)
      wheelTimeout = setTimeout(() => {
        if (e.deltaY > 0) {
          navigateScene(1)
        } else if (e.deltaY < 0) {
          navigateScene(-1)
        }
      }, 50)
    }
    
    window.addEventListener('wheel', handleWheel, { passive: false })
    return () => window.removeEventListener('wheel', handleWheel)
  }, [showIntro, isTransitioning, currentScene, isMobile])

  const navigateScene = (direction: number) => {
    const newScene = currentScene + direction
    if (newScene < 0 || newScene >= SCENES.length || isTransitioning) return
    
    setIsTransitioning(true)
    playWhoosh()
    
    setTimeout(() => {
      setCurrentScene(newScene)
      setTimeout(() => {
        setIsTransitioning(false)
        if (direction > 0) playReveal()
      }, 600)
    }, 400)
  }

  const goToScene = (index: number) => {
    if (index === currentScene || isTransitioning) return
    
    setIsTransitioning(true)
    setMenuOpen(false)
    playClick()
    playWhoosh()
    
    setTimeout(() => {
      setCurrentScene(index)
      setTimeout(() => {
        setIsTransitioning(false)
        playReveal()
      }, 600)
    }, 400)
  }

  const skipIntro = () => {
    setShowIntro(false)
    playDramatic()
  }

  // Intro Sequence
  if (showIntro) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 bg-cyan-500/30 rounded-full animate-pulse"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 3}s`
              }}
            />
          ))}
        </div>
        
        {/* Film projector light */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[800px] opacity-20"
          style={{
            background: 'conic-gradient(from 180deg, transparent 45%, rgba(34, 211, 238, 0.3) 50%, transparent 55%)',
          }}
        />
        
        {/* Stage 1: Studio rings with 3D effect */}
        <div className={`absolute transition-all duration-1000 ${introStage >= 1 ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}
          style={{ perspective: '1000px' }}>
          <div className="relative w-48 h-48" style={{ transformStyle: 'preserve-3d' }}>
            <div className="absolute inset-0 border-4 border-cyan-500/50 rounded-full animate-spin" style={{ animationDuration: '8s', transform: 'rotateX(60deg)' }} />
            <div className="absolute inset-4 border-2 border-blue-400/40 rounded-full animate-spin" style={{ animationDuration: '6s', animationDirection: 'reverse', transform: 'rotateX(60deg) rotateZ(30deg)' }} />
            <div className="absolute inset-8 border border-cyan-300/30 rounded-full animate-spin" style={{ animationDuration: '4s', transform: 'rotateX(60deg) rotateZ(60deg)' }} />
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-6xl">🎬</span>
            </div>
          </div>
        </div>
        
        {/* Stage 2: Studio name */}
        <div className={`absolute transition-all duration-1000 delay-300 ${introStage >= 2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}
          style={{ top: '60%' }}>
          <h1 className="font-bebas text-3xl sm:text-4xl md:text-6xl text-cyan-400 tracking-[0.3em] text-center px-4">
            MOKAYA PRODUCTIONS
          </h1>
          <p className="text-center text-cyan-400/60 tracking-[0.5em] mt-2 text-sm">PRESENTS</p>
        </div>
        
        {/* Stage 3: Fade to black then title */}
        <div className={`absolute inset-0 bg-black transition-opacity duration-500 ${introStage >= 3 && introStage < 4 ? 'opacity-100' : 'opacity-0'} pointer-events-none`} />
        
        {/* Stage 4: Main title with 3D text effect */}
        <div className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-1000 ${introStage >= 4 ? 'opacity-100' : 'opacity-0'}`}>
          <h1 className="font-bebas text-5xl sm:text-7xl md:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-cyan-300 via-blue-500 to-blue-700 tracking-wider mb-4 relative"
            style={{ 
              textShadow: '0 0 100px rgba(34, 211, 238, 0.5), 0 4px 0 rgba(30, 58, 138, 0.5)',
            }}>
            KENNEDY
          </h1>
          <h2 className="font-bebas text-3xl sm:text-5xl md:text-7xl text-white/90 tracking-[0.2em] px-4 text-center">
            MOKAYA OGAO
          </h2>
          <div className={`mt-8 transition-all duration-1000 delay-500 ${introStage >= 5 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'}`}>
            <p className="text-cyan-400/80 text-lg sm:text-xl tracking-[0.3em] font-light">A LIFE IN CODE</p>
          </div>
        </div>
        
        {/* Skip intro button */}
        <button 
          onClick={skipIntro}
          className="absolute bottom-20 left-1/2 -translate-x-1/2 px-6 py-2 text-cyan-400/60 text-sm tracking-wider border border-cyan-500/20 rounded-full hover:bg-cyan-500/10 hover:text-cyan-400 transition-all duration-300"
        >
          SKIP INTRO →
        </button>
        
        {/* Letterbox bars */}
        <div className="absolute top-0 left-0 right-0 h-8 md:h-12 bg-black" />
        <div className="absolute bottom-0 left-0 right-0 h-8 md:h-12 bg-black" />
      </div>
    )
  }

  return (
    <div ref={containerRef} className="fixed inset-0 bg-black overflow-hidden">
      {/* Dynamic spotlight following mouse (desktop only) */}
      {!isMobile && (
        <div 
          className="fixed pointer-events-none z-50 transition-opacity duration-300"
          style={{
            left: mousePos.x - 200,
            top: mousePos.y - 200,
            width: 400,
            height: 400,
            background: 'radial-gradient(circle, rgba(34, 211, 238, 0.08) 0%, transparent 70%)',
          }}
        />
      )}
      
      {/* Parallax background layers */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Deep layer - stars */}
        <div 
          className="absolute inset-[-50px] transition-transform duration-300 ease-out"
          style={{ transform: isMobile ? 'none' : `translate(${parallaxOffset.x * 0.5}px, ${parallaxOffset.y * 0.5}px)` }}
        >
          {[...Array(100)].map((_, i) => (
            <div
              key={i}
              className="absolute w-0.5 h-0.5 bg-white rounded-full"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: 0.1 + Math.random() * 0.4,
              }}
            />
          ))}
        </div>
        
        {/* Mid layer - gradient orbs with 3D feel */}
        <div 
          className="absolute inset-[-100px] transition-transform duration-500 ease-out"
          style={{ transform: isMobile ? 'none' : `translate(${parallaxOffset.x}px, ${parallaxOffset.y}px)` }}
        >
          <div className="absolute top-1/4 left-1/4 w-64 md:w-96 h-64 md:h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-56 md:w-80 h-56 md:h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 right-1/3 w-48 md:w-64 h-48 md:h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
        </div>
        
        {/* Front layer - grid with 3D perspective */}
        <div 
          className="absolute inset-[-50px] transition-transform duration-200 ease-out opacity-10"
          style={{ 
            transform: isMobile ? 'perspective(500px) rotateX(60deg)' : `perspective(500px) rotateX(60deg) translate(${parallaxOffset.x * 2}px, ${parallaxOffset.y * 2}px)`,
            backgroundImage: 'linear-gradient(rgba(34, 211, 238, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.2) 1px, transparent 1px)',
            backgroundSize: '80px 80px'
          }}
        />
      </div>
      
      {/* Mobile Navigation Hamburger */}
      {isMobile && (
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="fixed top-4 left-4 z-50 w-10 h-10 rounded-full bg-black/70 backdrop-blur-md border border-cyan-500/30 flex flex-col items-center justify-center gap-1"
        >
          <span className={`w-5 h-0.5 bg-cyan-400 transition-all duration-300 ${menuOpen ? 'rotate-45 translate-y-1.5' : ''}`} />
          <span className={`w-5 h-0.5 bg-cyan-400 transition-all duration-300 ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`w-5 h-0.5 bg-cyan-400 transition-all duration-300 ${menuOpen ? '-rotate-45 -translate-y-1.5' : ''}`} />
        </button>
      )}
      
      {/* Mobile Menu Overlay */}
      {isMobile && menuOpen && (
        <div className="fixed inset-0 z-40 bg-black/95 backdrop-blur-lg flex flex-col items-center justify-center">
          <nav className="flex flex-col items-center gap-4">
            {SCENES.map((scene, index) => (
              <button
                key={scene.id}
                onClick={() => goToScene(index)}
                className={`font-bebas text-2xl tracking-wider transition-all duration-300 ${
                  currentScene === index ? 'text-cyan-400 scale-110' : 'text-white/50'
                }`}
              >
                {scene.title} - {scene.subtitle}
              </button>
            ))}
          </nav>
          <p className="absolute bottom-20 text-cyan-400/40 text-sm">Swipe left/right to navigate</p>
        </div>
      )}
      
      {/* Desktop Scene Navigation */}
      {!isMobile && (
        <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-cyan-500/20">
          {SCENES.map((scene, index) => (
            <button
              key={scene.id}
              onClick={() => goToScene(index)}
              className={`group relative px-3 py-1 transition-all duration-300 ${
                currentScene === index ? 'text-cyan-400' : 'text-white/40 hover:text-white/80'
              }`}
            >
              <span className="font-bebas text-sm tracking-wider">{scene.title}</span>
              {currentScene === index && (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 bg-cyan-500 rounded-full shadow-lg shadow-cyan-500/50" />
              )}
              {/* Tooltip */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-2 py-1 bg-black/80 rounded text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                {scene.subtitle}
              </div>
            </button>
          ))}
        </nav>
      )}
      
      {/* Sound toggle */}
      <button
        onClick={() => {
          setSoundEnabled(!soundEnabled)
          playClick()
        }}
        className="fixed top-4 right-4 md:top-6 md:right-6 z-40 w-10 h-10 rounded-full bg-black/50 backdrop-blur-md border border-cyan-500/20 flex items-center justify-center text-cyan-400 hover:bg-cyan-500/20 transition-all duration-300 group"
      >
        {soundEnabled ? '🔊' : '🔇'}
        {!isMobile && (
          <span className="absolute right-full mr-2 px-2 py-1 bg-black/80 rounded text-xs text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
            {soundEnabled ? 'Sound On' : 'Sound Off'}
          </span>
        )}
      </button>
      
      {/* Navigation arrows (Desktop) */}
      {!isMobile && (
        <>
          <button
            onClick={() => navigateScene(-1)}
            disabled={currentScene === 0 || isTransitioning}
            className={`fixed left-6 top-1/2 -translate-y-1/2 z-40 w-14 h-14 rounded-full bg-black/30 backdrop-blur-md border border-cyan-500/20 flex items-center justify-center transition-all duration-300 group
              ${currentScene === 0 ? 'opacity-20 cursor-not-allowed' : 'hover:bg-cyan-500/20 hover:scale-110 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20'}`}
          >
            <svg className="w-6 h-6 text-cyan-400 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          <button
            onClick={() => navigateScene(1)}
            disabled={currentScene === SCENES.length - 1 || isTransitioning}
            className={`fixed right-6 top-1/2 -translate-y-1/2 z-40 w-14 h-14 rounded-full bg-black/30 backdrop-blur-md border border-cyan-500/20 flex items-center justify-center transition-all duration-300 group
              ${currentScene === SCENES.length - 1 ? 'opacity-20 cursor-not-allowed' : 'hover:bg-cyan-500/20 hover:scale-110 hover:border-cyan-500/50 hover:shadow-lg hover:shadow-cyan-500/20'}`}
          >
            <svg className="w-6 h-6 text-cyan-400 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
      
      {/* Scene indicator dots */}
      <div className="fixed bottom-4 md:bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2">
        {SCENES.map((_, index) => (
          <button
            key={index}
            onClick={() => goToScene(index)}
            className={`transition-all duration-300 rounded-full ${
              currentScene === index 
                ? 'w-8 h-2 bg-cyan-500 shadow-lg shadow-cyan-500/50' 
                : 'w-2 h-2 bg-white/20 hover:bg-white/40'
            }`}
          />
        ))}
      </div>
      
      {/* Keyboard hint (desktop only) */}
      {!isMobile && (
        <div className="fixed bottom-6 right-6 z-40 text-white/30 text-xs flex items-center gap-2">
          <span className="px-2 py-1 bg-white/10 rounded text-[10px]">←</span>
          <span className="px-2 py-1 bg-white/10 rounded text-[10px]">→</span>
          <span>or scroll</span>
        </div>
      )}
      
      {/* Transition overlay with 3D effect */}
      <div className={`fixed inset-0 z-30 bg-black pointer-events-none transition-opacity duration-500 ${isTransitioning ? 'opacity-100' : 'opacity-0'}`}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-cyan-500/30 rounded-full animate-ping" />
            <div className="absolute inset-0 w-20 h-20 border-4 border-t-cyan-500 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
          </div>
        </div>
      </div>
      
      {/* Scene Content */}
      <div className={`absolute inset-0 flex items-center justify-center transition-all duration-700 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
        
        {/* Scene 0: Poster-Style Hero */}
        {currentScene === 0 && (
          <div className="relative w-full h-full flex flex-col items-center justify-center px-4 md:px-8">
            {/* Poster background effects with 3D */}
            <div className="absolute inset-0" style={{ perspective: '1000px' }}>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] md:w-[800px] h-[400px] md:h-[800px] opacity-30"
                style={{
                  background: 'radial-gradient(circle, rgba(34, 211, 238, 0.4) 0%, transparent 60%)',
                }}
              />
              {/* Dramatic light rays with 3D rotation */}
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 h-[150%] w-0.5 md:w-1 bg-gradient-to-b from-cyan-500/20 to-transparent origin-top"
                  style={{
                    transform: `rotate(${i * 30}deg)`,
                  }}
                />
              ))}
              
              {/* 3D floating particles */}
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-cyan-500/30 rounded-full animate-float-3d"
                  style={{
                    left: `${20 + Math.random() * 60}%`,
                    top: `${20 + Math.random() * 60}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${3 + Math.random() * 4}s`
                  }}
                />
              ))}
            </div>
            
            {/* Main poster content */}
            <div className="relative z-10 text-center space-y-4 md:space-y-6">
              <div className="animate-float">
                <span className="text-6xl md:text-8xl lg:text-9xl drop-shadow-2xl">👨‍💻</span>
              </div>
              
              <h1 className="font-bebas text-5xl sm:text-6xl md:text-8xl lg:text-9xl text-transparent bg-clip-text bg-gradient-to-b from-cyan-200 via-cyan-400 to-blue-600 tracking-wider"
                style={{ 
                  textShadow: '0 0 80px rgba(34, 211, 238, 0.5)',
                  filter: 'drop-shadow(0 4px 20px rgba(34, 211, 238, 0.3))'
                }}>
                KENNEDY
              </h1>
              
              <h2 className="font-bebas text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white tracking-[0.2em] md:tracking-[0.3em]">
                MOKAYA OGAO
              </h2>
              
              <div className="h-px w-48 md:w-64 mx-auto bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />
              
              <p className="text-cyan-400/80 text-sm sm:text-lg md:text-xl tracking-[0.2em] md:tracking-[0.4em] font-light animate-pulse">
                COMING SOON: THE DATA SCIENTIST
              </p>
              <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.2em] md:tracking-[0.3em]">
                WITH AI SUPERPOWERS
              </p>
              
              <div className="mt-8 md:mt-12 flex flex-col items-center gap-2 animate-bounce">
                <span className="text-white/40 text-xs sm:text-sm">{isMobile ? 'Swipe to begin' : 'Scroll or press → to begin'}</span>
                <svg className="w-5 h-5 md:w-6 md:h-6 text-cyan-500/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
              </div>
            </div>
            
            {/* Release date badge */}
            <div className="absolute bottom-20 md:bottom-24 left-1/2 -translate-x-1/2">
              <div className="px-4 md:px-6 py-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full backdrop-blur-sm shadow-lg shadow-cyan-500/10">
                <span className="text-cyan-400 text-xs sm:text-sm tracking-wider">BORN NOVEMBER 2, 2005</span>
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 1: The Origin */}
        {currentScene === 1 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            <div className="max-w-4xl mx-auto text-center space-y-6 md:space-y-8">
              {/* Scene title */}
              <div className="space-y-2 mb-8 md:mb-12">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light">ACT I</p>
                <h2 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-white tracking-wider">THE ORIGIN STORY</h2>
                <div className="h-px w-24 md:w-32 mx-auto bg-cyan-500/50" />
              </div>
              
              {/* Cinematic quote with 3D effect */}
              <div className="relative py-6 md:py-8" style={{ perspective: '500px' }}>
                <span className="absolute top-0 left-4 md:left-1/4 text-4xl md:text-6xl text-cyan-500/20">"</span>
                <p className="text-xl sm:text-2xl md:text-3xl text-cyan-100/90 font-light italic leading-relaxed px-4"
                  style={{ transform: 'rotateX(5deg)' }}>
                  In a world of six... one boy stood among three sisters.
                </p>
                <span className="absolute bottom-0 right-4 md:right-1/4 text-4xl md:text-6xl text-cyan-500/20">"</span>
              </div>
              
              {/* Family visualization with 3D cards */}
              <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-8 py-6 md:py-8 flex-wrap">
                <div className="text-center group cursor-pointer transition-all duration-500 hover:scale-110" style={{ perspective: '500px' }}>
                  <div className="text-4xl sm:text-5xl md:text-6xl mb-2 transition-transform group-hover:animate-bounce" style={{ transform: 'translateZ(20px)' }}>👨</div>
                  <p className="text-white/60 text-xs sm:text-sm">Father</p>
                </div>
                <div className="text-center group cursor-pointer transition-all duration-500 hover:scale-110">
                  <div className="text-4xl sm:text-5xl md:text-6xl mb-2 transition-transform group-hover:animate-bounce">👩</div>
                  <p className="text-white/60 text-xs sm:text-sm">Mother</p>
                </div>
                <div className="text-center group cursor-pointer transition-all duration-500 hover:scale-110 relative">
                  <div className="absolute -inset-4 bg-cyan-500/20 rounded-full blur-xl animate-pulse" />
                  <div className="relative text-4xl sm:text-5xl md:text-6xl mb-2 transition-transform group-hover:animate-bounce">🧑‍💻</div>
                  <p className="text-cyan-400 text-xs sm:text-sm font-bold">Kennedy</p>
                  <span className="absolute -top-2 -right-2 text-[10px] sm:text-xs bg-cyan-500 text-black px-1.5 sm:px-2 py-0.5 rounded-full font-bold">ONLY SON</span>
                </div>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="text-center group cursor-pointer transition-all duration-500 hover:scale-110">
                    <div className="text-4xl sm:text-5xl md:text-6xl mb-2 transition-transform group-hover:animate-bounce">👧</div>
                    <p className="text-white/60 text-xs sm:text-sm">Sister {i}</p>
                  </div>
                ))}
              </div>
              
              {/* Narrative text */}
              <div className="max-w-2xl mx-auto space-y-4 text-white/70 text-base sm:text-lg leading-relaxed px-4">
                <p>
                  <span className="text-cyan-400 font-bold">November 2nd, 2005</span> — A star was born in Kenya. 
                  The only son in a household of powerful women, Kennedy learned early that 
                  <span className="text-cyan-300"> resilience isn't optional—it's survival</span>.
                </p>
                <p className="text-white/50 italic">
                  "Life is like code—you debug, refactor, and deploy until it runs smoothly."
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 2: The Education */}
        {currentScene === 2 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            <div className="max-w-5xl mx-auto w-full">
              {/* Scene title */}
              <div className="text-center space-y-2 mb-8 md:mb-12">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light">ACT II</p>
                <h2 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-white tracking-wider">THE TRAINING</h2>
                <p className="text-cyan-400/60 text-sm md:text-lg">15 Years of Academic Excellence</p>
                <div className="h-px w-24 md:w-32 mx-auto bg-cyan-500/50" />
              </div>
              
              {/* Film reel timeline */}
              <div className="relative">
                {/* Film strip decoration */}
                <div className="absolute left-6 md:left-1/2 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-500/20 via-cyan-500/40 to-cyan-500/20 rounded-full shadow-lg shadow-cyan-500/20" />
                
                {/* Timeline items */}
                {[
                  { years: '3 YEARS', title: 'Junior Primary', icon: '🌱', desc: 'The foundation was laid. A curious mind began to emerge.', side: 'left' },
                  { years: '8 YEARS', title: 'St. Arnold Janssen Primary', icon: '📚', desc: 'Where discipline met determination. The young scholar was forged in the fires of primary education.', side: 'right' },
                  { years: '4 YEARS', title: 'St. Peters Nyakemincha', icon: '🎓', desc: 'High school: where boys become men, and coders discover their calling.', side: 'left' },
                  { years: '2024+', title: 'Meru University', icon: '🚀', desc: 'Data Science awaits. The future is being written in algorithms and dreams.', side: 'right', current: true },
                ].map((item, index) => (
                  <div key={index} className={`relative flex items-center gap-4 md:gap-8 mb-8 md:mb-12 ${item.side === 'right' ? 'md:flex-row-reverse' : ''}`}>
                    {/* Timeline dot with 3D glow */}
                    <div className={`absolute left-4 md:left-1/2 md:-translate-x-1/2 w-5 h-5 rounded-full border-4 ${item.current ? 'bg-cyan-500 border-cyan-300 animate-pulse shadow-lg shadow-cyan-500/50' : 'bg-black border-cyan-500'} z-10`} />
                    
                    {/* Content card with 3D hover */}
                    <div className={`ml-12 md:ml-0 md:w-1/2 ${item.side === 'right' ? 'md:pr-12' : 'md:pl-12'}`}>
                      <div className={`group bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/20 rounded-xl p-4 md:p-6 backdrop-blur-sm
                        hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all duration-500 cursor-pointer transform hover:scale-105 hover:-translate-y-1`}
                        style={{ perspective: '1000px' }}>
                        <div className="flex items-start gap-3 md:gap-4">
                          <span className="text-3xl md:text-4xl group-hover:animate-bounce transition-transform">{item.icon}</span>
                          <div>
                            <span className="text-cyan-500 text-xs sm:text-sm font-bold tracking-wider">{item.years}</span>
                            <h3 className="font-bebas text-xl md:text-2xl text-white mt-1">{item.title}</h3>
                            <p className="text-white/60 mt-2 text-sm md:text-base">{item.desc}</p>
                            {item.current && (
                              <span className="inline-block mt-3 px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded-full animate-pulse shadow-lg shadow-cyan-500/20">
                                🔴 CURRENTLY ENROLLED
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 3: The Arsenal (Skills) */}
        {currentScene === 3 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            <div className="max-w-6xl mx-auto w-full">
              {/* Scene title */}
              <div className="text-center space-y-2 mb-8 md:mb-12">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light">ACT III</p>
                <h2 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-white tracking-wider">THE ARSENAL</h2>
                <p className="text-cyan-400/60 text-sm md:text-lg italic px-4">"If bugs were villains, I'd be the superhero with infinite retries."</p>
                <div className="h-px w-24 md:w-32 mx-auto bg-cyan-500/50" />
              </div>
              
              {/* Skills grid with 3D cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {[
                  { category: 'Backend', icon: '⚙️', skills: ['Java', 'Flask', 'FastAPI'], gradient: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-500/30 hover:border-blue-400', shadow: 'hover:shadow-blue-500/20' },
                  { category: 'Frontend', icon: '🎨', skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind'], gradient: 'from-purple-500/20 to-purple-600/10', border: 'border-purple-500/30 hover:border-purple-400', shadow: 'hover:shadow-purple-500/20' },
                  { category: 'Mobile', icon: '📱', skills: ['Flutter'], gradient: 'from-cyan-500/20 to-cyan-600/10', border: 'border-cyan-500/30 hover:border-cyan-400', shadow: 'hover:shadow-cyan-500/20' },
                  { category: 'Data Tools', icon: '📊', skills: ['Excel', 'Pivot Tables', 'Data Analysis'], gradient: 'from-green-500/20 to-green-600/10', border: 'border-green-500/30 hover:border-green-400', shadow: 'hover:shadow-green-500/20' },
                  { category: 'Deployment', icon: '🚀', skills: ['GitHub', 'Render'], gradient: 'from-indigo-500/20 to-indigo-600/10', border: 'border-indigo-500/30 hover:border-indigo-400', shadow: 'hover:shadow-indigo-500/20' },
                  { category: 'Learning', icon: '📖', skills: ['C', 'C++'], gradient: 'from-pink-500/20 to-pink-600/10', border: 'border-pink-500/30 hover:border-pink-400', shadow: 'hover:shadow-pink-500/20' },
                ].map((item, index) => (
                  <div
                    key={index}
                    className={`group relative bg-gradient-to-br ${item.gradient} ${item.border} border rounded-xl p-4 md:p-6 backdrop-blur-sm
                      transition-all duration-500 cursor-pointer transform hover:scale-105 hover:-translate-y-2 hover:shadow-lg ${item.shadow}`}
                    style={{ animationDelay: `${index * 100}ms`, perspective: '1000px' }}
                  >
                    <div className="relative z-10">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-3xl md:text-4xl group-hover:animate-bounce">{item.icon}</span>
                        <h3 className="font-bebas text-xl md:text-2xl text-white tracking-wider">{item.category}</h3>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {item.skills.map((skill, i) => (
                          <span
                            key={i}
                            className="px-2 md:px-3 py-1 bg-white/10 text-white/80 text-xs sm:text-sm rounded-full border border-white/10
                              group-hover:bg-white/20 group-hover:border-white/20 transition-all duration-300"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Quote */}
              <div className="mt-8 md:mt-12 text-center px-4">
                <p className="text-white/40 italic text-sm md:text-lg">
                  "The best debugger is a good night's sleep... but who has time for that?"
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 4: The Hobbies */}
        {currentScene === 4 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            <div className="max-w-5xl mx-auto w-full">
              {/* Scene title */}
              <div className="text-center space-y-2 mb-8 md:mb-12">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light">ACT IV</p>
                <h2 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-white tracking-wider">OFF THE CLOCK</h2>
                <p className="text-cyan-400/60 text-sm md:text-lg">When the code compiles, the fun begins</p>
                <div className="h-px w-24 md:w-32 mx-auto bg-cyan-500/50" />
              </div>
              
              {/* Hobbies showcase with 3D cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {[
                  { name: 'Swimming', icon: '🏊', desc: 'When the budget allows. Financial literacy meets aquatic athletics.', tag: 'Premium Hobby' },
                  { name: 'Football', icon: '⚽', desc: 'Since childhood. The beautiful game runs in the blood.', tag: 'Lifetime Player' },
                  { name: 'Music & Podcasts', icon: '🎧', desc: 'Fueling code sessions and commutes with good vibes.', tag: 'Always On' },
                  { name: 'Pool Tables', icon: '🎱', desc: 'Strategy, angles, and a bit of swagger.', tag: 'Casual Pro' },
                ].map((hobby, index) => (
                  <div
                    key={index}
                    className="group relative bg-gradient-to-br from-cyan-500/5 to-transparent border border-cyan-500/20 rounded-xl p-4 md:p-6
                      hover:border-cyan-500/50 hover:bg-cyan-500/10 transition-all duration-500 cursor-pointer transform hover:scale-105 hover:shadow-lg hover:shadow-cyan-500/10"
                    style={{ perspective: '1000px' }}
                  >
                    <div className="flex items-start gap-3 md:gap-4">
                      <span className="text-4xl md:text-5xl group-hover:animate-bounce">{hobby.icon}</span>
                      <div>
                        <h3 className="font-bebas text-xl md:text-2xl text-white">{hobby.name}</h3>
                        <p className="text-white/60 mt-1 text-sm md:text-base">{hobby.desc}</p>
                        <span className="inline-block mt-3 px-3 py-1 bg-cyan-500/20 text-cyan-400 text-xs rounded-full">
                          {hobby.tag}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Social Media */}
              <div className="mt-8 md:mt-12 text-center">
                <h3 className="font-bebas text-xl md:text-2xl text-white/60 mb-4 md:mb-6">FIND ME ONLINE</h3>
                <div className="flex justify-center gap-2 md:gap-4 flex-wrap px-4">
                  {['📸 Instagram', '💬 WhatsApp', '👤 Facebook', '💻 GitHub', '🧵 Threads', '🐦 Twitter'].map((platform, i) => (
                    <span
                      key={i}
                      className="px-3 md:px-4 py-2 bg-white/5 border border-white/10 rounded-full text-white/60 text-xs sm:text-sm
                        hover:bg-cyan-500/20 hover:border-cyan-500/40 hover:text-cyan-400 transition-all duration-300 cursor-pointer hover:shadow-lg hover:shadow-cyan-500/10"
                    >
                      {platform}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 5: The Character */}
        {currentScene === 5 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            <div className="max-w-5xl mx-auto w-full">
              {/* Scene title */}
              <div className="text-center space-y-2 mb-8 md:mb-12">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light">ACT V</p>
                <h2 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-white tracking-wider">THE SOUL</h2>
                <p className="text-cyan-400/60 text-sm md:text-lg italic px-4">"Character is code that can't be debugged—only refined."</p>
                <div className="h-px w-24 md:w-32 mx-auto bg-cyan-500/50" />
              </div>
              
              {/* Traits grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-12">
                {/* Mind & Approach */}
                <div className="space-y-4 bg-gradient-to-br from-cyan-500/5 to-transparent border border-cyan-500/10 rounded-xl p-4 md:p-6">
                  <h3 className="font-bebas text-xl md:text-2xl text-cyan-400 flex items-center gap-2">
                    <span>🧠</span> MIND & APPROACH
                  </h3>
                  <div className="space-y-3">
                    {['Strategic Planner', 'Troubleshooting Expert', 'Visual Learner', 'Best Practice Advocate'].map((trait, i) => (
                      <div key={i} className="flex items-center gap-3 group cursor-pointer">
                        <div className="w-2 h-2 bg-cyan-500 rounded-full group-hover:scale-150 transition-transform shadow-lg shadow-cyan-500/50" />
                        <span className="text-white/80 group-hover:text-cyan-400 transition-colors text-sm md:text-base">{trait}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                {/* Heart & Soul */}
                <div className="space-y-4 bg-gradient-to-br from-cyan-500/5 to-transparent border border-cyan-500/10 rounded-xl p-4 md:p-6">
                  <h3 className="font-bebas text-xl md:text-2xl text-cyan-400 flex items-center gap-2">
                    <span>❤️</span> HEART & SOUL
                  </h3>
                  <div className="space-y-3">
                    {['Resilient Spirit', 'Upbeat Energy', 'Humorous Nature', 'Hope-Driven'].map((trait, i) => (
                      <div key={i} className="flex items-center gap-3 group cursor-pointer">
                        <div className="w-2 h-2 bg-cyan-500 rounded-full group-hover:scale-150 transition-transform shadow-lg shadow-cyan-500/50" />
                        <span className="text-white/80 group-hover:text-cyan-400 transition-colors text-sm md:text-base">{trait}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              {/* Life lessons with 3D effect */}
              <div className="bg-gradient-to-br from-cyan-500/10 to-transparent border border-cyan-500/20 rounded-xl p-4 md:p-8 mb-6 md:mb-8 hover:shadow-lg hover:shadow-cyan-500/10 transition-all duration-500">
                <h3 className="font-bebas text-xl md:text-2xl text-white mb-4">💡 LIFE LESSONS</h3>
                <p className="text-white/70 text-sm md:text-lg leading-relaxed">
                  "Every person who came into my life—whether they stayed or left—taught me something valuable. 
                  <span className="text-cyan-400"> Knowledge and love are the real currencies</span>. 
                  Some lessons came easy, others came through heartbreak and hustle. But every single one made me who I am today."
                </p>
              </div>
              
              {/* Net worth */}
              <div className="text-center bg-black/50 border border-cyan-500/30 rounded-xl p-4 md:p-6 hover:shadow-lg hover:shadow-cyan-500/10 transition-all duration-500">
                <h3 className="font-bebas text-lg md:text-xl text-white/60 mb-2">NET WORTH</h3>
                <p className="text-cyan-400 text-sm md:text-lg">
                  💰 <span className="text-white/40">Financially?</span> Low but confidential.
                </p>
                <p className="text-cyan-300 text-sm md:text-lg mt-2">
                  🧠 <span className="text-white/40">In knowledge and resilience?</span> <span className="font-bold">PRICELESS.</span>
                </p>
              </div>
            </div>
          </div>
        )}
        
        {/* Scene 6: Finale */}
        {currentScene === 6 && (
          <div className="relative w-full h-full flex items-center justify-center px-4 md:px-8 overflow-y-auto py-20">
            {/* Dramatic background with 3D effects */}
            <div className="absolute inset-0" style={{ perspective: '1000px' }}>
              {/* Scanning line effect */}
              <div className="absolute inset-0 overflow-hidden">
                <div className="absolute w-full h-1 bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent animate-scan" />
              </div>
              
              {/* 3D Radial glow */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
              </div>
              
              {/* Floating 3D particles */}
              {[...Array(30)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1 h-1 bg-cyan-400/40 rounded-full animate-float-3d"
                  style={{
                    left: `${Math.random() * 100}%`,
                    top: `${Math.random() * 100}%`,
                    animationDelay: `${Math.random() * 5}s`,
                    animationDuration: `${3 + Math.random() * 4}s`
                  }}
                />
              ))}
            </div>
            
            <div className="relative z-10 text-center space-y-6 md:space-y-8 max-w-3xl">
              <div className="space-y-2">
                <p className="text-cyan-500/60 text-xs sm:text-sm tracking-[0.5em] font-light animate-pulse">FINALE</p>
                <h2 className="font-bebas text-3xl sm:text-4xl md:text-6xl text-white tracking-wider">THE STORY CONTINUES...</h2>
              </div>
              
              {/* Coming soon teaser with 3D effect */}
              <div className="relative py-8 md:py-12" style={{ perspective: '1000px' }}>
                <div className="absolute inset-0 border-2 border-cyan-500/30 rounded-xl" style={{ transform: 'translateZ(-10px)' }} />
                <div className="absolute inset-2 border border-cyan-500/20 rounded-lg" />
                <div className="relative px-4 md:px-8 py-8 md:py-12 space-y-4 md:space-y-6">
                  <p className="text-cyan-500/80 tracking-[0.4em] text-xs sm:text-sm">COMING SOON</p>
                  <h1 className="font-bebas text-4xl sm:text-5xl md:text-7xl text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-blue-500 to-indigo-500 animate-gradient"
                    style={{ 
                      backgroundSize: '200% auto',
                      filter: 'drop-shadow(0 0 30px rgba(34, 211, 238, 0.5))'
                    }}>
                    MOKAYA
                  </h1>
                  <p className="text-xl sm:text-2xl md:text-3xl text-white/90">
                    The Data Scientist<br />
                    <span className="text-cyan-400">with AI Superpowers</span>
                  </p>
                </div>
              </div>
              
              {/* Final quote */}
              <div className="py-6 md:py-8">
                <p className="text-lg sm:text-xl md:text-2xl text-white/60 italic px-4">
                  "The future isn't written in stone—<br />
                  <span className="text-cyan-400">it's written in code.</span>"
                </p>
              </div>
              
              {/* Credits */}
              <div className="pt-6 md:pt-8 border-t border-white/10 space-y-2">
                <p className="text-white/40 text-xs sm:text-sm tracking-wider">A MOKAYA PRODUCTIONS FILM</p>
                <p className="text-white/20 text-xs">© 2024 Kennedy Mokaya Ogao. All rights reserved.</p>
                <p className="text-cyan-500/40 text-xs mt-4">{isMobile ? 'Swipe right to rewatch the journey' : 'Press ← to rewatch the journey'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Vignette */}
      <div className="fixed inset-0 pointer-events-none z-30"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, transparent 50%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      
      {/* Custom styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap');
        
        .font-bebas {
          font-family: 'Bebas Neue', sans-serif;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes float-3d {
          0%, 100% { 
            transform: translateY(0) translateZ(0) scale(1); 
            opacity: 0.4;
          }
          50% { 
            transform: translateY(-30px) translateZ(20px) scale(1.2); 
            opacity: 0.8;
          }
        }
        
        @keyframes scan {
          0% { transform: translateY(-100vh); }
          100% { transform: translateY(100vh); }
        }
        
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        .animate-float-3d {
          animation: float-3d 4s ease-in-out infinite;
        }
        
        .animate-scan {
          animation: scan 4s linear infinite;
        }
        
        .animate-gradient {
          animation: gradient 3s ease infinite;
        }
        
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 4px;
        }
        
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        
        ::-webkit-scrollbar-thumb {
          background: rgba(34, 211, 238, 0.3);
          border-radius: 2px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(34, 211, 238, 0.5);
        }
        
        /* Hide scrollbar on mobile */
        @media (max-width: 768px) {
          ::-webkit-scrollbar {
            display: none;
          }
        }
      `}</style>
    </div>
  )
}

export default App